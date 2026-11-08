package com.plantcare.server.service.implement;

import com.plantcare.server.dto.response.AIDiagnosisHistoryResponse;
import com.plantcare.server.dto.response.DiagnosisResponse;
import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.AIDiagnosisMapper;
import com.plantcare.server.repository.AIDiagnosisHistoryRepository;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.AIDiagnosisService;
import com.plantcare.server.service.interfaces.ImageValidationService;
import com.plantcare.server.service.interfaces.StorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.awt.image.BufferedImage;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIDiagnosisServiceImpl implements AIDiagnosisService {

    private final ImageValidationService imageValidationService;
    private final StorageService storageService;
    private final OnnxInferenceService onnxInferenceService;
    private final GeminiConsultantService geminiConsultantService;
    private final AIDiagnosisHistoryRepository aiDiagnosisHistoryRepository;
    private final DiseaseRepository diseaseRepository;
    private final PlantRepository plantRepository;
    private final UserRepository userRepository;
    private final AIDiagnosisMapper aiDiagnosisMapper;

    @Override
    @Transactional
    public DiagnosisResponse diagnose(MultipartFile imageFile, Integer plantId) {
        log.info("Bat dau qua trinh chan doan benh cay trong AI...");

        // 1. Kiem tra tinh hop le cua anh (kich thuoc, do sang, do net laplacian)
        BufferedImage bufferedImage = imageValidationService.validateAndRead(imageFile);
        boolean leafDetected = imageValidationService.isLeafDetected(bufferedImage);

        // 2. Luu tru anh len Supabase Storage (hoac local)
        String imageUrl = storageService.uploadImage(imageFile);

        // 3. Suy luan mo hinh ONNX MobileNetV2
        OnnxInferenceService.InferenceResult inference = onnxInferenceService.infer(bufferedImage);

        // 4. Tra cuu hoac khoi tao thong tin benh tu CSDL
        Disease disease = resolveDisease(inference.topClass);

        // 5. Lay thong tin User hien tai (neu co dang nhap)
        User currentUser = getCurrentUserOptional().orElse(null);

        // 6. Lay thong tin Plant (neu nguoi dung chi dinh mot cay cu the)
        Plant plant = null;
        if (plantId != null) {
            plant = plantRepository.findById(plantId).orElse(null);
        }

        // 7. Luu vao lich su chan doan
        AIDiagnosisHistory history = AIDiagnosisHistory.builder()
                .originalImageUrl(imageUrl)
                .thumbnailUrl(imageUrl)
                .confidenceScore(inference.confidenceScore)
                .leafDetected(leafDetected)
                .diagnosisStatus(DiagnosisStatus.COMPLETED)
                .disease(disease)
                .plant(plant)
                .user(currentUser)
                .build();

        AIDiagnosisHistory savedHistory = aiDiagnosisHistoryRepository.save(history);

        // 8. Goi y loi khuyen chuyen gia (Hybrid Gemini AI neu duoc cau hinh)
        String geminiAdvice = geminiConsultantService.consultAdvice(
                plant != null ? plant.getPlantName() : null,
                disease.getCommonName(),
                disease.getSymptoms(),
                disease.getTreatmentProtocol()
        );

        // 9. Dong goi ket qua tra ve
        DiagnosisResponse response = aiDiagnosisMapper.toResponse(savedHistory);
        response.setTopPredictions(inference.topPredictions);
        response.setGeminiAdvice(geminiAdvice);

        log.info("Chan doan hoan tat thanh cong: History ID={}, Disease={}, Confidence={}%",
                savedHistory.getId(), disease.getCommonName(), inference.confidenceScore);

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AIDiagnosisHistoryResponse> getUserHistory(Pageable pageable) {
        User currentUser = getCurrentUser();
        Page<AIDiagnosisHistory> historyPage = aiDiagnosisHistoryRepository.findByUserOrderByCreatedAtDesc(currentUser, pageable);
        return historyPage.map(aiDiagnosisMapper::toHistoryResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public DiagnosisResponse getHistoryDetail(Integer id) {
        AIDiagnosisHistory history = aiDiagnosisHistoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.AI_DIAGNOSIS_NOT_FOUND));

        User currentUser = getCurrentUser();
        if (history.getUser() == null || !history.getUser().getId().equals(currentUser.getId())) {
            throw new BusinessException(ErrorCode.AI_DIAGNOSIS_NOT_FOUND);
        }

        DiagnosisResponse response = aiDiagnosisMapper.toResponse(history);
        String geminiAdvice = geminiConsultantService.consultAdvice(
                history.getPlant() != null ? history.getPlant().getPlantName() : null,
                history.getDisease() != null ? history.getDisease().getCommonName() : "Bệnh cây trồng",
                history.getDisease() != null ? history.getDisease().getSymptoms() : "",
                history.getDisease() != null ? history.getDisease().getTreatmentProtocol() : ""
        );
        response.setGeminiAdvice(geminiAdvice);
        return response;
    }

    @Override
    @Transactional
    public DiagnosisResponse consultGemini(Integer historyId) {
        AIDiagnosisHistory history = aiDiagnosisHistoryRepository.findById(historyId)
                .orElseThrow(() -> new BusinessException(ErrorCode.AI_DIAGNOSIS_NOT_FOUND));

        String geminiAdvice = geminiConsultantService.consultAdvice(
                history.getPlant() != null ? history.getPlant().getPlantName() : null,
                history.getDisease() != null ? history.getDisease().getCommonName() : "Bệnh cây trồng",
                history.getDisease() != null ? history.getDisease().getSymptoms() : "",
                history.getDisease() != null ? history.getDisease().getTreatmentProtocol() : ""
        );

        DiagnosisResponse response = aiDiagnosisMapper.toResponse(history);
        response.setGeminiAdvice(geminiAdvice);
        return response;
    }

    private Disease resolveDisease(OnnxInferenceService.ClassInfo classInfo) {
        return diseaseRepository.findByDiseaseCode(classInfo.code)
                .orElseGet(() -> {
                    log.info("Chua co du lieu cho ma benh '{}' trong DB, tao ban ghi khoi tao mac dinh...", classInfo.code);
                    boolean isHealthy = classInfo.code.toLowerCase().contains("healthy");
                    SeverityLevel severity = isHealthy ? SeverityLevel.LOW : SeverityLevel.MEDIUM;

                    String protocol = isHealthy
                            ? "Cây phát triển tốt. Duy trì chế độ tưới nước đều đặn và bón phân định kỳ theo nhu cầu từng giai đoạn."
                            : "Bước 1 (Cơ học): Cách ly cây bệnh, cắt bỏ các lá bị tổn thương.\n" +
                              "Bước 2 (Sinh học): Giảm độ ẩm môi trường, tưới sát gốc cây vào buổi sáng, phun chế phẩm sinh học đối kháng.\n" +
                              "Bước 3 (Hóa học): Dùng thuốc bảo vệ thực vật chuyên dụng theo khuyến cáo kỹ thuật nông nghiệp địa phương nếu bệnh lây lan rộng.";

                    Disease defaultDisease = Disease.builder()
                            .diseaseCode(classInfo.code)
                            .commonName(classInfo.vietnameseName)
                            .scientificName(classInfo.englishName)
                            .symptoms("Triệu chứng đặc trưng phát hiện bởi mô hình nhận diện thị giác máy tính: " + classInfo.vietnameseName)
                            .treatmentProtocol(protocol)
                            .pathogenType(isHealthy ? "NONE" : "UNKNOWN")
                            .severityLevel(severity)
                            .build();

                    return diseaseRepository.save(defaultDisease);
                });
    }

    private Optional<User> getCurrentUserOptional() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return Optional.empty();
        }
        return userRepository.findByEmail(auth.getName());
    }

    private User getCurrentUser() {
        return getCurrentUserOptional()
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
    }
}
