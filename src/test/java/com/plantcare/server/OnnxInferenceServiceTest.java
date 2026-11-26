package com.plantcare.server;

import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.service.implement.OnnxInferenceService;
import org.junit.jupiter.api.Test;

import java.awt.image.BufferedImage;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;

/** Pure probability tests: no Spring, database, native session or model file. */
class OnnxInferenceServiceTest {
    private static final int APPLE = 0;
    private static final int ORANGE = 15;
    private static final int POTATO = 20;
    private static final int POTATO_LATE = 21;
    private static final int POTATO_HEALTHY = 22;
    private static final int TOMATO = 28;
    private final OnnxInferenceService service = new OnnxInferenceService();

    @Test
    void supportedCodesAndNamesUseUnambiguousWordBoundaries() {
        assertTrue(OnnxInferenceService.isSupportedCropCode(" tomato "));
        assertFalse(OnnxInferenceService.isSupportedCropCode("MONSTERA"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Cây Cà Chua", "Tomato"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Ớt chuông", "Pepper"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Bắp ngọt", "Corn"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Cam sành", "Orange"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Prunus avium", "Cherry"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Anh đào", "Cherry"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Anh đào", "Peach"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Pineapple", "Apple"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Grapefruit", "Grape"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Black pepper", "Pepper"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Cam thảo", "Orange"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Chanh", "Orange"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Bưởi", "Orange"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Cây Kim Tiền", "Tomato"));
        assertFalse(OnnxInferenceService.isHostCropMatch(null, "Tomato"));
        assertNull(OnnxInferenceService.hostFromName("Tomato / Potato"));
    }

    @Test
    void everySupportedCodeResolvesBackToItsCanonicalHost() {
        for (String code : OnnxInferenceService.SUPPORTED_CROP_CODES) {
            assertNotNull(OnnxInferenceService.hostFromName(code), code);
            assertTrue(OnnxInferenceService.isHostCropMatch(code, OnnxInferenceService.hostFromName(code)));
        }
        assertEquals(38, OnnxInferenceService.classCodesInModelOrder().size());
        assertSame(service.findClassByCode("Tomato___healthy"), service.findClassByCode("Tomato__healthy"));
    }

    @Test
    void dominantHostUsesClassMassButDoesNotAloneConfirmDiagnosis() {
        float[] raw = distribution(Map.of(12, .22f, 37, .18f, 28, .16f, 29, .14f));
        assertEquals("Tomato", service.dominantHostFromProbs(raw));
        assertTrue(service.isDistributionUncertain(raw, null));
    }

    @Test
    void selectedHostNeverMasksForeignEvidenceOrRenormalizesSingletonHost() {
        float[] raw = distribution(Map.of(APPLE, .70f, ORANGE, .22f));
        float[] calibrated = service.calibrate(raw, "Orange");
        assertArrayEquals(raw, calibrated);
        assertNotSame(raw, calibrated);
        assertEquals(.22f, calibrated[ORANGE]);
        assertEquals(.70f, calibrated[APPLE]);
        assertTrue(service.isDistributionUncertain(raw, "Orange"));
    }

    @Test
    void insufficientDiseaseEvidenceDoesNotPromoteHealthy() {
        float[] raw = distribution(Map.of(POTATO, .38f, POTATO_HEALTHY, .28f));
        assertArrayEquals(raw, service.applyHealthyMargin(raw, "Potato"));
        assertArrayEquals(raw, service.calibrate(raw, "Potato"));
        assertTrue(service.isDistributionUncertain(raw, "Potato"));
        assertTrue(raw[POTATO] > raw[POTATO_HEALTHY]);
    }

    @Test
    void healthyAndDiseaseNearTieIsUncertainDespiteHighHostMass() {
        float[] raw = distribution(Map.of(POTATO, .51f, POTATO_HEALTHY, .47f));
        assertTrue(service.isDistributionUncertain(raw, "Potato"));
        assertTrue(service.isDistributionUncertain(raw, null));
    }

    @Test
    void diffuseDiseaseProbabilitiesStayUncertainEvenForSelectedHost() {
        float[] raw = distribution(Map.of(POTATO, .35f, POTATO_LATE, .34f, POTATO_HEALTHY, .29f));
        assertTrue(service.isDistributionUncertain(raw, "Potato"));
    }

    @Test
    void mixedSpeciesAreDetectedWithOrWithoutAnyExpectedSpeciesInTheImages() {
        List<float[]> raw = List.of(distribution(Map.of(TOMATO, .82f)), distribution(Map.of(APPLE, .79f)));
        assertTrue(service.hasMixedHostCrops(raw, null));
        assertTrue(service.hasMixedHostCrops(raw, "Potato"));
        assertTrue(service.hasMixedHostCrops(raw, "Orange"));
        assertTrue(service.hasMixedHostCrops(raw, "Tomato"));
    }

