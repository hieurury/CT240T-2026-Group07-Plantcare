package com.plantcare.server;

import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.enums.Role;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.enums.UserStatus;
import com.plantcare.server.repository.AIDiagnosisHistoryRepository;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.PlantTypeRepository;
import com.plantcare.server.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
class AIDiagnosisControllerTest {

    @Autowired
    private WebApplicationContext webApplicationContext;

    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AIDiagnosisHistoryRepository historyRepository;

    @Autowired
    private DiseaseRepository diseaseRepository;

    @Autowired
    private PlantRepository plantRepository;

    @Autowired
    private PlantTypeRepository plantTypeRepository;

    private User testUser;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();

        testUser = userRepository.findByEmail("tester@plantcare.com")
                .orElseGet(() -> userRepository.save(User.builder()
                        .email("tester@plantcare.com")
                        .fullName("Tester AI")
                        .password_hash("$2a$10$Abcdefghijklmnopqrstuvwxyz1234567890")
                        .role(Role.ROLE_USER)
                        .userStatus(UserStatus.ACTIVE)
                        .build()));
    }

    private byte[] createSampleLeafImageBytes() throws Exception {
        BufferedImage img = new BufferedImage(224, 224, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setColor(new Color(34, 139, 34)); // Xanh la cay
        g.fillRect(0, 0, 224, 224);

        // Tao duong gan la va dom nau de co do net Laplacian thuc te
        g.setColor(new Color(200, 200, 50));
        for (int i = 0; i < 224; i += 10) {
            g.drawLine(i, 0, i, 224);
            g.drawLine(0, i, 224, i);
        }
        g.setColor(new Color(160, 82, 45)); // Dom nau benh
        g.fillOval(60, 60, 50, 50);
        g.dispose();

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(img, "jpg", baos);
        return baos.toByteArray();
    }

    @Test
    void testDiagnoseApi_Success() throws Exception {
        byte[] imageBytes = createSampleLeafImageBytes();
        MockMultipartFile file = new MockMultipartFile(
                "imageFile",
                "test_leaf.jpg",
                "image/jpeg",
                imageBytes
        );

        mockMvc.perform(multipart("/ai/diagnose").file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.confidenceScore").isNumber())
                .andExpect(jsonPath("$.diseaseCode").isNotEmpty())
                .andExpect(jsonPath("$.commonName").isNotEmpty())
                .andExpect(jsonPath("$.treatmentProtocol").isNotEmpty())
                .andExpect(jsonPath("$.diagnosisStatus").value("COMPLETED"));
    }

    @Test
    void testDiagnoseApi_MultiAngle_SameImages_Success() throws Exception {
        byte[] imageBytes = createSampleLeafImageBytes();
        MockMultipartFile file1 = new MockMultipartFile(
                "imageFiles", "leaf_front.jpg", "image/jpeg", imageBytes);
        MockMultipartFile file2 = new MockMultipartFile(
                "imageFiles", "leaf_back.jpg", "image/jpeg", imageBytes);

        mockMvc.perform(multipart("/ai/diagnose").file(file1).file(file2))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.confidenceScore").isNumber())
                .andExpect(jsonPath("$.diseaseCode").isNotEmpty())
                .andExpect(jsonPath("$.diagnosisStatus").value("COMPLETED"));
    }

    @Test
    void testDiagnoseApi_WebpImage_Success() throws Exception {
        java.io.File fileOnDisk = new java.io.File("E:/aDmin/Downloads/khoaitaybenh.jpg");
        if (fileOnDisk.exists()) {
            byte[] bytes = java.nio.file.Files.readAllBytes(fileOnDisk.toPath());
            MockMultipartFile file = new MockMultipartFile(
                    "imageFile",
                    "khoaitaybenh.jpg",
                    "image/jpeg",
                    bytes
            );

            mockMvc.perform(multipart("/ai/diagnose").file(file))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.confidenceScore").isNumber())
                    .andExpect(jsonPath("$.diseaseCode").isNotEmpty())
                    .andExpect(jsonPath("$.diagnosisStatus").value("COMPLETED"));
        }
    }

    @Test
    void testDiagnoseApi_WithTrauBaPlant_AdaptsContextually() throws Exception {
        Plant trauBa = plantRepository.save(Plant.builder()
                .plantName("Cây trầu bà đế vương kim cương")
                .location("Ban công")
                .build());

        byte[] imageBytes = createSampleLeafImageBytes();
        MockMultipartFile file = new MockMultipartFile(
                "imageFile",
                "trau_ba_leaf.jpg",
                "image/jpeg",
                imageBytes
        );

        mockMvc.perform(multipart("/ai/diagnose")
                        .file(file)
                        .param("plantId", String.valueOf(trauBa.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plantName").value("Cây trầu bà đế vương kim cương"))
                .andExpect(jsonPath("$.commonName").value(org.hamcrest.Matchers.containsString("trầu bà")))
                .andExpect(jsonPath("$.commonName").value(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("cà chua"))))
                .andExpect(jsonPath("$.isSupportedCrop").value(false))
                .andExpect(jsonPath("$.warningMessage").value(org.hamcrest.Matchers.containsString("chưa nằm trong danh mục 14 cây trồng tối ưu")))
                .andExpect(jsonPath("$.treatmentProtocol").isNotEmpty());
    }

    @Test
    void testDiagnoseApi_PlantWithoutPlantType_DoesNotInheritModelCropPayload() throws Exception {
        // Đảm bảo bảng plant_types có sẵn payload cho loài mô hình hay đoán (cà chua)
        plantTypeRepository.findByCropCode("TOMATO").orElseGet(() ->
                plantTypeRepository.save(PlantType.builder()
                        .cropCode("TOMATO")
                        .commonName("Cây Cà Chua")
                        .payload(Map.of("quickParameters", Map.of("light", "Nắng 6-8h")))
                        .build()));

        Plant kimTien = plantRepository.save(Plant.builder()
                .plantName("Kim tiền")
                .location("Phòng khách")
                .build());

        MockMultipartFile file = new MockMultipartFile(
                "imageFile",
                "kim_tien_leaf.jpg",
                "image/jpeg",
                createSampleLeafImageBytes()
        );

        mockMvc.perform(multipart("/ai/diagnose")
                        .file(file)
                        .param("plantId", String.valueOf(kimTien.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isSupportedCrop").value(false))
                .andExpect(jsonPath("$.warningMessage").value(org.hamcrest.Matchers.containsString("Kim tiền")))
                // Cây ngoài 14 loại chỉ kèm cảnh báo, không được mượn cẩm nang của loài mô hình đoán
                .andExpect(jsonPath("$.carePayload").doesNotExist());
    }

    @Test
    void testDiagnoseApi_WithSupportedCropPlant_EnrichesCarePayload() throws Exception {
        PlantType tomatoType = plantTypeRepository.findByCropCode("TOMATO").orElseGet(() ->
                plantTypeRepository.save(PlantType.builder()
                        .cropCode("TOMATO")
                        .commonName("Cây Cà Chua")
                        .payload(Map.of("quickParameters", Map.of("light", "Nắng 6-8h")))
                        .build()));

        Plant caChua = plantRepository.save(Plant.builder()
                .plantName("Bé Cà Chua Ban Công")
                .plantType(tomatoType)
                .location("Sân thượng")
                .build());

        byte[] imageBytes = createSampleLeafImageBytes();
        MockMultipartFile file = new MockMultipartFile(
                "imageFile",
                "tomato_leaf.jpg",
                "image/jpeg",
                imageBytes
        );

        mockMvc.perform(multipart("/ai/diagnose")
                        .file(file)
                        .param("plantId", String.valueOf(caChua.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plantName").value("Bé Cà Chua Ban Công"))
                .andExpect(jsonPath("$.carePayload").isNotEmpty());
    }

    @Test
    void testDiagnoseApi_EmptyFile_ShouldReturn400() throws Exception {
        MockMultipartFile emptyFile = new MockMultipartFile(
                "imageFile",
                "empty.jpg",
                "image/jpeg",
                new byte[0]
        );

        mockMvc.perform(multipart("/ai/diagnose").file(emptyFile))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(username = "tester@plantcare.com", roles = {"USER"})
    void testGetUserHistoryApi_Success() throws Exception {
        mockMvc.perform(get("/ai/history")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());
    }

    @Test
    @WithMockUser(username = "tester@plantcare.com", roles = {"USER"})
    void testGetHistoryDetailApi_Success() throws Exception {
        Disease disease = diseaseRepository.save(Disease.builder()
                .diseaseCode("Test_Detail_Disease")
                .commonName("Bệnh kiểm thử chi tiết")
                .severityLevel(SeverityLevel.LOW)
                .build());

        AIDiagnosisHistory history = historyRepository.save(AIDiagnosisHistory.builder()
                .originalImageUrl("/uploads/ai/test.jpg")
                .thumbnailUrl("/uploads/ai/test.jpg")
                .confidenceScore(85.5f)
                .leafDetected(true)
                .diagnosisStatus(DiagnosisStatus.COMPLETED)
                .disease(disease)
                .user(testUser)
                .build());

        mockMvc.perform(get("/ai/history/" + history.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.historyId").value(history.getId()))
                .andExpect(jsonPath("$.commonName").value("Bệnh kiểm thử chi tiết"));
    }
}
