package cn.shixu.service;

import cn.shixu.model.Contracts.*;

/** 处理注册登录和个人手记的完整快照。 */
public interface TeaService {
    /**
     * 校验账号和密码、保存密码摘要并签发短期登录令牌。
     * @param input 用户提交的注册凭据
     * @return 账号标识和令牌，不含凭据
     * @throws org.springframework.web.server.ResponseStatusException 账号冲突或格式错误
     */
    Login register(Credentials input);

    /**
     * 按小写账号读取凭据，密码验证通过后签发令牌。
     * @param input 用户提交的登录凭据
     * @return 登录信息
     * @throws org.springframework.web.server.ResponseStatusException 参数非法或凭据无效
     */
    Login login(Credentials input);

    /**
     * 按认证身份读取最近一份手记，未备份时返回空手记字段。
     * @param owner 已认证的账号编号
     * @return 本人手记备份
     * @throws tools.jackson.core.JacksonException 已存快照格式损坏
     */
    Backup restore(String owner);

    /**
     * 验证茶香组合和笔记，整份替换本人旧快照。
     * @param owner 已认证的账号编号
     * @param data 当前手机手记
     * @return 已接受的备份内容
     * @throws org.springframework.web.server.ResponseStatusException 数据不完整或超出限制
     */
    Backup backup(String owner, Backup data);
}
