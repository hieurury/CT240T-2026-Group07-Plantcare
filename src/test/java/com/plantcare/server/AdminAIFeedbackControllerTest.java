package com.plantcare.server;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.plantcare.server.dto.request.AIFeedbackRequest;
import com.plantcare.server.dto.request.VerifyFeedbackRequest;
import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.AIModelFeedback;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.repository.AIDiagnosisHistoryRepository;
import com.plantcare.server.repository.AIModelFeedbackRepository;
import com.plantcare.server.repository.DiseaseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@Transactional
class AdminAIFeedbackControllerTest {

    @Autowired
    private WebApplicationContext webApplicationContext;

    private MockMvc mockMvc;

    @Autowired
    private AIDiagnosisHistoryRepository historyRepository;

    @Autowired
    private AIModelFeedbackRepository feedbackRepository;

    @Autowired
    private DiseaseRepository diseaseRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    @WithMockUser(username = "user@plantcare.com", roles = {"USER"})
    void testSubmitFeedbackApi_Success() throws Exception {
        Disease disease = diseaseRepository.save(Disease.builder()
                .diseaseCode("Test_FB_Disease")
                .commonName("Bệnh test feedback")
                .severityLevel(SeverityLevel.LOW)
                .build());

        AIDiagnosisHistory history = historyRepository.save(AIDiagnosisHistory.builder()
                .originalImageUrl("/uploads/ai/sample.jpg")
                .thumbnailUrl("/uploads/ai/sample.jpg")
                .confidenceScore(65.0f)
                .leafDetected(true)
                .diagnosisStatus(DiagnosisStatus.COMPLETED)
                .disease(disease)
                .build());

        AIFeedbackRequest request = AIFeedbackRequest.builder()
                .diagnosisHistoryId(history.getId())
                .userComment("AI chẩn đoán sai, cây chỉ bị rệp sáp")
                .isAccurate(false)
                .build();

        mockMvc.perform(post("/ai/feedback")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.userComment").value("AI chẩn đoán sai, cây chỉ bị rệp sáp"));
    }

    @Test
    @WithMockUser(username = "admin@plantcare.com", roles = {"ADMIN"})
    void testGetPendingFeedbackApi_AsAdmin_Success() throws Exception {
        mockMvc.perform(get("/admin/ai-feedback/pending")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());
    }

    @Test
    @WithMockUser(username = "admin@plantcare.com", roles = {"ADMIN"})
    void testVerifyFeedbackApi_AsAdmin_Success() throws Exception {
        Disease diseaseA = diseaseRepository.save(Disease.builder()
                .diseaseCode("Disease_A")
                .commonName("Bệnh A")
                .severityLevel(SeverityLevel.LOW)
                .build());

        Disease diseaseB = diseaseRepository.save(Disease.builder()
                .diseaseCode("Disease_B")
                .commonName("Bệnh B")
                .severityLevel(SeverityLevel.HIGH)
                .build());

        AIDiagnosisHistory history = historyRepository.save(AIDiagnosisHistory.builder()
                .originalImageUrl("/uploads/ai/sample.jpg")
                .thumbnailUrl("/uploads/ai/sample.jpg")
                .confidenceScore(50.0f)
                .leafDetected(true)
                .diagnosisStatus(DiagnosisStatus.COMPLETED)
                .disease(diseaseA)
                .build());

        AIModelFeedback feedback = feedbackRepository.save(AIModelFeedback.builder()
                .aiDiagnosisHistory(history)
                .userComment("Báo sai")
                .isExported(false)
                .build());

        VerifyFeedbackRequest verifyRequest = VerifyFeedbackRequest.builder()
                .correctedDiseaseId(diseaseB.getId())
                .adminNote("Chuyên gia xác nhận là Bệnh B")
                .build();

        mockMvc.perform(put("/admin/ai-feedback/" + feedback.getId() + "/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correctedDiseaseId").value(diseaseB.getId()));
    }

    @Test
    @WithMockUser(username = "admin@plantcare.com", roles = {"ADMIN"})
    void testExportDatasetApi_AsAdmin_Success() throws Exception {
        mockMvc.perform(get("/admin/ai-feedback/export-dataset"))
                .andExpect(status().isOk())
                .andExpect(header().exists("Content-Disposition"))
                .andExpect(content().contentType("application/zip"));
    }

    @Test
    @WithMockUser(username = "user@plantcare.com", roles = {"USER"})
    void testExportDatasetApi_AsNormalUser_Forbidden() throws Exception {
        // Nguoi dung thuong khong duoc phep truy cap vao API admin
        mockMvc.perform(get("/admin/ai-feedback/export-dataset"))
                .andExpect(status().isForbidden());
    }
}
