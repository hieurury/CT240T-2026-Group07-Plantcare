package com.plantcare.server;

import com.plantcare.server.dto.response.DiagnosisResponse;
import com.plantcare.server.dto.response.PredictionItem;
import com.plantcare.server.entity.*;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.enums.PlantHealthStatus;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.AIDiagnosisMapper;
import com.plantcare.server.repository.*;
import com.plantcare.server.service.implement.AIDiagnosisServiceImpl;
import com.plantcare.server.service.implement.GroqConsultantService;
import com.plantcare.server.service.implement.OnnxInferenceService;
import com.plantcare.server.service.interfaces.ImageValidationService;
import com.plantcare.server.service.interfaces.StorageService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.multipart.MultipartFile;

import java.awt.image.BufferedImage;
import java.util.*;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** All external services/repositories are mocks. Never creates a Spring ApplicationContext. */
class AIDiagnosisServiceImplTest {
    private ImageValidationService imageValidation;
    private StorageService storage;
    private OnnxInferenceService onnx;
    private GroqConsultantService consultant;
    private AIDiagnosisHistoryRepository histories;
    private DiseaseRepository diseases;
    private PlantRepository plants;
    private PlantTypeRepository plantTypes;
    private UserPlantRepository userPlants;
    private UserRepository users;
    private AIDiagnosisServiceImpl service;
    private final MultipartFile front = new MockMultipartFile("imageFiles", "front.jpg", "image/jpeg", new byte[]{1});
    private final MultipartFile back = new MockMultipartFile("imageFiles", "back.jpg", "image/jpeg", new byte[]{2});

