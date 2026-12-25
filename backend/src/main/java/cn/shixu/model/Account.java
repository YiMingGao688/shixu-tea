package cn.shixu.model;

/** 用户凭据，仅用于服务端持久化与校验，禁止直接作为接口返回值。 */
public record Account(
        /** 服务端分配的用户编号。 */ String id,
        /** 统一转为小写的账号。 */ String name,
        /** 密码的 BCrypt 摘要。 */ String passwordHash) {
}
