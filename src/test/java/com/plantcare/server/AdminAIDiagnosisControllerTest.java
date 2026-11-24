package com.plantcare.server;

import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.enums.Role;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.enums.UserStatus;
import com.plantcare.server.repository.AIDiagnosisHistoryRepository;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import java.time.LocalDate;

import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Kiem tra GET /admin/ai-diagnoses (truy van that tren CSDL, du lieu duoc rollback sau moi test). */
@SpringBootTest
@Transactional
class AdminAIDiagnosisControllerTest {

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PlantRepository plantRepository;

    @Autowired
    private DiseaseRepository diseaseRepository;

    @Autowired
    private AIDiagnosisHistoryRepository historyRepository;

    private MockMvc mockMvc;
    private AIDiagnosisHistory guestHistory;
    private AIDiagnosisHistory userHistory;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();

        Disease disease = diseaseRepository.save(Disease.builder()
                .diseaseCode("Test_Admin_List_Disease")
                .commonName("Benh kiem thu danh sach admin")
                .severityLevel(SeverityLevel.LOW)
                .build());

        User owner = userRepository.save(User.builder()
                .email("admin-list-owner@plantcare.com")
                .fullName("Chu Cay Kiem Thu")
                .password_hash("$2a$10$Abcdefghijklmnopqrstuvwxyz1234567890")
                .role(Role.ROLE_USER)
                .userStatus(UserStatus.ACTIVE)
                .build());

        Plant plant = plantRepository.save(Plant.builder()
                .plantName("Cay kiem thu")
                .location("Ban cong tang 2")
                .build());

        // Chan doan cua khach vang lai: khong user, khong cay
        guestHistory = historyRepository.save(AIDiagnosisHistory.builder()
                .originalImageUrl("/uploads/ai/guest.jpg")
                .confidenceScore(61.5f)
                .leafDetected(true)
                .diagnosisStatus(DiagnosisStatus.COMPLETED)
                .disease(disease)
                .build());

        // Chan doan co du user + cay, trang thai FAILED
        userHistory = historyRepository.save(AIDiagnosisHistory.builder()
                .originalImageUrl("/uploads/ai/user.jpg")
                .confidenceScore(88.25f)
                .leafDetected(true)
                .userFeedback(false)
                .diagnosisStatus(DiagnosisStatus.FAILED)
                .disease(disease)
                .user(owner)
                .plant(plant)
                .build());
    }

    private static String row(AIDiagnosisHistory history) {
        return "$.content[?(@.id==" + history.getId() + ")]";
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void admin_listsDiagnoses_withNullableUserAndPlantRelations() throws Exception {
        mockMvc.perform(get("/admin/ai-diagnoses").param("size", "200"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                // Khach vang lai: user/plant null
                .andExpect(jsonPath(row(guestHistory) + ".userEmail").value(contains((Object) null)))
                .andExpect(jsonPath(row(guestHistory) + ".plantLocation").value(contains((Object) null)))
                .andExpect(jsonPath(row(guestHistory) + ".diseaseName").value(contains("Benh kiem thu danh sach admin")))
                .andExpect(jsonPath(row(guestHistory) + ".originalImageUrl").value(contains("/uploads/ai/guest.jpg")))
                // Chan doan day du: user + cay + khu vuc
                .andExpect(jsonPath(row(userHistory) + ".userFullName").value(contains("Chu Cay Kiem Thu")))
                .andExpect(jsonPath(row(userHistory) + ".userEmail").value(contains("admin-list-owner@plantcare.com")))
                .andExpect(jsonPath(row(userHistory) + ".plantName").value(contains("Cay kiem thu")))
                .andExpect(jsonPath(row(userHistory) + ".plantLocation").value(contains("Ban cong tang 2")))
                .andExpect(jsonPath(row(userHistory) + ".diagnosisStatus").value(contains("FAILED")))
                .andExpect(jsonPath(row(userHistory) + ".userFeedback").value(contains(false)));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void admin_filtersByStatus() throws Exception {
        mockMvc.perform(get("/admin/ai-diagnoses").param("size", "200").param("status", "FAILED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath(row(userHistory)).isNotEmpty())
                .andExpect(jsonPath(row(guestHistory)).isEmpty());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void admin_filtersByDateRange() throws Exception {
        LocalDate today = LocalDate.now();

        mockMvc.perform(get("/admin/ai-diagnoses").param("size", "200")
                        .param("from", today.toString()).param("to", today.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath(row(guestHistory)).isNotEmpty());

        mockMvc.perform(get("/admin/ai-diagnoses").param("size", "200")
                        .param("from", today.plusDays(1).toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath(row(guestHistory)).isEmpty());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void admin_pageSize_isCappedAt200() throws Exception {
        mockMvc.perform(get("/admin/ai-diagnoses").param("size", "100000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.size").value(200));
    }

    @Test
    @WithMockUser(roles = {"USER"})
    void normalUser_isForbidden() throws Exception {
        mockMvc.perform(get("/admin/ai-diagnoses"))
                .andExpect(status().isForbidden());
    }

    @Test
    void anonymous_isRejected() throws Exception {
        mockMvc.perform(get("/admin/ai-diagnoses"))
                .andExpect(status().is4xxClientError());
    }
}
