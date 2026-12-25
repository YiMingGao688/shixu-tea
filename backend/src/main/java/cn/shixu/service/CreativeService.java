package cn.shixu.service;

import cn.shixu.model.Contracts.Blend;
import cn.shixu.model.CreativeContracts.Audience;
import cn.shixu.model.CreativeContracts.Draft;
import cn.shixu.model.CreativeContracts.Generate;
import cn.shixu.model.CreativeContracts.Kind;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Semaphore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/** 使用已知的茶香搭配为登录用户生成可编辑草稿。 */
@Service
public class CreativeService {
    private static final Logger LOG = LoggerFactory.getLogger(CreativeService.class);
    // 顺序与客户端 catalog.ts 和 diary.ts 的配方索引一致，模型只接收这些已知目录值。
    private static final List<String> TERMS = List.of("立春", "雨水", "惊蛰", "春分", "清明", "谷雨",
            "立夏", "小满", "芒种", "夏至", "小暑", "大暑", "立秋", "处暑", "白露", "秋分", "寒露", "霜降",
            "立冬", "小雪", "大雪", "冬至", "小寒", "大寒");
    private static final List<String> TEAS = List.of("茉莉银毫", "白牡丹茶", "兰韵乌龙", "龙井新绿",
            "桂花乌龙", "桂圆红茶", "陈皮普洱", "炭焙岩茶");
    private static final List<String> SCENTS = List.of("茉莉初晴", "雨后青竹", "山间白兰", "金桂含露", "雪松沉香", "檀木晚照");
    private static final List<String> STRENGTHS = List.of("清淡", "适中", "浓郁");
    private final Semaphore availableSlots = new Semaphore(2);
    private final ChatClient client;

    CreativeService(@Value("${shixu.ai.api-key:}") String apiKey,
                    @Value("${shixu.ai.base-url:https://dashscope.aliyuncs.com/compatible-mode/v1}") String baseUrl) {
        if (apiKey.isBlank()) {
            client = null;
            return;
        }
        OpenAiChatOptions options = OpenAiChatOptions.builder()
                .apiKey(apiKey)
                .baseUrl(baseUrl)
                .model("deepseek-v4.1-flash-1017")
                .timeout(Duration.ofSeconds(12))
                .maxRetries(0)
                .maxTokens(256)
                .extraBody(Map.of("enable_thinking", false))
                .build();
        client = ChatClient.create(OpenAiChatModel.builder().options(options).build());
    }

    /**
     * 将配方索引解析为已知目录名称，调用模型并校验返回的标题和正文。
     * 草稿只返回客户端供预览和编辑，方法不读写用户手记。
     *
     * @param input 作品类型、当前茶香搭配和可选的贺卡祝福对象
     * @return 符合所选作品篇幅的标题和正文
     * @throws ResponseStatusException 配方非法、服务未配置、调用繁忙或生成失败时抛出
     */
    public Draft generate(Generate input) {
        if (input == null || input.kind() == null || input.blend() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "请选择创作类型和茶香搭配");
        }
        boolean greeting = input.kind() == Kind.GREETING;
        int bodyLimit = greeting ? 48 : 84;
        String prompt = buildPrompt(input, greeting, bodyLimit);
        if (client == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "AI 创作暂未启用");
        }
        if (!availableSlots.tryAcquire()) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "创作请求较多，请稍后重试");
        }
        try {
            Draft draft = client.prompt()
                    .system("""
                            你为「时序茶事」写中文节气文案。用清雅、自然、具体的语言。
                            所给茶饮和空间香氛是两个独立事物，香氛不可入茶。不得添加配方、药用功效、价格或未经给出的事实。
                            标题和正文各为纯文本单行，不加 Markdown、表情或前缀，严格遵守字数限制。
                            """)
                    .user(prompt)
                    .call()
                    .entity(Draft.class);
            if (draft == null) {
                throw new IllegalArgumentException("Empty model response");
            }
            return new Draft(validateText(draft.title(), 14), validateText(draft.body(), bodyLimit));
        } catch (RuntimeException e) {
            // 第三方异常正文可能携带请求细节，只记录异常类型。
            LOG.warn("茶香文案生成失败，异常类型 {}", e.getClass().getSimpleName());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "这次没有生成成功，请重试");
        } finally {
            availableSlots.release();
        }
    }

    /** 仅将受约束的目录数据和贺卡场景填入模板。 */
    private String buildPrompt(Generate input, boolean greeting, int bodyLimit) {
        Blend blend = input.blend();
        String context = "节气：%s。茶饮：%s。茶汤浓度：%s。空间香氛：%s。".formatted(
                nameAt(TERMS, blend.term()), nameAt(TEAS, blend.tea()),
                nameAt(STRENGTHS, blend.strength()), nameAt(SCENTS, blend.scent()));
        Audience audience = input.audience() == null ? Audience.GENERAL : input.audience();
        String task = greeting ? "写一张节气贺卡，" + switch (audience) {
            case FRIEND -> "送给朋友，轻松亲切。";
            case FAMILY -> "送给家人，温暖真诚。";
            case GENERAL -> "写适合日常分享的祝福。";
        } : "写一段适合分享的茶饮文案，围绕这款茶和这个节气。";
        return context + task + "标题最多14字，正文最多" + bodyLimit + "字。";
    }

    /** 目录下标由后端校验，客户端无法插入自由指令。 */
    private String nameAt(List<String> values, Integer index) {
        if (index == null || index < 0 || index >= values.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "茶香搭配无效");
        }
        return values.get(index);
    }

    /** 拒绝空值和超长草稿，防止截断语义及贺卡排版溢出。 */
    private String validateText(String raw, int limit) {
        String value = raw == null ? "" : raw.replaceAll("[\\p{Cntrl}\\s]+", " ").strip();
        if (value.isEmpty() || value.codePointCount(0, value.length()) > limit) {
            throw new IllegalArgumentException("Invalid creative text length");
        }
        return value;
    }
}
