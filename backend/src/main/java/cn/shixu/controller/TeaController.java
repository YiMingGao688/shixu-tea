package cn.shixu.controller;

import cn.shixu.model.Contracts.*;
import cn.shixu.service.TeaService;
import java.security.Principal;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/** App 账号与个人手记接口，用户编号仅来自认证上下文。 */
@RestController
@RequestMapping("/api")
public class TeaController {
    private final TeaService service;

    public TeaController(TeaService service) {
        this.service = service;
    }

    /** 创建账号并直接登录。 */
    @PostMapping("/register")
    public Login register(@RequestBody Credentials credentials) {
        return service.register(credentials);
    }

    /** 验证账号密码并签发令牌。 */
    @PostMapping("/login")
    public Login login(@RequestBody Credentials credentials) {
        return service.login(credentials);
    }

    /** 读取当前账号的手记快照。 */
    @GetMapping("/diary")
    public Backup restore(Principal principal) {
        return service.restore(principal.getName());
    }

    /** 保存本人手记。带版本的请求仅在手记版本匹配时更新。 */
    @PutMapping("/diary")
    public Backup backup(Principal principal, @RequestBody Backup input) {
        return service.backup(principal.getName(), input);
    }

    /** 仅将业务异常的中文提示返回手机端。 */
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String, String>> invalid(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", ex.getReason()));
    }
}