    @Test
    void conflictingWeakTopClassesAreNotClaimedToProveMultipleSpecies() {
        float[] a = distribution(Map.of(POTATO, .34f, APPLE, .32f));
        float[] b = distribution(Map.of(TOMATO, .33f, APPLE, .32f));
        assertFalse(service.hasMixedHostCrops(List.of(a, b), "Orange"));
        assertTrue(service.isDistributionUncertain(a, "Orange"));
        assertTrue(service.isDistributionUncertain(b, "Orange"));
    }

    @Test
    void topClassAndContradictoryClassMassAreNotClearHostEvidence() {
        float[] a = distribution(Map.of(POTATO, .46f, 28, .09f, 29, .09f, 30, .09f, 31, .09f, 32, .09f));
        float[] b = distribution(Map.of(POTATO, .46f, 0, .12f, 1, .12f, 2, .12f, 3, .12f));
        assertFalse(service.hasMixedHostCrops(List.of(a, b), null));
        assertTrue(service.isDistributionUncertain(a, "Potato"));
        assertTrue(service.isDistributionUncertain(b, "Potato"));
    }

    @Test
    void realMultiAnglePathRejectsMixedBeforeAveragingAndBeforeHostFiltering() {
        StubInference model = new StubInference(
                distribution(Map.of(TOMATO, .80f, ORANGE, .19f)),
                distribution(Map.of(APPLE, .77f, ORANGE, .22f)));
        BusinessException error = assertThrows(BusinessException.class,
                () -> model.inferMultiAngle(images(2), "Orange"));
        assertEquals(ErrorCode.MIXED_HOST_CROPS, error.getErrorCode());
        assertTrue(error.getMessage().contains("ảnh 1"));
        assertTrue(error.getMessage().contains("ảnh 2"));
    }

    @Test
    void twoMatchingAnglesCannotHideOneForeignAngle() {
        float[] potato = distribution(Map.of(POTATO, .91f));
        StubInference model = new StubInference(potato, potato, distribution(Map.of(APPLE, .84f)));
        assertEquals(ErrorCode.MIXED_HOST_CROPS, assertThrows(BusinessException.class,
                () -> model.inferMultiAngle(images(3), "Potato")).getErrorCode());
    }

    @Test
    void singleClearForeignImageIsRejectedRatherThanAdaptedToSelectedPlant() {
        StubInference model = new StubInference(distribution(Map.of(APPLE, .88f, ORANGE, .10f)));
        assertEquals(ErrorCode.HOST_CROP_MISMATCH, assertThrows(BusinessException.class,
                () -> model.infer(images(1).get(0), "Orange")).getErrorCode());
    }

    @Test
    void ambiguousForeignHostMustNotBeReportedAsCertainMismatch() {
        // Bằng chứng loài chiếm 71%, nhưng hai lớp khoai sát nhau và top-1 chỉ 41%.
        // Không được khẳng định ảnh thuộc cây khác khi toàn bộ phân phối còn mơ hồ.
        float[] raw = distribution(Map.of(POTATO, .41f, POTATO_LATE, .30f, ORANGE, .29f));
        assertTrue(service.isDistributionUncertain(raw, null));
        OnnxInferenceService.InferenceResult result = new StubInference(raw)
                .infer(images(1).get(0), "Orange");
        assertTrue(result.distributionUncertain);
    }

    @Test
    void allAnglesOfSameWrongSpeciesAreMismatchNotAValidSelectedHostDiagnosis() {
        float[] apple = distribution(Map.of(APPLE, .85f));
        StubInference model = new StubInference(apple, apple);
        assertEquals(ErrorCode.HOST_CROP_MISMATCH, assertThrows(BusinessException.class,
                () -> model.inferMultiAngle(images(2), "Potato")).getErrorCode());
    }

    @Test
    void usefulSameHostMultiAngleKeepsRawAverageAndConfidence() {
        float[] front = distribution(Map.of(POTATO, .82f, POTATO_HEALTHY, .12f));
        float[] back = distribution(Map.of(POTATO, .76f, POTATO_HEALTHY, .18f));
        OnnxInferenceService.InferenceResult result = new StubInference(front, back)
                .inferMultiAngle(images(2), "Potato");
        assertEquals("Potato___Early_blight", result.topClass.code);
        assertFalse(result.distributionUncertain);
        assertEquals(79f, result.confidenceScore, .01f);
        assertEquals(.79f, result.probabilities[POTATO], .00001f);
        assertEquals(.15f, result.probabilities[POTATO_HEALTHY], .00001f);
        assertArrayEquals(front, distribution(Map.of(POTATO, .82f, POTATO_HEALTHY, .12f)));
    }

    @Test
    void singletonDiseaseHostRetainsRawConfidenceInsteadOfBecoming100Percent() {
        OnnxInferenceService.InferenceResult result = new StubInference(distribution(Map.of(ORANGE, .74f, APPLE, .15f)))
                .infer(images(1).get(0), "Orange");
        assertFalse(result.distributionUncertain);
        assertEquals(74f, result.confidenceScore, .01f);
        assertEquals(.74f, result.probabilities[ORANGE], .00001f);
    }

