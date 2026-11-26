package com.plantcare.server.service.implement;

import com.plantcare.server.dto.response.AIDiagnosisHistoryResponse;
import com.plantcare.server.dto.response.DiagnosisResponse;
import com.plantcare.server.dto.response.PredictionItem;
import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.entity.User;
import com.plantcare.server.entity.UserPlantId;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.enums.PathogenType;
import com.plantcare.server.enums.PlantHealthStatus;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.AIDiagnosisMapper;
import com.plantcare.server.repository.AIDiagnosisHistoryRepository;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.PlantTypeRepository;
import com.plantcare.server.repository.UserPlantRepository;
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
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIDiagnosisServiceImpl implements AIDiagnosisService {

    private final ImageValidationService imageValidationService;
    private final StorageService storageService;
    private final OnnxInferenceService onnxInferenceService;
    private final GroqConsultantService groqConsultantService;
    private final AIDiagnosisHistoryRepository aiDiagnosisHistoryRepository;
    private final DiseaseRepository diseaseRepository;
    private final PlantRepository plantRepository;
    private final PlantTypeRepository plantTypeRepository;
    private final UserPlantRepository userPlantRepository;
    private final UserRepository userRepository;
    private final AIDiagnosisMapper aiDiagnosisMapper;

    @Override
    @Transactional
    public DiagnosisResponse diagnose(MultipartFile imageFile, Integer plantId) {
        return diagnose(imageFile, plantId, false);
    }

    @Override
    @Transactional
    public DiagnosisResponse diagnose(MultipartFile imageFile, Integer plantId, Boolean saveToProfile) {
        List<MultipartFile> files = new ArrayList<>();
        if (imageFile != null) {
            files.add(imageFile);
        }
        return diagnose(files, plantId, saveToProfile);
    }

    @Override
    @Transactional
    public DiagnosisResponse diagnose(List<MultipartFile> imageFiles, Integer plantId, Boolean saveToProfile) {
        log.info("Bat dau qua trinh chan doan benh cay trong AI (saveToProfile={}, soAnh={})...",
                saveToProfile, imageFiles == null ? 0 : imageFiles.size());

        if (imageFiles == null || imageFiles.isEmpty()) {
            throw new BusinessException(ErrorCode.IMAGE_EMPTY);
        }

        List<MultipartFile> files = imageFiles.stream()
                .filter(f -> f != null && !f.isEmpty())
                .toList();
        if (files.isEmpty()) {
            throw new BusinessException(ErrorCode.IMAGE_EMPTY);
        }
        if (files.size() > 3) {
            throw new BusinessException(ErrorCode.TOO_MANY_DIAGNOSIS_IMAGES);
        }

        // ID đã chọn phải tồn tại; không âm thầm chuyển sang chẩn đoán tự do/cây khác.
        final Plant plant = plantId == null ? null : plantRepository.findById(plantId)
                .orElseThrow(() -> new BusinessException(ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây đã chọn trong vườn."));
        final String expectedHost = expectedHostEnglish(plant);
        if (plant != null && expectedHost == null) {
            throw new BusinessException(ErrorCode.UNSUPPORTED_CROP);
        }

        List<BufferedImage> bufferedImages = new ArrayList<>();
        boolean leafDetected = true;
        boolean blurry = false;
        for (MultipartFile file : files) {
            BufferedImage bufferedImage = imageValidationService.validateAndRead(file);
            bufferedImages.add(bufferedImage);
            leafDetected &= imageValidationService.isLeafDetected(bufferedImage);
            blurry |= imageValidationService.isTooBlurry(bufferedImage);
        }

        OnnxInferenceService.InferenceResult inference;
        try {
            inference = onnxInferenceService.inferMultiAngle(bufferedImages, expectedHost);
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Loi hop nhat da goc ONNX: {}", e.getMessage(), e);
            throw new BusinessException(ErrorCode.AI_INFERENCE_FAILED, "Không phân tích được bộ ảnh đa góc.");
        }
        assertUsableInference(inference, plant);
        List<PredictionItem> predictions = adaptPredictions(inference.topPredictions, plant);

        // Tất cả validation phải xong trước upload / tạo bệnh / lưu history / đổi healthStatus.
        User currentUser = Boolean.TRUE.equals(saveToProfile) ? getCurrentUser() : null;
        String imageUrl = storageService.uploadImage(files.get(0));
        Disease disease = resolveDisease(inference.topClass, plant);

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

        // Cap nhat healthStatus cho UserPlant neu nguoi dung da luu vao ho so
        if (currentUser != null && plant != null) {
            try {
                UserPlantId userPlantId = new UserPlantId(currentUser.getId(), plant.getId());
                userPlantRepository.findById(userPlantId).ifPresent(userPlant -> {
                    userPlant.setHealthStatus(isHealthyDisease(disease) ? PlantHealthStatus.HEALTHY : PlantHealthStatus.DISEASED);
                    userPlantRepository.save(userPlant);
                    log.info("Da cap nhat healthStatus cua UserPlant (userId={}, plantId={}) thanh {}",
                            currentUser.getId(), plant.getId(), userPlant.getHealthStatus());
                });
            } catch (Exception e) {
                log.warn("Khong the cap nhat healthStatus cho UserPlant: {}", e.getMessage());
            }
        }

        // 8. Tim loai cay tuong ung va doc cam nang payload
        PlantType resolvedPlantType = resolvePlantType(plant, inference.topClass.hostCropEnglish);

        boolean plantSupported = isPlantInSupportedCrops(plant);
        boolean isCropMatch = (plant == null) || isPlantMatchingCrop(plant, inference.topClass.hostCropEnglish);
        boolean isSupportedCrop = plant == null || plantSupported;
        String warningMessage = DiagnosisCareSupport.cropWarning(
                plant, plantSupported, isCropMatch, inference.confidenceScore,
                !leafDetected, blurry, false);

        DiagnosisResponse response = aiDiagnosisMapper.toResponse(savedHistory);
        response.setTopPredictions(predictions);
        applyLiveHealthyProtocol(response, disease, resolvedPlantType,
                plant != null ? plant.getPlantName() : inference.topClass.hostCropVietnamese);
        response.setIsSupportedCrop(isSupportedCrop);
        response.setWarningMessage(warningMessage);
        if (resolvedPlantType != null && resolvedPlantType.getPayload() != null) {
            response.setCarePayload(resolvedPlantType.getPayload());
        }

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
        OnnxInferenceService.ClassInfo ci = history.getDisease() != null ? onnxInferenceService.findClassByCode(history.getDisease().getDiseaseCode()) : null;
        PlantType resolvedPlantType = resolvePlantType(history.getPlant(), ci != null ? ci.hostCropEnglish : null);

        boolean plantSupported = isPlantInSupportedCrops(history.getPlant());
        boolean isCropMatch = (history.getPlant() == null) || (ci != null && isPlantMatchingCrop(history.getPlant(), ci.hostCropEnglish));
        boolean isSupportedCrop = history.getPlant() == null || plantSupported;
        String warningMessage = DiagnosisCareSupport.cropWarning(
                history.getPlant(), plantSupported, isCropMatch, history.getConfidenceScore());
        applyLiveHealthyProtocol(response, history.getDisease(), resolvedPlantType,
                history.getPlant() != null ? history.getPlant().getPlantName() : (ci != null ? ci.hostCropVietnamese : null));

        response.setIsSupportedCrop(isSupportedCrop);
        response.setWarningMessage(warningMessage);
        if (resolvedPlantType != null && resolvedPlantType.getPayload() != null) {
            response.setCarePayload(resolvedPlantType.getPayload());
        }
        return response;
    }

    @Override
    @Transactional
    public DiagnosisResponse consultGemini(Integer historyId) {
        AIDiagnosisHistory history = aiDiagnosisHistoryRepository.findById(historyId)
                .orElseThrow(() -> new BusinessException(ErrorCode.AI_DIAGNOSIS_NOT_FOUND));
        assertUsableHistory(history, history.getPlant());

        OnnxInferenceService.ClassInfo ci = history.getDisease() != null ? onnxInferenceService.findClassByCode(history.getDisease().getDiseaseCode()) : null;
        PlantType resolvedPlantType = resolvePlantType(history.getPlant(), ci != null ? ci.hostCropEnglish : null);
        String careContext = DiagnosisCareSupport.careContext(resolvedPlantType);

        boolean plantSupported = isPlantInSupportedCrops(history.getPlant());
        boolean isCropMatch = (history.getPlant() == null) || (ci != null && isPlantMatchingCrop(history.getPlant(), ci.hostCropEnglish));
        boolean isSupportedCrop = history.getPlant() == null || plantSupported;
        String warningMessage = DiagnosisCareSupport.cropWarning(
                history.getPlant(), plantSupported, isCropMatch, history.getConfidenceScore());

        GroqConsultantService.ConsultResult consult = groqConsultantService.consultAdvice(
                history.getPlant() != null ? history.getPlant().getPlantName() : (resolvedPlantType != null ? resolvedPlantType.getCommonName() : null),
                history.getDisease() != null ? history.getDisease().getCommonName() : "Bệnh cây trồng",
                history.getDisease() != null ? history.getDisease().getSymptoms() : "",
                history.getDisease() != null ? history.getDisease().getTreatmentProtocol() : "",
                careContext,
                warningMessage
        );

        DiagnosisResponse response = aiDiagnosisMapper.toResponse(history);
        applyLiveHealthyProtocol(response, history.getDisease(), resolvedPlantType,
                history.getPlant() != null ? history.getPlant().getPlantName() : (ci != null ? ci.hostCropVietnamese : null));
        response.setGeminiAdvice(consult.advice());
        response.setConsultError(consult.error());
        response.setAiConsult(consult.structured());
        response.setIsSupportedCrop(isSupportedCrop);
        response.setWarningMessage(warningMessage);
        if (resolvedPlantType != null && resolvedPlantType.getPayload() != null) {
            response.setCarePayload(resolvedPlantType.getPayload());
        }
        return response;
    }

    @Override
    @Transactional
    public DiagnosisResponse saveHistoryToProfile(Integer historyId, Integer plantId) {
        AIDiagnosisHistory history = aiDiagnosisHistoryRepository.findById(historyId)
                .orElseThrow(() -> new BusinessException(ErrorCode.AI_DIAGNOSIS_NOT_FOUND));

        User currentUser = getCurrentUser();
        if (history.getUser() != null && !history.getUser().getId().equals(currentUser.getId())) {
            throw new BusinessException(ErrorCode.AI_DIAGNOSIS_NOT_FOUND);
        }
        Plant targetPlant = plantId == null ? history.getPlant() : plantRepository.findById(plantId)
                .orElseThrow(() -> new BusinessException(ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây đã chọn trong vườn."));
        // Lưu/link sau chẩn đoán cũng phải đối chiếu loài; không gắn bệnh cà chua sang cây khác.
        assertUsableHistory(history, targetPlant);
        history.setUser(currentUser);
        history.setPlant(targetPlant);
        if (targetPlant != null) {
            UserPlantId userPlantId = new UserPlantId(currentUser.getId(), targetPlant.getId());
            userPlantRepository.findById(userPlantId).ifPresent(userPlant -> {
                userPlant.setHealthStatus(isHealthyDisease(history.getDisease())
                        ? PlantHealthStatus.HEALTHY : PlantHealthStatus.DISEASED);
                userPlantRepository.save(userPlant);
            });
        }

        AIDiagnosisHistory savedHistory = aiDiagnosisHistoryRepository.save(history);
        return aiDiagnosisMapper.toResponse(savedHistory);
    }

    @Override
    @Transactional
    public DiagnosisResponse linkPlantToHistory(Integer historyId, Integer plantId) {
        return saveHistoryToProfile(historyId, plantId);
    }

    private String expectedHostEnglish(Plant plant) {
        if (plant == null) return null;
        PlantType type = plant.getPlantType();
        if (type != null) {
            String code = type.getCropCode();
            if (code != null && !code.isBlank()) {
                // crop_code là nguồn chuẩn; code ngoài mô hình không được nickname ghi đè.
                return OnnxInferenceService.isSupportedCropCode(code)
                        ? OnnxInferenceService.hostFromName(code) : null;
            }
            String fromType = OnnxInferenceService.hostFromName(type.getCommonName());
            if (fromType == null) fromType = OnnxInferenceService.hostFromName(type.getScienificName());
            return fromType;
        }
        return OnnxInferenceService.hostFromName(plant.getPlantName());
    }

    private boolean isPlantMatchingCrop(Plant plant, String hostCropEnglish) {
        String expected = expectedHostEnglish(plant);
        return expected != null && hostCropEnglish != null && expected.equalsIgnoreCase(hostCropEnglish);
    }

    /** Độc lập với nhãn vừa dự đoán; không suy ra supported chỉ vì tên cây khớp một top-3. */
    private boolean isPlantInSupportedCrops(Plant plant) {
        return expectedHostEnglish(plant) != null;
    }

    private void assertSupportedHost(Plant plant, String predictedHost) {
        if (plant == null) return;
        String expected = expectedHostEnglish(plant);
        if (expected == null) throw new BusinessException(ErrorCode.UNSUPPORTED_CROP);
        if (predictedHost == null || !expected.equalsIgnoreCase(predictedHost)) {
            throw new BusinessException(ErrorCode.HOST_CROP_MISMATCH);
        }
    }

    private void assertUsableInference(OnnxInferenceService.InferenceResult inference, Plant plant) {
        if (inference == null || inference.topClass == null) {
            throw new BusinessException(ErrorCode.AI_INFERENCE_FAILED);
        }
        // Chưa đủ bằng chứng thì không khẳng định ảnh thuộc một loài khác.
        // Kiểm tra phân phối độc lập với cây đã chọn trước khi đối chiếu loài.
        if (inference.distributionUncertain || !Float.isFinite(inference.confidenceScore)
                || inference.confidenceScore < OnnxInferenceService.MIN_DIAGNOSIS_CONFIDENCE * 100f
                || inference.confidenceScore > 100f
                || onnxInferenceService.isDistributionUncertain(inference.probabilities, null)) {
            throw new BusinessException(ErrorCode.DIAGNOSIS_UNCERTAIN);
        }
        assertSupportedHost(plant, inference.topClass.hostCropEnglish);
    }

    private void assertUsableHistory(AIDiagnosisHistory history, Plant targetPlant) {
        if (history.getDiagnosisStatus() != DiagnosisStatus.COMPLETED || history.getConfidenceScore() == null
                || !Float.isFinite(history.getConfidenceScore())
                || history.getConfidenceScore() < OnnxInferenceService.MIN_DIAGNOSIS_CONFIDENCE * 100f
                || history.getConfidenceScore() > 100f) {
            throw new BusinessException(ErrorCode.DIAGNOSIS_UNCERTAIN);
        }
        OnnxInferenceService.ClassInfo ci = history.getDisease() == null ? null
                : onnxInferenceService.findClassByCode(history.getDisease().getDiseaseCode());
        if (ci == null) throw new BusinessException(ErrorCode.DIAGNOSIS_UNCERTAIN);
        assertSupportedHost(targetPlant, ci.hostCropEnglish);
    }

    /**
     * Loại cây dùng để đọc cẩm nang (payload) cho kết quả chẩn đoán.
     * - Cây trong vườn đã gán loại cây: dùng loại đó.
     * - Cây trong vườn chưa gán loại cây: chỉ dùng cẩm nang của loài mô hình đoán khi tên cây khớp loài đó;
     *   cây ngoài 14 loại (Kim tiền, Trầu bà...) không có cẩm nang, tránh mượn nhầm của loài khác.
     * - Chẩn đoán tự do (không chọn cây): dùng loài mô hình đoán.
     */
    private PlantType resolvePlantType(Plant plant, String hostCropEnglish) {
        if (plant != null) {
            if (plant.getPlantType() != null) {
                return plant.getPlantType();
            }
            return isPlantMatchingCrop(plant, hostCropEnglish) ? findByModelCrop(hostCropEnglish) : null;
        }
        return findByModelCrop(hostCropEnglish);
    }

    private PlantType findByModelCrop(String hostCropEnglish) {
        if (hostCropEnglish == null || hostCropEnglish.isBlank()) {
            return null;
        }
        return plantTypeRepository.findByCropCode(hostCropEnglish.trim().toUpperCase()).orElse(null);
    }

    private boolean isHealthyDisease(Disease disease) {
        OnnxInferenceService.ClassInfo ci = disease == null ? null
                : onnxInferenceService.findClassByCode(disease.getDiseaseCode());
        // Severity LOW là mức độ bệnh, không phải bằng chứng khỏe mạnh.
        return ci != null && ci.isHealthy();
    }

    /**
     * Cây khỏe mạnh: hướng dẫn duy trì lấy trực tiếp từ payload hiện tại của loại cây mỗi lần trả kết quả,
     * không dùng bản đã lưu trong bảng diseases ở lần chẩn đoán đầu (sửa payload sẽ có hiệu lực ngay).
     */
    private void applyLiveHealthyProtocol(DiagnosisResponse response, Disease disease,
                                          PlantType plantType, String plantName) {
        if (isHealthyDisease(disease)) {
            response.setTreatmentProtocol(DiagnosisCareSupport.healthyProtocol(plantType, plantName));
        }
    }

    private Disease resolveDisease(OnnxInferenceService.ClassInfo classInfo, Plant plant) {
        // Không chuyển bệnh của loài khác thành ADAPTED_* / HEALTHY_PLANT_* cho cây vườn.
        assertSupportedHost(plant, classInfo.hostCropEnglish);
        Disease seeded = findPlantVillageDisease(classInfo.code);
        if (seeded != null) return seeded;

        PlantType resolvedPlantType = resolvePlantType(plant, classInfo.hostCropEnglish);
        String defaultProtocol = classInfo.isHealthy()
                ? DiagnosisCareSupport.healthyProtocol(resolvedPlantType, classInfo.hostCropVietnamese)
                : generateAdaptedProtocol(classInfo.conditionCode, classInfo.hostCropVietnamese);
        String symptoms = "Gợi ý từ mô hình phân loại ảnh lá, cần đối chiếu triệu chứng thực tế: " + classInfo.vietnameseName;
        SeverityLevel severity = classInfo.isHealthy() ? SeverityLevel.LOW : determineSeverity(classInfo.conditionCode);
        return getOrCreateDisease(classInfo.code, classInfo.vietnameseName, scientificNameOf(classInfo),
                defaultProtocol, symptoms, pathogenTypeOf(classInfo), severity);
    }

    /** Tên khoa học (Latin) của mầm bệnh; để trống khi cây khỏe mạnh hoặc chưa rõ, không điền tên tiếng Anh hay tiếng Việt. */
    private static String scientificNameOf(OnnxInferenceService.ClassInfo classInfo) {
        if (classInfo.isHealthy()) {
            return null;
        }
        String name = classInfo.pathogenScientificName;
        return name == null || name.isBlank() || "unknown".equalsIgnoreCase(name.trim()) ? null : name.trim();
    }

    /** Mã loại tác nhân (FUNGI, BACTERIA, VIRUS, PEST, NONE, UNKNOWN) lưu ở cột pathogen_type. */
    private static String pathogenTypeOf(OnnxInferenceService.ClassInfo classInfo) {
        return PathogenType.classify(classInfo.pathogenScientificName, classInfo.conditionCode, classInfo.isHealthy()).name();
    }

    private Disease findPlantVillageDisease(String code) {
        if (code == null || code.isBlank()) {
            return null;
        }
        return diseaseRepository.findByDiseaseCode(code)
                .or(() -> code.contains("___")
                        ? diseaseRepository.findByDiseaseCode(code.replace("___", "__"))
                        : Optional.empty())
                .orElse(null);
    }

    private Disease getOrCreateDisease(String code, String commonName, String scientificName,
                                       String protocol, String symptoms, String pathogen, SeverityLevel severity) {
        Disease existing = findPlantVillageDisease(code);
        if (existing != null) {
            return existing;
        }
        return diseaseRepository.findByDiseaseCode(code)
                .orElseGet(() -> {
                    log.info("Chua co du lieu cho ma benh '{}' trong DB, tao ban ghi moi: {}", code, commonName);
                    Disease newDisease = Disease.builder()
                            .diseaseCode(code)
                            .commonName(commonName)
                            .scientificName(scientificName)
                            .symptoms(symptoms)
                            .treatmentProtocol(protocol)
                            .pathogenType(pathogen)
                            .severityLevel(severity)
                            .showInGuide(false)
                            .build();
                    return diseaseRepository.save(newDisease);
                });
    }

    private List<PredictionItem> adaptPredictions(List<PredictionItem> originalPredictions, Plant plant) {
        if (originalPredictions == null || plant == null) return originalPredictions;
        // Chỉ lọc nhãn cùng loài, giữ nguyên tên và confidence gốc (không chia lại tổng thành 100%).
        return originalPredictions.stream().filter(item -> {
            OnnxInferenceService.ClassInfo ci = onnxInferenceService.findClassByCode(item.getDiseaseCode());
            return ci != null && isPlantMatchingCrop(plant, ci.hostCropEnglish);
        }).toList();
    }

    private String generateAdaptedProtocol(String conditionCode, String plantName) {
        if (conditionCode == null) return "Cách ly cây bệnh, cắt bỏ các lá bị tổn thương và điều chỉnh chế độ tưới nước.";
        String lower = conditionCode.toLowerCase();

        if (lower.contains("spider") || lower.contains("mite")) {
            return "Bước 1 (Cơ học): Dùng vòi xịt nước áp lực vừa phải để rửa sạch mặt dưới phiến lá " + plantName + ", lau sạch mạng nhện đỏ.\n" +
                   "Bước 2 (Môi trường): Tăng độ ẩm không khí xung quanh vì nhện đỏ bùng phát mạnh khi thời tiết hanh khô.\n" +
                   "Bước 3 (Xử lý): Phun dung dịch dầu neem hữu cơ (Neem oil) hoặc xà phòng kali sinh học 2 lần/tuần cho đến khi sạch nhện.";
        } else if (lower.contains("bacterial")) {
            return "Bước 1 (Cắt tỉa): Ngừng ngay việc phun sương đọng nước lên mặt lá; dùng kéo đã sát trùng cồn cắt bỏ triệt để các lá thối nhũn.\n" +
                   "Bước 2 (Vệ sinh): Để chậu " + plantName + " nơi khô thoáng gió, không tưới sũng gốc.\n" +
                   "Bước 3 (Điều trị): Quét vôi hoặc keo liền sẹo vào vết cắt; phun thuốc sát khuẩn gốc đồng hoặc Kasugamycin nếu lây lan nhanh.";
        } else if (lower.contains("spot") || lower.contains("mold") || lower.contains("septoria") || lower.contains("cercospora")) {
            return "Bước 1 (Cơ học): Cách ly cây bệnh; dùng kéo khử trùng cắt bỏ các lá bị đốm nấm nặng đem tiêu hủy.\n" +
                   "Bước 2 (Chăm sóc): Để cây nơi thoáng khí, đón ánh sáng tán xạ nhẹ, tuyệt đối không tưới ướt đọng trên lá vào chiều tối.\n" +
                   "Bước 3 (Xử lý nấm): Phun luân phiên chế phẩm sinh học đối kháng (Trichoderma) hoặc thuốc trừ nấm phổ rộng (Mancozeb, Daconil).";
        } else if (lower.contains("blight") || lower.contains("scorch") || lower.contains("rot")) {
            return "Bước 1 (Cách ly): Cách ly " + plantName + " ngay lập tức; cắt sâu phần mô lá bị cháy thối đến phần mô trắng khỏe mạnh.\n" +
                   "Bước 2 (Giá thể): Kiểm tra độ thoát nước của chậu, thay giá thể tơi xốp nếu đất bị bí chặt úng nước.\n" +
                   "Bước 3 (Phục hồi): Giữ gốc se khô 2 ngày, sau đó phun thuốc trị nấm đối kháng sinh học kết hợp vitamin B1 kích rễ.";
        } else if (lower.contains("mildew")) {
            return "Bước 1: Dùng khăn mềm ẩm lau sạch lớp phấn trắng trên bề mặt lá " + plantName + ".\n" +
                   "Bước 2: Di chuyển chậu cây ra nơi có độ thông gió tốt và ánh sáng tán xạ sáng hơn.\n" +
                   "Bước 3: Phun dung dịch baking soda loãng (5g/lít nước) hoặc dầu neem để ức chế bào tử nấm phát triển.";
        } else if (lower.contains("rust")) {
            return "Bước 1: Tỉa bỏ ngay các lá có ổ bào tử rỉ sắt ở mặt dưới phiến lá.\n" +
                   "Bước 2: Giữ khoảng cách giữa các chậu cây thông thoáng, không tưới đọng nước trên lá.\n" +
                   "Bước 3: Phun chế phẩm sinh học đối kháng hoặc dung dịch Booc-đô 1% phòng trị nấm rỉ sắt.";
        } else if (lower.contains("virus") || lower.contains("curl") || lower.contains("mosaic")) {
            return "Bước 1: Cách ly chậu cây để tránh lây nhiễm sang các cây cảnh khác qua côn trùng chích hút.\n" +
                   "Bước 2: Tiêu diệt triệt để bọ trĩ, rầy mềm, rệp sáp bằng dầu neem hoặc cồn loãng.\n" +
                   "Bước 3: Cắt tỉa cành lá dị dạng; bón phân kali và vi lượng để tăng sức đề kháng tự nhiên cho cây.";
        } else {
            return "Bước 1 (Cơ học): Cách ly " + plantName + ", cắt bỏ các lá bị tổn thương.\n" +
                   "Bước 2 (Sinh học): Giảm độ ẩm môi trường, tưới sát gốc cây vào buổi sáng, phun chế phẩm sinh học đối kháng.\n" +
                   "Bước 3 (Hóa học): Dùng thuốc bảo vệ thực vật chuyên dụng theo khuyến cáo kỹ thuật nông nghiệp nếu bệnh lây lan rộng.";
        }
    }

    private SeverityLevel determineSeverity(String conditionCode) {
        if (conditionCode == null) return SeverityLevel.MEDIUM;
        String lower = conditionCode.toLowerCase();
        if (lower.contains("healthy")) return SeverityLevel.LOW;
        if (lower.contains("blight") || lower.contains("rot") || lower.contains("virus")) {
            return SeverityLevel.HIGH;
        }
        return SeverityLevel.MEDIUM;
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
