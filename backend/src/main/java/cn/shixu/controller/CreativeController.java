package cn.shixu.controller;

import cn.shixu.model.CreativeContracts.Draft;
import cn.shixu.model.CreativeContracts.Generate;
import cn.shixu.service.CreativeService;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** 创作接口沿用项目现有登录校验，只接收配方和作品类型。 */
@RestController
@RequestMapping("/api/creative")
public class CreativeController {
    private final CreativeService service;

    public CreativeController(CreativeService service) {
        this.service = service;
    }

    /** 生成一份文案或节气贺卡草稿，供客户端编辑。 */
    @PostMapping("/generate")
    public Draft generate(@RequestBody Generate input) {
        return service.generate(input);
    }

    /** 返回适合展示的业务错误，第三方异常细节留在服务端。 */
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String, String>> invalid(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", ex.getReason()));
    }
}
