package cn.shixu.repository;

import cn.shixu.model.Account;
import org.apache.ibatis.annotations.Param;

/** 演示模式与 MyBatis 共用的存取约定。 */
public interface TeaRepository {
    /** 按规范化账号读取登录凭据。 */
    Account find(@Param("name") String name);

    /** 新增账号，名称冲突抛出 DuplicateKeyException。 */
    void insert(Account account);

    /** 按认证主体读取最新备份，不存在时返回空。 */
    String readDiary(@Param("id") String id);

    /** 只替换已认证用户本人的手记。 */
    void writeDiary(@Param("id") String id, @Param("json") String json);

    /** 仅在快照仍等于读取时的值时更新。首次保存时原值为空。 */
    int replaceDiary(@Param("id") String id, @Param("previous") String previous, @Param("json") String json);
}