    @Test
    void confidentHealthyStillWorksWithoutArtificialBoost() {
        OnnxInferenceService.InferenceResult result = new StubInference(distribution(Map.of(POTATO_HEALTHY, .86f)))
                .infer(images(1).get(0), "Potato");
        assertTrue(result.topClass.isHealthy());
        assertFalse(result.distributionUncertain);
        assertEquals(86f, result.confidenceScore, .01f);
    }

    @Test
    void aWeakAngleRemainsUncertainEvenWhenMergedDistributionLooksConfident() {
        float[] weak = distribution(Map.of(POTATO, .52f, POTATO_HEALTHY, .43f));
        float[] strong = distribution(Map.of(POTATO, .99f));
        OnnxInferenceService.InferenceResult result = new StubInference(weak, strong)
                .inferMultiAngle(images(2), "Potato");
        assertTrue(result.confidenceScore > 70f);
        assertFalse(service.isDistributionUncertain(result.probabilities, "Potato"));
        assertTrue(result.distributionUncertain);
    }

    @Test
    void strongContradictoryConditionsCannotBeResolvedByMajorityVoting() {
        float[] disease = distribution(Map.of(POTATO, .90f));
        float[] healthy = distribution(Map.of(POTATO_HEALTHY, .90f));
        OnnxInferenceService.InferenceResult result = new StubInference(disease, disease, healthy)
                .inferMultiAngle(images(3), "Potato");
        assertTrue(result.confidenceScore > 50f);
        assertTrue(result.distributionUncertain);
    }

    @Test
    void disagreementsThatPassSingleImageGuardrailsStillRemainUncertainAfterAveraging() {
        float[] disease = distribution(Map.of(POTATO, .84f, POTATO_HEALTHY, .14f));
        float[] healthy = distribution(Map.of(POTATO_HEALTHY, .65f, POTATO, .33f));
        assertFalse(service.isDistributionUncertain(disease, "Potato"));
        assertFalse(service.isDistributionUncertain(healthy, "Potato"));
        OnnxInferenceService.InferenceResult result = new StubInference(disease, healthy)
                .inferMultiAngle(images(2), "Potato");
        assertFalse(service.isDistributionUncertain(result.probabilities, "Potato"));
        assertTrue(result.distributionUncertain);
    }

    @Test
    void sameSpeciesEvidenceDoesNotPretendToDetectDifferentIndividuals() {
        // Different BufferedImages/individual plants can produce the same probabilities.
        // No count-of-plants rule can be justified by this classifier output.
        float[] raw = distribution(Map.of(TOMATO, .87f));
        assertFalse(service.hasMixedHostCrops(List.of(raw, raw), "Tomato"));
        assertFalse(new StubInference(raw, raw).inferMultiAngle(images(2), "Tomato").distributionUncertain);
    }

    @Test
    void invalidDistributionsAreUncertainAndNeverReachResultConstruction() {
        float[] nan = distribution(Map.of(POTATO, .80f));
        nan[0] = Float.NaN;
        float[] negative = distribution(Map.of(POTATO, .80f));
        negative[0] = -.1f;
        for (float[] invalid : Arrays.asList(null, new float[0], new float[37], new float[38], nan, negative)) {
            assertTrue(service.isDistributionUncertain(invalid, "Potato"));
            assertEquals(ErrorCode.AI_INFERENCE_FAILED, assertThrows(BusinessException.class,
                    () -> new StubInference(invalid).infer(images(1).get(0), "Potato")).getErrorCode());
        }
    }

    @Test
    void emptyTooManyAndUnsupportedInputsFailBeforeRuntime() {
        StubInference model = new StubInference();
        assertEquals(ErrorCode.IMAGE_EMPTY, assertThrows(BusinessException.class,
                () -> model.inferMultiAngle(List.of())).getErrorCode());
        assertEquals(ErrorCode.IMAGE_EMPTY, assertThrows(BusinessException.class,
                () -> model.infer(null)).getErrorCode());
        assertEquals(ErrorCode.TOO_MANY_DIAGNOSIS_IMAGES, assertThrows(BusinessException.class,
                () -> model.inferMultiAngle(images(4))).getErrorCode());
        assertEquals(ErrorCode.UNSUPPORTED_CROP, assertThrows(BusinessException.class,
                () -> model.inferMultiAngle(images(1), "Monstera")).getErrorCode());
        assertEquals(0, model.calls);
    }

    private static List<BufferedImage> images(int count) {
        return IntStream.range(0, count)
                .mapToObj(i -> new BufferedImage(2, 2, BufferedImage.TYPE_INT_RGB)).toList();
    }

    private static float[] distribution(Map<Integer, Float> entries) {
        float sum = 0;
        for (float probability : entries.values()) sum += probability;
        float[] result = new float[38];
        Arrays.fill(result, (1f - sum) / (38 - entries.size()));
        entries.forEach((index, probability) -> result[index] = probability);
        return result;
    }

    private static final class StubInference extends OnnxInferenceService {
        private final List<float[]> raw;
        private int calls;

        private StubInference(float[]... raw) {
            this.raw = Arrays.asList(raw);
        }

        @Override
        protected float[] computeProbabilities(BufferedImage image) {
            return raw.get(calls++);
        }
    }
}
