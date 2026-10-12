package com.plantcare.server.service.implement;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.plantcare.server.dto.request.AIFeedbackRequest;
import com.plantcare.server.dto.request.VerifyFeedbackRequest;
import com.plantcare.server.dto.response.AIFeedbackResponse;
import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.AIModelFeedback;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.AIFeedbackMapper;
import com.plantcare.server.repository.AIDiagnosisHistoryRepository;
import com.plantcare.server.repository.AIModelFeedbackRepository;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.service.interfaces.AIFeedbackService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIFeedbackServiceImpl implements AIFeedbackService {

    private final AIModelFeedbackRepository feedbackRepository;
    private final AIDiagnosisHistoryRepository diagnosisHistoryRepository;
    private final DiseaseRepository diseaseRepository;
    private final AIFeedbackMapper feedbackMapper;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new JavaTimeModule())
            .enable(SerializationFeature.INDENT_OUTPUT);

    @Override
    @Transactional
    public AIFeedbackResponse submitFeedback(AIFeedbackRequest request) {
        AIDiagnosisHistory history = diagnosisHistoryRepository.findById(request.getDiagnosisHistoryId())
                .orElseThrow(() -> new BusinessException(ErrorCode.AI_DIAGNOSIS_NOT_FOUND));

        // Kiem tra da tung co feedback chua
        Optional<AIModelFeedback> existingOpt = feedbackRepository.findByAiDiagnosisHistoryId(history.getId());
        if (existingOpt.isPresent()) {
            throw new BusinessException(ErrorCode.AI_FEEDBACK_ALREADY_EXISTS);
        }

        // Cap nhat user_feedback trong lich su chan doan
        history.setUserFeedback(request.getIsAccurate());
        diagnosisHistoryRepository.save(history);

        // Tao ban ghi feedback
        AIModelFeedback feedback = AIModelFeedback.builder()
                .aiDiagnosisHistory(history)
                .feedbackType(request.getFeedbackType() != null ? request.getFeedbackType() : com.plantcare.server.enums.FeedbackType.INCORRECT_DISEASE)
                .userComment(request.getUserComment())
                .isExported(false)
                .build();

        AIModelFeedback saved = feedbackRepository.save(feedback);
        log.info("Nguoi dung gui gop y cho ca chan doan ID={}: '{}'", history.getId(), request.getUserComment());

        return feedbackMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AIFeedbackResponse> getPendingFeedback(Pageable pageable) {
        Page<AIModelFeedback> pendingPage = feedbackRepository.findByCorrectedDiseaseIsNull(pageable);
        return pendingPage.map(feedbackMapper::toResponse);
    }

    @Override
    @Transactional
    public AIFeedbackResponse verifyFeedback(Integer feedbackId, VerifyFeedbackRequest request) {
        AIModelFeedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new BusinessException(ErrorCode.AI_FEEDBACK_NOT_FOUND));

        Disease correctedDisease = diseaseRepository.findById(request.getCorrectedDiseaseId())
                .orElseThrow(() -> new BusinessException(ErrorCode.DISEASE_NOT_FOUND));

        feedback.setCorrectedDisease(correctedDisease);
        feedback.setAdminNote(request.getAdminNote());

        AIModelFeedback updated = feedbackRepository.save(feedback);
        log.info("Admin tham dinh phan hoi ID={}: Nhãn dung='{}', Ghi chu='{}'",
                feedbackId, correctedDisease.getCommonName(), request.getAdminNote());

        return feedbackMapper.toResponse(updated);
    }

    @Override
    @Transactional
    public byte[] exportDatasetZip() {
        List<AIModelFeedback> verifiedFeedbacks = feedbackRepository.findByIsExportedFalseAndCorrectedDiseaseIsNotNull();
        if (verifiedFeedbacks.isEmpty()) {
            log.info("Khong co du lieu phan hoi moi can xuat dataset.");
        }

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
             ZipOutputStream zos = new ZipOutputStream(baos)) {

            List<Map<String, Object>> annotationsList = new ArrayList<>();
            LocalDateTime exportTime = LocalDateTime.now();

            for (int i = 0; i < verifiedFeedbacks.size(); i++) {
                AIModelFeedback fb = verifiedFeedbacks.get(i);
                AIDiagnosisHistory hist = fb.getAiDiagnosisHistory();
                String imgUrl = hist.getOriginalImageUrl();
                String ext = ".jpg";
                if (imgUrl != null && imgUrl.contains(".")) {
                    int dot = imgUrl.lastIndexOf('.');
                    ext = imgUrl.substring(dot);
                }
                String imageFilename = String.format("images/sample_%d_%s%s", fb.getId(), UUID.randomUUID().toString().substring(0, 8), ext);

                // Doc byte anh tu URL hoac file local
                byte[] imageBytes = fetchImageBytes(imgUrl);
                if (imageBytes != null && imageBytes.length > 0) {
                    ZipEntry imgEntry = new ZipEntry(imageFilename);
                    zos.putNextEntry(imgEntry);
                    zos.write(imageBytes);
                    zos.closeEntry();
                }

                // Ghi vao danh sach metadata annotation
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("feedback_id", fb.getId());
                item.put("diagnosis_history_id", hist.getId());
                item.put("image_file", imageFilename);
                item.put("original_prediction", hist.getDisease() != null ? hist.getDisease().getDiseaseCode() : "Unknown");
                item.put("original_confidence", hist.getConfidenceScore());
                item.put("corrected_disease_code", fb.getCorrectedDisease().getDiseaseCode());
                item.put("corrected_disease_name", fb.getCorrectedDisease().getCommonName());
                item.put("user_comment", fb.getUserComment());
                item.put("admin_note", fb.getAdminNote());
                item.put("created_at", fb.getCreatedAt().toString());
                annotationsList.add(item);

                // Danh dau da xuat
                fb.setIsExported(true);
                fb.setExportedAt(exportTime);
            }

            // Ghi file dataset_annotations.json vao goc file ZIP
            Map<String, Object> rootDataset = new LinkedHashMap<>();
            rootDataset.put("dataset_name", "PlantCare_Verified_Dataset");
            rootDataset.put("version", "1.0.0");
            rootDataset.put("exported_at", exportTime.toString());
            rootDataset.put("total_samples", annotationsList.size());
            rootDataset.put("annotations", annotationsList);

            String jsonContent = objectMapper.writeValueAsString(rootDataset);
            ZipEntry jsonEntry = new ZipEntry("dataset_annotations.json");
            zos.putNextEntry(jsonEntry);
            zos.write(jsonContent.getBytes(StandardCharsets.UTF_8));
            zos.closeEntry();

            // Ghi file README_RETRAIN.md huong dan retrain cho ML engineer
            String readmeContent = "# PlantCare Retraining Dataset\n\n" +
                    "Tập dữ liệu này gồm các ảnh thực tế được người dùng báo cáo sai và đã được Admin/Chuyên gia thẩm định lại nhãn chuẩn.\n\n" +
                    "## Cấu trúc thư mục:\n" +
                    "- `images/`: Chứa các file ảnh gốc của người dùng.\n" +
                    "- `dataset_annotations.json`: File mô tả nhãn chuẩn xác để đưa vào pipeline huấn luyện mô hình.\n\n" +
                    "Người phụ trách AI có thể dùng script Python (PyTorch/TensorFlow) nạp file annotations này để fine-tune mô hình MobileNetV2.\n";

            ZipEntry readmeEntry = new ZipEntry("README_RETRAIN.md");
            zos.putNextEntry(readmeEntry);
            zos.write(readmeContent.getBytes(StandardCharsets.UTF_8));
            zos.closeEntry();

            zos.finish();
            feedbackRepository.saveAll(verifiedFeedbacks);

            log.info("Xuat tap du lieu thanh cong: {} mau, export time: {}", annotationsList.size(), exportTime);
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("Loi khi tao file ZIP xuat dataset: {}", e.getMessage(), e);
            throw new RuntimeException("Lỗi khi tạo tập dữ liệu xuất nén: " + e.getMessage(), e);
        }
    }

    private byte[] fetchImageBytes(String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) {
            return null;
        }

        // Neu la file local (/uploads/ai/...)
        if (imageUrl.startsWith("/uploads/") || imageUrl.startsWith("uploads/")) {
            String path = imageUrl.startsWith("/") ? imageUrl.substring(1) : imageUrl;
            File file = new File(path);
            if (file.exists()) {
                try (FileInputStream fis = new FileInputStream(file)) {
                    return fis.readAllBytes();
                } catch (Exception e) {
                    log.warn("Khong the doc file local {}: {}", path, e.getMessage());
                }
            }
        }

        // Neu la URL online (Supabase Storage, Cloudinary...)
        if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
            try {
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(imageUrl))
                        .timeout(Duration.ofSeconds(10))
                        .GET()
                        .build();

                HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());
                if (response.statusCode() == 200) {
                    return response.body();
                }
            } catch (Exception e) {
                log.warn("Khong the tai anh tu URL {}: {}", imageUrl, e.getMessage());
            }
        }

        return null;
    }
}
