package com.plantcare.server;

import com.plantcare.server.dto.request.AIFeedbackRequest;
import com.plantcare.server.dto.request.VerifyFeedbackRequest;
import com.plantcare.server.dto.response.AIFeedbackResponse;
import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.repository.AIDiagnosisHistoryRepository;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.service.interfaces.AIFeedbackService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class AIFeedbackServiceTest {

    @Autowired
    private AIFeedbackService feedbackService;

    @Autowired
    private AIDiagnosisHistoryRepository diagnosisHistoryRepository;

    @Autowired
    private DiseaseRepository diseaseRepository;

    @Test
    @Transactional
    void testFeedbackWorkflowAndDatasetExport() throws Exception {
        // 1. Tao Disease gia lap
        Disease diseaseA = diseaseRepository.save(Disease.builder()
                .diseaseCode("Test_Disease_A")
                .commonName("Bệnh mẫu A")
                .severityLevel(SeverityLevel.LOW)
                .build());

        Disease diseaseB = diseaseRepository.save(Disease.builder()
                .diseaseCode("Test_Disease_B")
                .commonName("Bệnh mẫu B")
                .severityLevel(SeverityLevel.HIGH)
                .build());

        Path imageDir = Path.of("uploads/ai");
        Files.createDirectories(imageDir);
        Path imageFile = imageDir.resolve("test.jpg");
        Files.write(imageFile, new byte[] {
                (byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xD9
        });

        AIDiagnosisHistory history = diagnosisHistoryRepository.save(AIDiagnosisHistory.builder()
                .originalImageUrl("/uploads/ai/test.jpg")
                .thumbnailUrl("/uploads/ai/test.jpg")
                .confidenceScore(60.0f)
                .leafDetected(true)
                .diagnosisStatus(DiagnosisStatus.COMPLETED)
                .disease(diseaseA)
                .build());

        // 3. Nguoi dung gui feedback bao sai
        AIFeedbackRequest fbRequest = AIFeedbackRequest.builder()
                .diagnosisHistoryId(history.getId())
                .userComment("La bi chay vang chu khong phai benh mau A")
                .isAccurate(false)
                .build();

        AIFeedbackResponse fbResponse = feedbackService.submitFeedback(fbRequest);
        assertNotNull(fbResponse);
        assertNotNull(fbResponse.getId());
        assertEquals("La bi chay vang chu khong phai benh mau A", fbResponse.getUserComment());

        // 4. Admin tham dinh lai
        VerifyFeedbackRequest verifyRequest = VerifyFeedbackRequest.builder()
                .correctedDiseaseId(diseaseB.getId())
                .adminNote("Chuyen gia xac nhan day la benh mau B")
                .build();

        AIFeedbackResponse verifiedResponse = feedbackService.verifyFeedback(fbResponse.getId(), verifyRequest);
        assertNotNull(verifiedResponse);
        assertEquals(diseaseB.getId(), verifiedResponse.getCorrectedDiseaseId());

        // 5. Xuat Dataset ZIP
        byte[] zipBytes = feedbackService.exportDatasetZip();
        assertNotNull(zipBytes);
        assertTrue(zipBytes.length > 0);

        // Doc va kiem tra cac file trong ZIP
        List<String> entryNames = new ArrayList<>();
        try (ZipInputStream zis = new ZipInputStream(new ByteArrayInputStream(zipBytes))) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                entryNames.add(entry.getName());
                zis.closeEntry();
            }
        }

        assertTrue(entryNames.contains("dataset_annotations.json"));
        assertTrue(entryNames.contains("README_RETRAIN.md"));
        assertTrue(entryNames.contains("class_index.json"));
        assertTrue(entryNames.contains("train.py"));
        assertTrue(entryNames.stream().anyMatch(name -> name.startsWith("images/Test_Disease_B/")));
    }
}
