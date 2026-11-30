package com.ecof.os;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EcofBaseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldSeedStoresAndEnforce100PercentCapTable() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("UP"));

        mockMvc.perform(get("/api/v1/stores"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(3))
                .andExpect(jsonPath("$.data[0].code").value("M1-HCM-001"));

        mockMvc.perform(get("/api/v1/stores/22222222-2222-2222-2222-222222222201/cap-table"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalVestedPercentage").value(100.0))
                .andExpect(jsonPath("$.data.accounts.length()").value(4));
    }

    @Test
    void shouldAuthenticateSeededAdminWithJwtAndFetchProfile() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@ecof.vn\",\"password\":\"Ecof@2027\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.systemRole").value("HOLDING_ADMIN"))
                .andReturn();

        String body = loginResult.getResponse().getContentAsString();
        String token = body.split("\"accessToken\":\"")[1].split("\"")[0];
        assertThat(token).isNotBlank();

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value("admin@ecof.vn"));
    }
}
