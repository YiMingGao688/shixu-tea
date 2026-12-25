package cn.shixu.repository;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import cn.shixu.model.Account;
import org.springframework.context.annotation.Profile;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Repository;

/** 开发演示的独立进程内存储，不访问磁盘和外部数据库。 */
@Repository
@Profile("demo")
class DemoRepository implements TeaRepository {
    private final Map<String, Account> accounts = new ConcurrentHashMap<>();
    private final Map<String, String> diaries = new ConcurrentHashMap<>();

    @Override
    public Account find(String name) {
        return accounts.get(name);
    }

    @Override
    public void insert(Account account) {
        if (accounts.putIfAbsent(account.name(), account) != null) {
            throw new DuplicateKeyException("账号已存在");
        }
    }

    @Override
    public String readDiary(String id) {
        return diaries.get(id);
    }

    @Override
    public void writeDiary(String id, String json) {
        diaries.put(id, json);
    }

    @Override
    public int replaceDiary(String id, String previous, String json) {
        boolean saved = previous == null
                ? diaries.putIfAbsent(id, json) == null
                : diaries.replace(id, previous, json);
        return saved ? 1 : 0;
    }
}
