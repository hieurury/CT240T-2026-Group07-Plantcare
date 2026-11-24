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
        assertNotNull(result.topClass.code);
        assertTrue(result.confidenceScore > 0);
        assertNotNull(result.topPredictions);
        assertFalse(result.topPredictions.isEmpty());
    }

    @Test
    void testCropCodeMatching() {
        assertTrue(OnnxInferenceService.isHostCropMatch("TOMATO", "Tomato"));
        assertTrue(OnnxInferenceService.isHostCropMatch("PEPPER", "Pepper"));
        assertTrue(OnnxInferenceService.isHostCropMatch("CORN", "Corn"));
        assertTrue(OnnxInferenceService.isHostCropMatch("Cây Cà Chua", "Tomato"));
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

        assertNotNull(result);
        assertNotNull(result.topClass);
        assertTrue(result.confidenceScore > 0);
        assertNotNull(result.topPredictions);
    }
}
