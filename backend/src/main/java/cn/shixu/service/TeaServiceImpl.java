package cn.shixu.service;

import cn.shixu.model.Account;
import cn.shixu.model.Contracts.*;
import cn.shixu.repository.TeaRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;
import org.springframework.core.env.Environment;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@Service
class TeaServiceImpl implements TeaService {
    private final TeaRepository repository;
    private final PasswordEncoder passwords;
    private final JwtEncoder encoder;
    private final ObjectMapper json;
    private final boolean temporary;

    TeaServiceImpl(TeaRepository repository, PasswordEncoder passwords, JwtEncoder encoder,
                   ObjectMapper json, Environment environment) {
        this.repository = repository;
        this.passwords = passwords;
        this.encoder = encoder;
        this.json = json;
        this.temporary = environment.matchesProfiles("demo");
    }

    /** {@inheritDoc} 由数据库唯一键或演示存储的原子插入处理并发重名。 */
    @Override
    public Login register(Credentials input) {
        String name = validate(input);
        Account account = new Account(UUID.randomUUID().toString(), name, passwords.encode(input.password()));
        try {
            repository.insert(account);
        } catch (DuplicateKeyException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "该账号已注册");
        }
        return issue(account);
    }

    /** {@inheritDoc} 不区分账号不存在与密码错误两类提示。 */
    @Override
    public Login login(Credentials input) {
        Account account = repository.find(validate(input));
        if (account == null || !passwords.matches(input.password(), account.passwordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "账号或密码有误");
        }
        return issue(account);
    }

    /** {@inheritDoc} 读取本人快照后将 JSON 映射回接口定义。 */
    @Override
    public Backup restore(String owner) {
        String saved = repository.readDiary(owner);
        return new Backup(saved == null ? null : json.readValue(saved, Diary.class), revision(saved));
    }

    /** {@inheritDoc} 单份手记序列化后最多 1 MiB，校验通过后才执行写入。 */
    @Override
    public Backup backup(String owner, Backup data) {
        Diary d = data.diary();
        if (d == null || d.prefs() == null || d.days() == null || d.recipes() == null
                || d.favorites() == null || d.notes() == null
                || d.prefs().body() == null || d.prefs().family() == null
                || !List.of("", "轻盈", "醇和", "温润").contains(d.prefs().body())
                || !List.of("", "花香", "草木", "木质").contains(d.prefs().family())
                || !d.days().stream().allMatch(this::validDay)
                || !d.recipes().stream().allMatch(this::validBlend)
                || !d.favorites().stream().allMatch(this::validBlend)
                || !d.notes().stream().allMatch(this::validNote)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "手记格式有误");
        }
        String content = json.writeValueAsString(d);
        if (content.getBytes(StandardCharsets.UTF_8).length > 1024 * 1024) {
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "手记超过 1 MiB");
        }
        if (data.revision() == null) {
            repository.writeDiary(owner, content);
        } else {
            String previous = repository.readDiary(owner);
            if (!revision(previous).equals(data.revision())
                    || repository.replaceDiary(owner, previous, content) == 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "手记已在其他页面更新");
            }
        }
        return restore(owner);
    }

    /** 从存储层返回的原始快照生成版本，空手记使用单独的初始版本。 */
    private String revision(String saved) {
        if (saved == null) return "empty";
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(saved.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("无法计算手记版本", e);
        }
    }

    /** 统一账号大小写，限制密码的 UTF-8 字节长度以免 BCrypt 截断。 */
    private String validate(Credentials input) {
        if (input.name() == null || !input.name().matches("[A-Za-z0-9_]{4,24}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "账号限 4 至 24 位字母、数字或下划线");
        }
        String password = input.password();
        if (password == null || password.strip().length() < 8 || password.length() > 48
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "密码限 8 至 48 个字符，最多 72 字节");
        }
        return input.name().toLowerCase(Locale.ROOT);
    }

    /** 用服务端账号编号作为认证主体，令牌有效期两小时。 */
    private Login issue(Account account) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder().issuer("shixu").subject(account.id())
                .issuedAt(now).expiresAt(now.plusSeconds(7200)).build();
        String token = encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
        return new Login(account.id(), account.name(), token, temporary);
    }

    /** 手记日期只接受存在的公历日期，不依赖服务器时区。 */
    private boolean validDay(String value) {
        if (value == null || value.length() != 10) return false;
        try {
            LocalDate.parse(value);
            return true;
        } catch (DateTimeParseException e) {
            return false;
        }
    }

    /** 下标应与手机端 v1 节气、茶饮、香氛、浓淡目录对应。 */
    private boolean validBlend(Blend p) {
        return p != null && p.term() != null && p.term() >= 0 && p.term() < 24
                && p.tea() != null && p.tea() >= 0 && p.tea() < 8
                && p.scent() != null && p.scent() >= 0 && p.scent() < 6
                && p.strength() != null && p.strength() >= 0 && p.strength() < 3;
    }

    /** 笔记保留当时的茶香组合，正文长度与手机端输入框一致。 */
    private boolean validNote(Note n) {
        return n != null && n.id() != null && n.id().matches("[0-9]{1,20}") && validDay(n.date())
                && n.text() != null && !n.text().isBlank() && n.text().length() <= 500 && validBlend(n.blend());
    }
}
