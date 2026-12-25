package cn.shixu.mapper;

import cn.shixu.repository.TeaRepository;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.context.annotation.Profile;

/** MySQL 启用时由 MyBatis-Plus 执行同名 Mapper XML 中的参数化 SQL。 */
@Mapper
@Profile("mysql")
public interface TeaMapper extends TeaRepository {
}
