package cn.shixu.model;

import java.util.List;

/** App 接口数据结构。手记 v1 以离线目录下标保存组合。 */
public final class Contracts {
    private Contracts() {}

    public record Credentials(
            /** 用户输入的账号。 */ String name,
            /** 仅用于本次验证的明文密码。 */ String password) {}

    public record Login(
            /** 用户编号，用于区分本机记录。 */ String id,
            /** 规范化账号。 */ String name,
            /** 本次登录的短期 JWT。 */ String token,
            /** 演示服务的备份只在内存中存放。 */ boolean temporary) {}

    public record Backup(
            /** 尚未保存时返回空值。 */ Diary diary,
            /** 当前手记版本，用于避免覆盖其他设备已提交的修改。 */ String revision) {}

    public record Diary(
            /** 个人口味偏好。 */ Preferences prefs,
            /** 每次打卡的本地自然日。 */ List<String> days,
            /** 保存的自选搭配。 */ List<Blend> recipes,
            /** 收藏的推荐搭配。 */ List<Blend> favorites,
            /** 个人品鉴笔记。 */ List<Note> notes) {}

    public record Preferences(
            /** 茶汤风味偏好。 */ String body,
            /** 空间香调偏好。 */ String family) {}

    public record Blend(
            /** 从立春起的节气序号。 */ Integer term,
            /** 茶饮目录序号。 */ Integer tea,
            /** 空间香氛目录序号。 */ Integer scent,
            /** 清淡、适中或浓郁。 */ Integer strength) {}

    public record Note(
            /** 笔记在手机上的唯一编号。 */ String id,
            /** 品鉴日期。 */ String date,
            /** 笔记正文。 */ String text,
            /** 写作时选择的搭配。 */ Blend blend) {}
}
