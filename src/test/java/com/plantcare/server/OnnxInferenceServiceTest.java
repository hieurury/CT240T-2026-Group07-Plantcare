package com.plantcare.server;

import com.plantcare.server.service.implement.OnnxInferenceService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.awt.*;
import java.awt.image.BufferedImage;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class OnnxInferenceServiceTest {

    @Autowired
    private OnnxInferenceService onnxInferenceService;

    @Test
    void testInferenceWithSampleImage() {
        // Tao anh test 224x224 voi mau xanh la cay
        BufferedImage sampleImage = new BufferedImage(224, 224, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = sampleImage.createGraphics();
        g.setColor(new Color(34, 139, 34)); // Mau xanh la cay Forest Green
        g.fillRect(0, 0, 224, 224);
        g.setColor(new Color(139, 69, 19)); // Mau nau dom benh
        g.fillOval(50, 50, 40, 40);
        g.dispose();

        OnnxInferenceService.InferenceResult result = onnxInferenceService.infer(sampleImage);
        assertNotNull(result);
        assertNotNull(result.topClass);
        assertTrue(result.confidenceScore > 0);
        assertFalse(result.topPredictions.isEmpty());
    }

    @Test
    void testCropCodeMatching() {
        assertTrue(OnnxInferenceService.isHostCropMatch("TOMATO", "Tomato"));
        assertTrue(OnnxInferenceService.isHostCropMatch("PEPPER", "Pepper"));
        assertTrue(OnnxInferenceService.isHostCropMatch("CORN", "Corn"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Cây Cà Chua", "Tomato"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Cây ớt c", "Pepper"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Ớt chuông", "Pepper"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Bắp ngọt", "Corn"));

        assertFalse(OnnxInferenceService.isHostCropMatch("TOMATO", "Pepper"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Cây Kim Tiền", "Tomato"));
        assertFalse(OnnxInferenceService.isHostCropMatch(null, "Tomato"));
        assertFalse(OnnxInferenceService.isHostCropMatch("Tomato", null));

        assertTrue(OnnxInferenceService.isSupportedCropCode("TOMATO"));
        assertTrue(OnnxInferenceService.isSupportedCropCode("corn"));
        assertFalse(OnnxInferenceService.isSupportedCropCode("MONSTERA"));
    }

    @Test
    void testDominantHostFromProbs_UsesCropMassNotTop1() {
        float[] probs = new float[38];
        probs[12] = 0.22f; // Grape Esca (top-1 class)
        probs[37] = 0.18f; // Tomato healthy
        probs[28] = 0.16f; // Tomato bacterial
        probs[29] = 0.14f; // Tomato early blight
        assertEquals("Tomato", onnxInferenceService.dominantHostFromProbs(probs));
    }

    @Test
    void testApplyHealthyMargin_PrefersHealthyWhenDiseaseUnclear() {
        float[] probs = new float[38];
        probs[20] = 0.38f; // Potato early blight
        probs[22] = 0.28f; // Potato healthy
        float[] calibrated = onnxInferenceService.applyHealthyMargin(probs, "Potato");
        int best = 0;
        for (int i = 1; i < calibrated.length; i++) {
            if (calibrated[i] > calibrated[best]) best = i;
        }
        assertEquals("Potato___healthy", onnxInferenceService.getAllClasses()[best].code);
    }

    @Test
    void testApplyHealthyMargin_KeepsClearDisease() {
        float[] probs = new float[38];
        probs[20] = 0.72f; // Potato early blight
        probs[22] = 0.10f; // Potato healthy
        float[] calibrated = onnxInferenceService.applyHealthyMargin(probs, "Potato");
        int best = 0;
        for (int i = 1; i < calibrated.length; i++) {
            if (calibrated[i] > calibrated[best]) best = i;
        }
        assertEquals("Potato___Early_blight", onnxInferenceService.getAllClasses()[best].code);
    }

    @Test
    void testCalibrate_ExpectedHostMasksOtherCrops() {
        float[] probs = new float[38];
        probs[0] = 0.40f;  // Apple scab
        probs[22] = 0.25f; // Potato healthy
        probs[20] = 0.20f; // Potato early blight
        float[] calibrated = onnxInferenceService.calibrate(probs, "Potato");
        int best = 0;
        for (int i = 1; i < calibrated.length; i++) {
            if (calibrated[i] > calibrated[best]) best = i;
        }
        assertTrue(onnxInferenceService.getAllClasses()[best].code.startsWith("Potato"));
    }

    @Test
    void testMixedHosts_SameTop1_IgnoresConflictingCropMass() {
        // Top-1 cả hai ảnh là khoai, nhưng mass cà chua/táo cao hơn vì nhiều lớp bệnh.
        float[] a = new float[38];
        a[20] = 0.46f; // Potato early blight (top-1)
        for (int i = 28; i <= 36; i++) {
            a[i] = 0.05f; // Tomato mass ~0.45
        }
        float[] b = new float[38];
        b[20] = 0.46f;
        b[0] = 0.12f;
        b[1] = 0.12f;
        b[2] = 0.12f;
        b[3] = 0.12f; // Apple mass 0.48, top-1 vẫn khoai
        assertFalse(onnxInferenceService.hasMixedHostCrops(java.util.List.of(a, b), null));
    }

    @Test
    void testMixedHosts_DifferentTop1_Rejects() {
        float[] tomato = new float[38];
        tomato[28] = 0.72f;
        float[] apple = new float[38];
        apple[0] = 0.68f;
        assertTrue(onnxInferenceService.hasMixedHostCrops(java.util.List.of(tomato, apple), null));
    }

    @Test
    void testMixedHosts_GardenPotato_DoesNotLabelTomatoVsApple() {
        float[] tomato = new float[38];
        tomato[28] = 0.72f;
        float[] apple = new float[38];
        apple[0] = 0.68f;
        assertFalse(onnxInferenceService.hasMixedHostCrops(
                java.util.List.of(tomato, apple), "Potato"));
    }

    @Test
    void testMixedHosts_GardenPotato_TrueMixWithPotatoLeaf() {
        float[] potato = new float[38];
        potato[20] = 0.70f;
        float[] tomato = new float[38];
        tomato[28] = 0.72f;
        assertTrue(onnxInferenceService.hasMixedHostCrops(
                java.util.List.of(potato, tomato), "Potato"));
    }

    @Test
    void testInferMultiAngle_SameImages_Merges() {
        BufferedImage sampleImage = new BufferedImage(224, 224, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = sampleImage.createGraphics();
        g.setColor(new Color(34, 139, 34));
        g.fillRect(0, 0, 224, 224);
        g.setColor(new Color(139, 69, 19));
        g.fillOval(50, 50, 40, 40);
        g.dispose();

        OnnxInferenceService.InferenceResult result = onnxInferenceService.inferMultiAngle(
                java.util.List.of(sampleImage, sampleImage));
        assertNotNull(result.topClass);
        assertTrue(result.confidenceScore > 0);
    }

    @Test
    void testCalibrate_LowHostMass_DoesNotThrow() {
        float[] probs = new float[38];
        probs[0] = 0.80f; // Apple
        float[] calibrated = onnxInferenceService.calibrate(probs, "Potato");
        assertNotNull(calibrated);
        assertTrue(onnxInferenceService.isDistributionUncertain(probs, "Potato"));
    }
}
