package cn.shixu;

import java.io.InputStream;
import java.net.URI;
import java.net.http.*;
import java.util.UUID;
import javax.sql.DataSource;
import org.apache.ibatis.builder.xml.XMLMapperBuilder;
import org.apache.ibatis.session.Configuration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.ApplicationContext;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.*;

/** 通过随机端口访问完整的演示服务，测试不连接数据库。 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = "shixu.ai.api-key=")
@ActiveProfiles("demo")
class TeaHttpTest {
    @LocalServerPort int port;
    @Autowired ObjectMapper json;
    @Autowired ApplicationContext context;
    private final HttpClient client = HttpClient.newHttpClient();
    private static final String SAMPLE = """
        {"diary":{"prefs":{"body":"轻盈","family":"木质"},"days":["2026-12-24"],
        "recipes":[{"tea":0,"scent":4,"strength":1,"term":21}],"favorites":[],"notes":[]}}
        """;

    /** 测试凭据临时生成，避免写入任何真实密码或令牌。 */
    private String credentials(String name) throws Exception {
        return json.writeValueAsString(new cn.shixu.model.Contracts.Credentials(name, UUID.randomUUID().toString()));
    }

    private HttpResponse<String> send(String method, String path, String body, String token) throws Exception {
        HttpRequest.Builder r = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/" + path))
                .header("Content-Type", "application/json");
        if (token != null) r.header("Authorization", "Bearer " + token);
        r.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
        return client.send(r.build(), HttpResponse.BodyHandlers.ofString());
    }

    private String register(String body) throws Exception {
        var response = send("POST", "register", body, null);
        assertEquals(200, response.statusCode());
        var data = json.readTree(response.body());
        assertTrue(data.path("temporary").asBoolean());
        assertFalse(data.has("passwordHash"));
        return data.path("token").asString();
    }

    @Test
    void demoHasNoDatabaseAndRequiresLogin() throws Exception {
        assertTrue(context.getBeansOfType(DataSource.class).isEmpty());
        assertEquals(401, send("GET", "diary", null, null).statusCode());
        assertEquals(401, send("PUT", "diary", SAMPLE, null).statusCode());
        assertEquals(400, send("POST", "register", credentials("x"), null).statusCode());
    }

    @Test
    void accountsAndBackupsAreIsolated() throws Exception {
        String first = credentials("TeaGuest01");
        String t1 = register(first);
        String t2 = register(credentials("TeaGuest02"));
        assertEquals(409, send("POST", "register", credentials("teaguest01"), null).statusCode());
        assertEquals(401, send("POST", "login", credentials("TeaGuest01"), null).statusCode());
        assertEquals(200, send("POST", "login", first, null).statusCode());
        assertEquals(200, send("PUT", "diary", SAMPLE, t1).statusCode());
        assertEquals(400, send("PUT", "diary", SAMPLE.replace("21}", "99}"), t1).statusCode());
        assertEquals(400, send("PUT", "diary", SAMPLE.replace("12-24", "02-30"), t1).statusCode());
        assertEquals(json.readTree(SAMPLE).path("diary"), json.readTree(send("GET", "diary", null, t1).body()).path("diary"));
        assertTrue(json.readTree(send("GET", "diary", null, t2).body()).path("diary").isNull());
    }

    @Test
    void staleDiaryRevisionCannotOverwriteAnExistingSave() throws Exception {
        String token = register(credentials("revision_account"));
        String first = SAMPLE.replace("{\"diary\"", "{\"revision\":\"empty\",\"diary\"");
        assertEquals(200, send("PUT", "diary", first, token).statusCode());
        assertEquals(409, send("PUT", "diary", first.replace("12-24", "12-25"), token).statusCode());
        var current = json.readTree(send("GET", "diary", null, token).body());
        assertEquals(json.readTree(SAMPLE).path("diary"), current.path("diary"));
        String next = first.replace("\"empty\"", "\"" + current.path("revision").asString() + "\"");
        assertEquals(200, send("PUT", "diary", next.replace("12-24", "12-25"), token).statusCode());
    }

    @Test
    void creativeEndpointRequiresLoginAndValidCatalogSelection() throws Exception {
        String request = """
            {"kind":"GREETING","audience":"FAMILY","blend":{"term":21,"tea":5,"scent":4,"strength":1}}
            """;
        assertEquals(401, send("POST", "creative/generate", request, null).statusCode());
        String token = register(credentials("creative_account"));
        assertEquals(400, send("POST", "creative/generate", request.replace("\"term\":21", "\"term\":24"), token)
                .statusCode());
        assertEquals(503, send("POST", "creative/generate", request, token).statusCode());
    }

    @Test
    void mysqlStatementsParseWithoutAConnection() throws Exception {
        Configuration config = new Configuration();
        try (InputStream stream = getClass().getResourceAsStream("/mapper/TeaMapper.xml")) {
            new XMLMapperBuilder(stream, config, "mapper/TeaMapper.xml", config.getSqlFragments()).parse();
        }
        for (String method : new String[]{"find", "insert", "readDiary", "writeDiary", "replaceDiary"}) {
            assertTrue(config.hasStatement("cn.shixu.mapper.TeaMapper." + method));
        }
    }
}
