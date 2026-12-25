package org.nocountry.walam.main;

import org.junit.jupiter.api.Test;
import org.nocountry.walam.main.support.IntegrationTest;

import static org.assertj.core.api.Assertions.assertThat;

class WalamApplicationTests extends IntegrationTest {

    @Test
    void contextLoads() {
        Response docs = get("/v3/api-docs", null);

        assertThat(docs.status()).isEqualTo(200);
        assertThat(docs.json().get("paths").has("/auth/login")).isTrue();
    }
}