    @BeforeEach
    void setUp() {
        imageValidation = mock(ImageValidationService.class);
        storage = mock(StorageService.class);
        onnx = spy(new OnnxInferenceService()); // No init(): only pure methods unless explicitly stubbed.
        consultant = mock(GroqConsultantService.class);
        histories = mock(AIDiagnosisHistoryRepository.class);
        diseases = mock(DiseaseRepository.class);
        plants = mock(PlantRepository.class);
        plantTypes = mock(PlantTypeRepository.class);
        userPlants = mock(UserPlantRepository.class);
        users = mock(UserRepository.class);
        service = serviceWith(onnx);
        when(imageValidation.validateAndRead(any())).thenAnswer(i -> new BufferedImage(2, 2, BufferedImage.TYPE_INT_RGB));
        when(imageValidation.isLeafDetected(any())).thenReturn(true);
        when(storage.uploadImage(any())).thenReturn("https://storage.invalid/accepted.jpg");
        when(histories.save(any())).thenAnswer(i -> {
            AIDiagnosisHistory history = i.getArgument(0);
            history.setId(77);
            return history;
        });
        when(diseases.save(any())).thenAnswer(i -> i.getArgument(0));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void mixedSpeciesRejectionOccursBeforeAnyUploadOrDatabaseWrite() {
        register(plant(4, "ORANGE", "Cây đã chọn"));
        doThrow(new BusinessException(ErrorCode.MIXED_HOST_CROPS)).when(onnx).inferMultiAngle(anyList(), eq("Orange"));
        assertError(ErrorCode.MIXED_HOST_CROPS, () -> service.diagnose(List.of(front, back), 4, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void clearWrongHostCannotBecomeDiseaseOfSelectedGardenPlant() {
        register(plant(4, "ORANGE", "Cam sành"));
        stubInference(result(distribution(Map.of(0, .86f, 15, .10f)), false));
        assertError(ErrorCode.HOST_CROP_MISMATCH, () -> service.diagnose(List.of(front), 4, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void uncertainHealthyIsRejectedWithoutSavingOrMarkingPlantHealthy() {
        register(plant(4, "POTATO", "Bé khoai"));
        stubInference(result(distribution(Map.of(22, .85f)), true));
        assertError(ErrorCode.DIAGNOSIS_UNCERTAIN, () -> service.diagnose(List.of(front), 4, true));
        assertNoDiagnosisSideEffects();
        verifyNoInteractions(users);
    }

    @Test
    void rawAmbiguityIsRejectedEvenIfInferenceFlagWasIncorrectlyFalse() {
        register(plant(4, "POTATO", "Bé khoai"));
        stubInference(result(distribution(Map.of(20, .51f, 22, .47f)), false));
        assertError(ErrorCode.DIAGNOSIS_UNCERTAIN, () -> service.diagnose(List.of(front), 4, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void resultWithoutRawProbabilitiesCannotBypassValidation() {
        OnnxInferenceService.ClassInfo ci = onnx.findClassByCode("Potato___healthy");
        stubInference(new OnnxInferenceService.InferenceResult(ci, 100f, List.of()));
        assertError(ErrorCode.DIAGNOSIS_UNCERTAIN, () -> service.diagnose(List.of(front), null, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void unsupportedPlantIsNotRelabeledFromAPlantVillagePrediction() {
        register(plant(4, "MONSTERA", "Cà chua của tôi"));
        assertError(ErrorCode.UNSUPPORTED_CROP, () -> service.diagnose(List.of(front), 4, false));
        assertNoDiagnosisSideEffects();
        verifyNoInteractions(imageValidation, onnx);
    }

    @Test
    void authoritativeUnsupportedTypeWithoutCodeDoesNotUseMisleadingNickname() {
        Plant plant = plant(4, null, "Cam sành");
        plant.getPlantType().setCommonName("Trầu bà");
        register(plant);
        assertError(ErrorCode.UNSUPPORTED_CROP, () -> service.diagnose(List.of(front), 4, false));
        assertNoDiagnosisSideEffects();
        verifyNoInteractions(onnx);
    }

    @Test
    void unsupportedPlantWithoutTypeIsAlsoRejected() {
        register(Plant.builder().id(4).plantName("Kim tiền").build());
        assertError(ErrorCode.UNSUPPORTED_CROP, () -> service.diagnose(List.of(front), 4, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void missingPlantIsNotSilentlyChangedIntoFreeDiagnosis() {
        assertError(ErrorCode.PLANT_NOT_FOUND, () -> service.diagnose(List.of(front), 999, false));
        verifyNoInteractions(onnx, imageValidation);
        assertNoDiagnosisSideEffects();
    }

    @Test
    void plantTypeCropCodeWinsOverNicknameAndCommonName() {
        Plant chosen = plant(4, " potato ", "Cam sành");
        chosen.getPlantType().setCommonName("Cây cà chua");
        register(chosen);
        stubInference(result(distribution(Map.of(20, .83f)), false));
        seedDisease("Potato___Early_blight", SeverityLevel.HIGH);
        DiagnosisResponse response = service.diagnose(List.of(front), 4, false);
        verify(onnx).inferMultiAngle(anyList(), eq("Potato"));
        assertEquals(4, response.getPlantId());
        assertEquals("Cam sành", response.getPlantName());
        assertEquals("Potato___Early_blight", response.getDiseaseCode());
    }

    @Test
    void legacyCommonNameResolvesCherryNotPeach() {
        Plant chosen = plant(4, null, "Bé xanh");
        chosen.getPlantType().setCommonName("Cây anh đào");
        register(chosen);
        stubInference(result(distribution(Map.of(5, .84f)), false));
        seedDisease("Cherry___Powdery_mildew", SeverityLevel.MEDIUM);
        service.diagnose(List.of(front), 4, false);
        verify(onnx).inferMultiAngle(anyList(), eq("Cherry"));
    }

    @Test
    void legacyScientificNameCanResolveHostWithoutUsingNickname() {
        Plant chosen = plant(4, null, "Bé xanh");
        chosen.getPlantType().setCommonName("Không rõ tên");
        chosen.getPlantType().setScienificName("Solanum tuberosum");
        register(chosen);
        stubInference(result(distribution(Map.of(20, .84f)), false));
        seedDisease("Potato___Early_blight", SeverityLevel.HIGH);
        service.diagnose(List.of(front), 4, false);
        verify(onnx).inferMultiAngle(anyList(), eq("Potato"));
    }

    @Test
    void usefulSameHostMultiAngleIsValidatedBeforeUploadAndSavedWithSelectedId() {
        Plant chosen = plant(4, "POTATO", "Khoai đã chọn");
        register(chosen);
        stubInference(result(distribution(Map.of(20, .79f, 22, .15f)), false));
        seedDisease("Potato___Early_blight", SeverityLevel.HIGH);
        DiagnosisResponse response = service.diagnose(List.of(front, back), 4, false);
        InOrder order = inOrder(imageValidation, onnx, storage, histories);
        order.verify(imageValidation).validateAndRead(front);
        order.verify(imageValidation).isLeafDetected(any());
        order.verify(imageValidation).isTooBlurry(any());
        order.verify(imageValidation).validateAndRead(back);
        order.verify(imageValidation).isLeafDetected(any());
        order.verify(imageValidation).isTooBlurry(any());
        order.verify(onnx).inferMultiAngle(argThat(images -> images.size() == 2), eq("Potato"));
        order.verify(onnx).isDistributionUncertain(any(), isNull());
        order.verify(storage).uploadImage(front);
        order.verify(histories).save(any());
        verify(storage, never()).uploadImage(back); // Existing API stores the representative image only.
        ArgumentCaptor<AIDiagnosisHistory> saved = ArgumentCaptor.forClass(AIDiagnosisHistory.class);
        verify(histories).save(saved.capture());
        assertSame(chosen, saved.getValue().getPlant());
        assertNull(saved.getValue().getUser());
        assertEquals(DiagnosisStatus.COMPLETED, saved.getValue().getDiagnosisStatus());
        assertEquals(79f, response.getConfidenceScore(), .01f);
        assertEquals(4, response.getPlantId());
        assertTrue(response.getIsSupportedCrop());
        assertEquals(2, response.getTopPredictions().size());
        assertTrue(response.getTopPredictions().stream().allMatch(p -> p.getDiseaseCode().startsWith("Potato")));
        verifyNoInteractions(consultant, userPlants);
    }

    @Test
    void singletonHostPredictionsKeepOriginalNamesAndRawConfidence() {
        register(plant(4, "ORANGE", "Bé cam"));
        stubInference(result(distribution(Map.of(15, .74f, 0, .18f, 28, .07f)), false));
        seedDisease("Orange___Haunglongbing", SeverityLevel.HIGH);
        DiagnosisResponse response = service.diagnose(List.of(front), 4, false);
        assertEquals(74f, response.getConfidenceScore(), .01f);
        assertEquals(1, response.getTopPredictions().size());
        PredictionItem prediction = response.getTopPredictions().get(0);
        assertEquals("Orange___Haunglongbing", prediction.getDiseaseCode());
        assertEquals(74f, prediction.getConfidenceScore(), .01f);
        assertEquals(onnx.findClassByCode(prediction.getDiseaseCode()).vietnameseName, prediction.getCommonName());
    }

    @Test
    void noSelectedPlantKeepsOriginalModelPredictionsWithoutAdaptedDiseases() {
        OnnxInferenceService.InferenceResult inference = result(distribution(Map.of(20, .81f)), false);
        stubInference(inference);
        seedDisease("Potato___Early_blight", SeverityLevel.HIGH);
        DiagnosisResponse response = service.diagnose(List.of(front), null, false);
        assertSame(inference.topPredictions, response.getTopPredictions());
        assertNull(response.getPlantId());
        assertEquals("Potato___Early_blight", response.getDiseaseCode());
    }

    @Test
    void weakLeafAndBlurWarningsAreNotDroppedForAcceptedPredictions() {
        when(imageValidation.isLeafDetected(any())).thenReturn(false);
        when(imageValidation.isTooBlurry(any())).thenReturn(true);
        stubInference(result(distribution(Map.of(20, .84f)), false));
        seedDisease("Potato___Early_blight", SeverityLevel.HIGH);
        DiagnosisResponse response = service.diagnose(List.of(front), null, false);
        assertFalse(response.getLeafDetected());
        assertNotNull(response.getWarningMessage());
        assertTrue(response.getWarningMessage().contains("mờ"));
    }

    @Test
    void lowSeverityDiseaseMustNotMarkGardenPlantHealthyDuringDiagnosis() {
        Plant plant = plant(4, "POTATO", "Bé khoai");
        register(plant);
        User user = authenticate();
        UserPlant userPlant = UserPlant.builder().userId(user.getId()).plantId(4).build();
        when(userPlants.findById(new UserPlantId(user.getId(), 4))).thenReturn(Optional.of(userPlant));
        stubInference(result(distribution(Map.of(20, .85f)), false));
        seedDisease("Potato___Early_blight", SeverityLevel.LOW);
        service.diagnose(List.of(front), 4, true);
        assertEquals(PlantHealthStatus.DISEASED, userPlant.getHealthStatus());
        verify(userPlants).save(userPlant);
    }

    @Test
    void confidentHealthyMayUpdateProfileOnlyWithRealHealthyClass() {
        register(plant(4, "POTATO", "Bé khoai"));
        User user = authenticate();
        UserPlant userPlant = UserPlant.builder().userId(user.getId()).plantId(4).build();
        when(userPlants.findById(new UserPlantId(user.getId(), 4))).thenReturn(Optional.of(userPlant));
        stubInference(result(distribution(Map.of(22, .86f)), false));
        seedDisease("Potato___healthy", SeverityLevel.LOW);
        DiagnosisResponse response = service.diagnose(List.of(front), 4, true);
        assertEquals(PlantHealthStatus.HEALTHY, userPlant.getHealthStatus());
        assertTrue(response.getTreatmentProtocol().contains("khỏe mạnh"));
    }

    @Test
    void saveToProfileRequiresAuthenticatedUserBeforeUpload() {
        stubInference(result(distribution(Map.of(20, .85f)), false));
        assertError(ErrorCode.USER_NOT_FOUND, () -> service.diagnose(List.of(front), null, true));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void validationFailureInLaterImageDoesNotUploadEarlierImage() {
        when(imageValidation.validateAndRead(back)).thenThrow(new BusinessException(ErrorCode.IMAGE_INVALID_FORMAT));
        assertError(ErrorCode.IMAGE_INVALID_FORMAT, () -> service.diagnose(List.of(front, back), null, false));
        verifyNoInteractions(onnx);
        assertNoDiagnosisSideEffects();
    }

    @Test
    void inferenceFailureDoesNotUploadOrPersist() {
        doThrow(new IllegalStateException("runtime failure")).when(onnx).inferMultiAngle(anyList(), isNull());
        assertError(ErrorCode.AI_INFERENCE_FAILED, () -> service.diagnose(List.of(front), null, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void nullInferenceDoesNotUploadOrPersist() {
        stubInference(null);
        assertError(ErrorCode.AI_INFERENCE_FAILED, () -> service.diagnose(List.of(front), null, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void emptyAndTooManyImagesFailBeforeAnyValidationOrInference() {
        assertError(ErrorCode.IMAGE_EMPTY, () -> service.diagnose(List.<MultipartFile>of(), null, false));
        assertError(ErrorCode.TOO_MANY_DIAGNOSIS_IMAGES,
                () -> service.diagnose(List.of(front, back, front, back), null, false));
        verifyNoInteractions(imageValidation, onnx);
        assertNoDiagnosisSideEffects();
    }

    @Test
    void saveAndLinkCannotAssociateExistingDiseaseWithAnotherSpecies() {
        authenticate();
        AIDiagnosisHistory history = history("Potato___Early_blight", 85f);
        when(histories.findById(77)).thenReturn(Optional.of(history));
        register(plant(4, "ORANGE", "Bé cam"));
        assertError(ErrorCode.HOST_CROP_MISMATCH, () -> service.saveHistoryToProfile(77, 4));
        assertError(ErrorCode.HOST_CROP_MISMATCH, () -> service.linkPlantToHistory(77, 4));
        assertNull(history.getUser());
        assertNull(history.getPlant());
        verify(histories, never()).save(any());
        verifyNoInteractions(userPlants, storage, consultant);
    }

    @Test
    void saveCannotAssociateHistoryWithUnsupportedHost() {
        authenticate();
        AIDiagnosisHistory history = history("Potato___Early_blight", 85f);
        when(histories.findById(77)).thenReturn(Optional.of(history));
        register(plant(4, "MONSTERA", "Trầu bà"));
        assertError(ErrorCode.UNSUPPORTED_CROP, () -> service.saveHistoryToProfile(77, 4));
        assertNull(history.getUser());
        verify(histories, never()).save(any());
        verifyNoInteractions(userPlants);
    }

    @Test
    void saveCannotSilentlyIgnoreMissingPlantId() {
        authenticate();
        when(histories.findById(77)).thenReturn(Optional.of(history("Potato___Early_blight", 85f)));
        assertError(ErrorCode.PLANT_NOT_FOUND, () -> service.saveHistoryToProfile(77, 404));
        verify(histories, never()).save(any());
    }

    @Test
    void uncertainOrLegacyAdaptedHistoryCannotUpdateProfileOrRequestConsultation() {
        authenticate();
        for (AIDiagnosisHistory history : List.of(history("Potato___healthy", 40f),
                history("ADAPTED_Early_blight_KIM_TIEN", 95f), history("HEALTHY_PLANT_KIM_TIEN", 95f))) {
            when(histories.findById(77)).thenReturn(Optional.of(history));
            assertError(ErrorCode.DIAGNOSIS_UNCERTAIN, () -> service.saveHistoryToProfile(77, null));
            assertError(ErrorCode.DIAGNOSIS_UNCERTAIN, () -> service.consultGemini(77));
            assertNull(history.getUser());
        }
        verify(histories, never()).save(any());
        verifyNoInteractions(consultant, userPlants);
    }

    @Test
    void saveSameHostRetainsDiseaseAndDoesNotTreatLowSeverityAsHealthy() {
        User user = authenticate();
        Plant plant = plant(4, "POTATO", "Bé khoai");
        register(plant);
        AIDiagnosisHistory history = history("Potato___Early_blight", 85f);
        history.getDisease().setSeverityLevel(SeverityLevel.LOW);
        when(histories.findById(77)).thenReturn(Optional.of(history));
        UserPlant userPlant = UserPlant.builder().userId(user.getId()).plantId(4).build();
        when(userPlants.findById(new UserPlantId(user.getId(), 4))).thenReturn(Optional.of(userPlant));
        DiagnosisResponse response = service.saveHistoryToProfile(77, 4);
        assertSame(plant, history.getPlant());
        assertSame(user, history.getUser());
        assertEquals("Potato___Early_blight", response.getDiseaseCode());
        assertEquals(PlantHealthStatus.DISEASED, userPlant.getHealthStatus());
    }

    @Test
    void saveCannotTakeOverAnotherUsersHistory() {
        authenticate();
        AIDiagnosisHistory history = history("Potato___healthy", 85f);
        history.setUser(User.builder().id(999).build());
        when(histories.findById(77)).thenReturn(Optional.of(history));
        assertError(ErrorCode.AI_DIAGNOSIS_NOT_FOUND, () -> service.saveHistoryToProfile(77, null));
        assertEquals(999, history.getUser().getId());
        verify(histories, never()).save(any());
    }

    @Test
    void fullProbabilityPipelineRejectsMixedForeignSpeciesBeforeUpload() {
        register(plant(4, "ORANGE", "Cam sành"));
        service = serviceWith(new ProbabilityInference(distribution(Map.of(28, .82f, 15, .17f)),
                distribution(Map.of(0, .77f, 15, .22f))));
        assertError(ErrorCode.MIXED_HOST_CROPS, () -> service.diagnose(List.of(front, back), 4, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void fullProbabilityPipelineRejectsConfidentWrongHostRatherThanAdaptingIt() {
        register(plant(4, "ORANGE", "Cam sành"));
        service = serviceWith(new ProbabilityInference(distribution(Map.of(0, .77f, 15, .22f))));
        assertError(ErrorCode.HOST_CROP_MISMATCH, () -> service.diagnose(List.of(front), 4, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void fullProbabilityPipelineReportsUncertainInsteadOfClaimingWrongHost() {
        register(plant(4, "ORANGE", "Cam sành"));
        service = serviceWith(new ProbabilityInference(distribution(Map.of(20, .30f))));
        assertError(ErrorCode.DIAGNOSIS_UNCERTAIN, () -> service.diagnose(List.of(front), 4, true));
        assertNoDiagnosisSideEffects();
        verifyNoInteractions(users);
    }

    @Test
    void ambiguousForeignHostIsUncertainWithoutSaving() {
        register(plant(4, "ORANGE", "Cam sành"));
        service = serviceWith(new ProbabilityInference(distribution(Map.of(20, .41f, 21, .30f, 15, .29f))));
        assertError(ErrorCode.DIAGNOSIS_UNCERTAIN, () -> service.diagnose(List.of(front), 4, true));
        assertNoDiagnosisSideEffects();
        verifyNoInteractions(users);
    }

    @Test
    void fullProbabilityPipelineCannotHideOneUncertainAngleWithStrongMean() {
        register(plant(4, "POTATO", "Bé khoai"));
        service = serviceWith(new ProbabilityInference(distribution(Map.of(20, .52f, 22, .43f)),
                distribution(Map.of(20, .99f))));
        assertError(ErrorCode.DIAGNOSIS_UNCERTAIN, () -> service.diagnose(List.of(front, back), 4, false));
        assertNoDiagnosisSideEffects();
    }

    @Test
    void fullProbabilityPipelineMergesUsefulAnglesAndPreservesRawConfidenceInHistory() {
        register(plant(4, "POTATO", "Bé khoai"));
        seedDisease("Potato___Early_blight", SeverityLevel.HIGH);
        service = serviceWith(new ProbabilityInference(distribution(Map.of(20, .82f, 22, .12f)),
                distribution(Map.of(20, .76f, 22, .18f))));
        DiagnosisResponse response = service.diagnose(List.of(front, back), 4, false);
        assertEquals(79f, response.getConfidenceScore(), .01f);
        ArgumentCaptor<AIDiagnosisHistory> saved = ArgumentCaptor.forClass(AIDiagnosisHistory.class);
        verify(histories).save(saved.capture());
        assertEquals(79f, saved.getValue().getConfidenceScore(), .01f);
        assertEquals("Potato___Early_blight", saved.getValue().getDisease().getDiseaseCode());
        verify(storage).uploadImage(front);
        verifyNoInteractions(consultant);
    }

    private AIDiagnosisServiceImpl serviceWith(OnnxInferenceService inference) {
        return new AIDiagnosisServiceImpl(imageValidation, storage, inference, consultant, histories,
                diseases, plants, plantTypes, userPlants, users, new AIDiagnosisMapper());
    }

    private static final class ProbabilityInference extends OnnxInferenceService {
        private final List<float[]> raw;
        private int index;

        private ProbabilityInference(float[]... raw) {
            this.raw = Arrays.asList(raw);
        }

        @Override
        protected float[] computeProbabilities(BufferedImage image) {
            return raw.get(index++);
        }
    }

    private void assertNoDiagnosisSideEffects() {
        verifyNoInteractions(storage, diseases, histories, userPlants, consultant);
    }

    private void assertError(ErrorCode code, Runnable call) {
        assertEquals(code, assertThrows(BusinessException.class, call::run).getErrorCode());
    }

    private void register(Plant plant) {
        when(plants.findById(plant.getId())).thenReturn(Optional.of(plant));
    }

    private Plant plant(int id, String cropCode, String nickname) {
        return Plant.builder().id(id).plantName(nickname).plantType(PlantType.builder()
                .cropCode(cropCode).commonName("Tên loại cây").build()).build();
    }

    private void stubInference(OnnxInferenceService.InferenceResult result) {
        doReturn(result).when(onnx).inferMultiAngle(anyList(), nullable(String.class));
    }

    private Disease seedDisease(String code, SeverityLevel severity) {
        Disease disease = Disease.builder().id(12).diseaseCode(code).severityLevel(severity)
                .commonName(onnx.findClassByCode(code).vietnameseName).build();
        when(diseases.findByDiseaseCode(code)).thenReturn(Optional.of(disease));
        return disease;
    }

    private User authenticate() {
        User user = User.builder().id(8).email("unit@plantcare.invalid").build();
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(user.getEmail(), "unused", List.of()));
        when(users.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        return user;
    }

    private AIDiagnosisHistory history(String code, float confidence) {
        return AIDiagnosisHistory.builder().id(77).diagnosisStatus(DiagnosisStatus.COMPLETED)
                .confidenceScore(confidence).disease(Disease.builder().diseaseCode(code).build()).build();
    }

    private OnnxInferenceService.InferenceResult result(float[] raw, boolean uncertain) {
        List<Integer> indices = IntStream.range(0, raw.length).boxed()
                .sorted((a, b) -> Float.compare(raw[b], raw[a])).toList();
        OnnxInferenceService.ClassInfo[] classes = onnx.getAllClasses();
        List<PredictionItem> predictions = indices.stream().limit(3).map(i -> PredictionItem.builder()
                .diseaseCode(classes[i].code).commonName(classes[i].vietnameseName)
                .confidenceScore(raw[i] * 100f).build()).toList();
        int top = indices.get(0);
        return new OnnxInferenceService.InferenceResult(classes[top], raw[top] * 100f, predictions, raw, uncertain);
    }

    private static float[] distribution(Map<Integer, Float> entries) {
        float sum = 0;
        for (float p : entries.values()) sum += p;
        float[] result = new float[38];
        Arrays.fill(result, (1f - sum) / (38 - entries.size()));
        entries.forEach((i, p) -> result[i] = p);
        return result;
    }
}
