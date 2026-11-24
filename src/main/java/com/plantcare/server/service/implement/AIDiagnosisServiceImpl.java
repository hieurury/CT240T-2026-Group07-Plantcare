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
import java.text.Normalizer;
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

        List<BufferedImage> bufferedImages = new ArrayList<>();
        boolean leafDetected = true;
        for (MultipartFile file : files) {
            BufferedImage bufferedImage = imageValidationService.validateAndRead(file);
            bufferedImages.add(bufferedImage);
            if (!imageValidationService.isLeafDetected(bufferedImage)) {
                leafDetected = false;
            }
        }

        String imageUrl = storageService.uploadImage(files.get(0));

        final Plant plant = (plantId != null)
                ? plantRepository.findById(plantId).orElse(null)
                : null;

        OnnxInferenceService.InferenceResult inference;
        try {
            inference = onnxInferenceService.inferMultiAngle(bufferedImages, expectedHostEnglish(plant));
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Loi hop nhat da goc ONNX: {}", e.getMessage(), e);
            throw new BusinessException(ErrorCode.AI_INFERENCE_FAILED,
                    e.getMessage() != null ? e.getMessage() : "Không phân tích được bộ ảnh đa góc");
        }

        // 5. Tra cuu hoac khoi tao thong tin benh tu CSDL (Thich ung thong minh theo cay trong vuon)
        Disease disease = resolveDisease(inference.topClass, plant);

        // 6. Lay thong tin User hien tai (chi luu vao lich su ca nhan neu duoc chi dinh saveToProfile = true)
        User currentUser = Boolean.TRUE.equals(saveToProfile) ? getCurrentUserOptional().orElse(null) : null;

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
                    boolean isHealthy = disease.getDiseaseCode().toLowerCase().contains("healthy")
                            || disease.getCommonName().toLowerCase().contains("khỏe mạnh")
                            || disease.getSeverityLevel() == SeverityLevel.LOW;
                    userPlant.setHealthStatus(isHealthy ? PlantHealthStatus.HEALTHY : PlantHealthStatus.DISEASED);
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
                plant, plantSupported, isCropMatch, inference.confidenceScore);

        // 9. Thich ung danh sach du doan hang dau (top predictions) theo ngu canh cay
        List<PredictionItem> adaptedPredictions = adaptPredictions(inference.topPredictions, plant);

        // 11. Dong goi ket qua tra ve
        DiagnosisResponse response = aiDiagnosisMapper.toResponse(savedHistory);
        response.setTopPredictions(adaptedPredictions);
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
        history.setUser(currentUser);

        if (plantId != null && plantId > 0) {
            Plant plant = plantRepository.findById(plantId).orElse(null);
            if (plant != null) {
                history.setPlant(plant);
                try {
                    UserPlantId userPlantId = new UserPlantId(currentUser.getId(), plant.getId());
                    userPlantRepository.findById(userPlantId).ifPresent(userPlant -> {
                        boolean isHealthy = history.getDisease() != null &&
                                (history.getDisease().getDiseaseCode().toLowerCase().contains("healthy")
                                        || history.getDisease().getCommonName().toLowerCase().contains("khỏe mạnh")
                                        || history.getDisease().getSeverityLevel() == SeverityLevel.LOW);
                        userPlant.setHealthStatus(isHealthy ? PlantHealthStatus.HEALTHY : PlantHealthStatus.DISEASED);
                        userPlantRepository.save(userPlant);
                        log.info("Da cap nhat healthStatus cua UserPlant (userId={}, plantId={}) thanh {} khi luu ca chan doan #{}",
                                currentUser.getId(), plant.getId(), userPlant.getHealthStatus(), history.getId());
                    });
                } catch (Exception e) {
                    log.warn("Khong the cap nhat healthStatus cho UserPlant: {}", e.getMessage());
                }
            }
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
        if (plant == null) {
            return null;
        }
        try {
            PlantType pt = plant.getPlantType();
            if (pt != null && pt.getCropCode() != null && !pt.getCropCode().isBlank()) {
                String code = pt.getCropCode().trim();
                if (OnnxInferenceService.isSupportedCropCode(code)) {
                    for (OnnxInferenceService.ClassInfo ci : onnxInferenceService.getAllClasses()) {
                        if (ci.hostCropEnglish != null && ci.hostCropEnglish.equalsIgnoreCase(code)) {
                            return ci.hostCropEnglish;
                        }
                    }
                    return code.substring(0, 1).toUpperCase() + code.substring(1).toLowerCase();
                }
            }
            if (pt != null) {
                String fromType = hostFromName(pt.getCommonName());
                if (fromType != null) {
                    return fromType;
                }
            }
        } catch (Exception e) {
            log.warn("Không đọc được plantType để đối chiếu loài: {}", e.getMessage());
        }
        return hostFromName(plant.getPlantName());
    }

    private String hostFromName(String name) {
        if (name == null || name.isBlank()) {
            return null;
        }
        for (OnnxInferenceService.ClassInfo ci : onnxInferenceService.getAllClasses()) {
            if (OnnxInferenceService.isHostCropMatch(name, ci.hostCropEnglish)) {
                return ci.hostCropEnglish;
            }
        }
        return null;
    }

    private boolean isPlantMatchingCrop(Plant plant, String hostCropEnglish) {
        if (plant == null || hostCropEnglish == null) {
            return false;
        }
        // 1. Uu tien so khop truc tiep bang crop_code cua loai cay (PlantType)
        try {
            PlantType pt = plant.getPlantType();
            if (pt != null) {
                if (pt.getCropCode() != null && pt.getCropCode().equalsIgnoreCase(hostCropEnglish)) {
                    return true;
                }
                if (OnnxInferenceService.isHostCropMatch(pt.getCropCode(), hostCropEnglish)) {
                    return true;
                }
                if (OnnxInferenceService.isHostCropMatch(pt.getCommonName(), hostCropEnglish)) {
                    return true;
                }
                if (OnnxInferenceService.isHostCropMatch(pt.getScienificName(), hostCropEnglish)) {
                    return true;
                }
            }
        } catch (Exception e) {
            log.warn("Không thể kiểm tra plantType của plant {}: {}", plant.getId(), e.getMessage());
        }

        // 2. Fallback so khop theo ten dat cua cay trong vuon
        return OnnxInferenceService.isHostCropMatch(plant.getPlantName(), hostCropEnglish);
    }

    /** Cây vườn có thuộc 14 loài PlantVillage hay không — không phụ thuộc bệnh mô hình vừa đoán. */
    private boolean isPlantInSupportedCrops(Plant plant) {
        if (plant == null) {
            return false;
        }
        try {
            PlantType pt = plant.getPlantType();
            if (pt != null && OnnxInferenceService.isSupportedCropCode(pt.getCropCode())) {
                return true;
            }
            if (pt != null && hostFromName(pt.getCommonName()) != null) {
                return true;
            }
        } catch (Exception e) {
            log.warn("Không kiểm tra được plantType khi xác định 14 loài: {}", e.getMessage());
        }
        return hostFromName(plant.getPlantName()) != null;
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

    private static boolean isHealthyDisease(Disease disease) {
        return disease != null && disease.getDiseaseCode() != null
                && disease.getDiseaseCode().toLowerCase().contains("healthy");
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
        boolean isCropMatch = isPlantMatchingCrop(plant, classInfo.hostCropEnglish);
        PlantType resolvedPlantType = resolvePlantType(plant, classInfo.hostCropEnglish);

        // Ưu tiên đúng 38 lớp PlantVillage đã seed (kể cả alias Tomato__healthy).
        if (plant == null || isCropMatch) {
            Disease seeded = findPlantVillageDisease(classInfo.code);
            if (seeded != null) {
                return seeded;
            }
        }

        // Truong hop 1: Cay trung khop voi 14 loai cay nong nghiep trong bo du lieu goc (qua ten cay hoac qua loai cay plant_type)
        if (isCropMatch) {
            String defaultProtocol = classInfo.isHealthy()
                    ? DiagnosisCareSupport.healthyProtocol(resolvedPlantType, classInfo.hostCropVietnamese)
                    : generateAdaptedProtocol(classInfo.conditionCode, classInfo.hostCropVietnamese);
            String symptoms = "Triệu chứng đặc trưng phát hiện bởi mô hình nhận diện thị giác máy tính: " + classInfo.vietnameseName;
            SeverityLevel severity = classInfo.isHealthy() ? SeverityLevel.LOW : determineSeverity(classInfo.conditionCode);
            String pathogen = pathogenTypeOf(classInfo);

            return getOrCreateDisease(classInfo.code, classInfo.vietnameseName, scientificNameOf(classInfo),
                    defaultProtocol, symptoms, pathogen, severity);
        }

        // Truong hop 2: Cay duoc chon tu vuon nhung KHONG thuoc 14 loai cay cua bo du lieu (vi du: "Cây trầu bà đế vương kim cương", "Monstera", "Kim tiền"...)
        // Thich ung trieu chung thi giac may tinh vao loai cay vuon cua nguoi dung
        if (plant != null) {
            String plantName = plant.getPlantName().trim();
            String slug = sanitizeSlug(plantName);

            if (classInfo.isHealthy()) {
                String code = "HEALTHY_PLANT_" + slug;
                String commonName = plantName + " khỏe mạnh";
                String scientificName = null; // cây khỏe mạnh không có mầm bệnh: để trống
                String symptoms = "Mô lá phát triển tốt, màu sắc phiến lá tươi sáng, bề mặt đồng đều, không ghi nhận vết đốm hoại tử, cháy viền hay dấu hiệu nấm khuẩn.";
                String protocol = DiagnosisCareSupport.healthyProtocol(plant.getPlantType(), plantName);
                return getOrCreateDisease(code, commonName, scientificName, protocol, symptoms, PathogenType.NONE.name(), SeverityLevel.LOW);
            } else {
                String code = "ADAPTED_" + classInfo.conditionCode + "_" + slug;
                String commonName = classInfo.conditionVietnamese + " trên " + plantName;
                String scientificName = scientificNameOf(classInfo);
                String symptoms = "Phát hiện triệu chứng " + classInfo.conditionVietnamese + " trên phiến lá của " + plantName + " qua nhận diện thị giác máy tính.";
                String protocol = generateAdaptedProtocol(classInfo.conditionCode, plantName);
                SeverityLevel severity = determineSeverity(classInfo.conditionCode);
                return getOrCreateDisease(code, commonName, scientificName, protocol, symptoms, pathogenTypeOf(classInfo), severity);
            }
        }

        // Truong hop 3: Chan doan tu do (khong chon cay lien ket trong vuon)
        // Tra ve thong tin chuan 38 trang thai / benh ly cua mo hinh ONNX tu CSDL
        String defaultProtocol = classInfo.isHealthy()
                ? DiagnosisCareSupport.healthyProtocol(resolvedPlantType, classInfo.hostCropVietnamese)
                : generateAdaptedProtocol(classInfo.conditionCode, classInfo.hostCropVietnamese);
        String symptoms = "Triệu chứng đặc trưng phát hiện bởi mô hình nhận diện thị giác máy tính: " + classInfo.vietnameseName;
        SeverityLevel severity = classInfo.isHealthy() ? SeverityLevel.LOW : determineSeverity(classInfo.conditionCode);
        String pathogen = pathogenTypeOf(classInfo);

        return getOrCreateDisease(classInfo.code, classInfo.vietnameseName, scientificNameOf(classInfo),
                defaultProtocol, symptoms, pathogen, severity);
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
        if (originalPredictions == null || originalPredictions.isEmpty()) {
            return originalPredictions;
        }

        // Neu khong chon cay cu the tu vuon (chan doan tu do), giu nguyen 38 nhan chuan cua mo hinh
        if (plant == null) {
            return originalPredictions;
        }

        boolean isPlantVillageCrop = false;
        for (PredictionItem item : originalPredictions) {
            OnnxInferenceService.ClassInfo ci = onnxInferenceService.findClassByCode(item.getDiseaseCode());
            if (ci != null && isPlantMatchingCrop(plant, ci.hostCropEnglish)) {
                isPlantVillageCrop = true;
                break;
            }
        }

        // Neu cay la mot trong cac loai cay nong nghiep trong tap huan luyen goc (vi du: Ca chua), giu nguyen
        if (isPlantVillageCrop) {
            return originalPredictions;
        }

        // Nguoc lai, chuyen hoa thanh ten benh hoc pho bien hoac ten cay duoc chon de tranh gay nham lan
        List<PredictionItem> adapted = new ArrayList<>();
        for (PredictionItem item : originalPredictions) {
            OnnxInferenceService.ClassInfo ci = onnxInferenceService.findClassByCode(item.getDiseaseCode());
            String adaptedName;
            if (ci != null) {
                if (ci.isHealthy()) {
                    adaptedName = plant.getPlantName() + " khỏe mạnh";
                } else {
                    adaptedName = ci.conditionVietnamese;
                }
            } else {
                adaptedName = item.getCommonName();
            }

            adapted.add(PredictionItem.builder()
                    .diseaseCode(item.getDiseaseCode())
                    .commonName(adaptedName)
                    .confidenceScore(item.getConfidenceScore())
                    .build());
        }
        return adapted;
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

    private String sanitizeSlug(String text) {
        if (text == null || text.isBlank()) return "UNKNOWN";
        String replaced = text.replace('đ', 'd').replace('Đ', 'D');
        String normalized = Normalizer.normalize(replaced, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replaceAll("[^a-zA-Z0-9_]", "_")
                .toUpperCase();
        String result = normalized.replaceAll("_+", "_").trim();
        return result.length() > 30 ? result.substring(0, 30) : result;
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
