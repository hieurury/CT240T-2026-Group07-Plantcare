package com.plantcare.server;

import com.plantcare.server.service.implement.GroqConsultantService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;

class GroqConsultantServiceTest {

    @Test
    void userFacingError_rateLimit_isVietnameseAndActionable() {
        String msg = GroqConsultantService.userFacingError(429, "rate_limit_exceeded", "Rate limit reached for tokens");
        assertTrue(msg.contains("hết token") || msg.contains("hết lượt"));
        assertTrue(msg.contains("Tham vấn"));
    }

    @Test
    void userFacingError_invalidKey() {
        String msg = GroqConsultantService.userFacingError(401, "invalid_api_key", "Invalid API Key");
        assertTrue(msg.contains("không hợp lệ"));
    }
}
