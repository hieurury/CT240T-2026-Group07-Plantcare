package com.plantcare.server.service.implement;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtSession;
import com.plantcare.server.dto.response.PredictionItem;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.InputStream;
import java.nio.FloatBuffer;
import java.util.*;

@Service
@Slf4j
public class OnnxInferenceService {

    private OrtEnvironment env;
    private OrtSession session;

    public static class ClassInfo {
        public final String code;
        public final String englishName;
        public final String vietnameseName;

        public ClassInfo(String code, String englishName, String vietnameseName) {
            this.code = code;
            this.englishName = englishName;
            this.vietnameseName = vietnameseName;
        }
    }

    // 38 lop cua mo hinh MobileNetV2 PlantVillage
    private static final ClassInfo[] CLASSES = new ClassInfo[] {
        new ClassInfo("Apple___Apple_scab", "Apple Scab", "Bệnh vảy nấm trên táo"),
        new ClassInfo("Apple___Black_rot", "Apple with Black Rot", "Bệnh thối đen quả táo"),
        new ClassInfo("Apple___Cedar_apple_rust", "Cedar Apple Rust", "Bệnh rỉ sắt cây táo"),
        new ClassInfo("Apple___healthy", "Healthy Apple", "Cây táo khỏe mạnh"),
        new ClassInfo("Blueberry___healthy", "Healthy Blueberry Plant", "Cây việt quất khỏe mạnh"),
        new ClassInfo("Cherry___Powdery_mildew", "Cherry with Powdery Mildew", "Bệnh phấn trắng trên cây anh đào"),
        new ClassInfo("Cherry___healthy", "Healthy Cherry Plant", "Cây anh đào khỏe mạnh"),
        new ClassInfo("Corn___Cercospora_leaf_spot", "Corn (Maize) with Cercospora and Gray Leaf Spot", "Bệnh đốm xám đốm lá ngô"),
        new ClassInfo("Corn___Common_rust", "Corn (Maize) with Common Rust", "Bệnh rỉ sắt thông thường trên ngô"),
        new ClassInfo("Corn___Northern_Leaf_Blight", "Corn (Maize) with Northern Leaf Blight", "Bệnh cháy lá đốm lớn ngô"),
        new ClassInfo("Corn___healthy", "Healthy Corn (Maize) Plant", "Cây ngô (bắp) khỏe mạnh"),
        new ClassInfo("Grape___Black_rot", "Grape with Black Rot", "Bệnh thối đen trên nho"),
        new ClassInfo("Grape___Esca_(Black_Measles)", "Grape with Esca (Black Measles)", "Bệnh nấm Esca sởi đen trên nho"),
        new ClassInfo("Grape___Leaf_blight", "Grape with Isariopsis Leaf Spot", "Bệnh đốm cháy lá trên nho"),
        new ClassInfo("Grape___healthy", "Healthy Grape Plant", "Cây nho khỏe mạnh"),
        new ClassInfo("Orange___Haunglongbing", "Orange with Citrus Greening", "Bệnh vàng lá gân xanh (Huanglongbing) trên cam quýt"),
        new ClassInfo("Peach___Bacterial_spot", "Peach with Bacterial Spot", "Bệnh đốm vi khuẩn trên đào"),
        new ClassInfo("Peach___healthy", "Healthy Peach Plant", "Cây đào khỏe mạnh"),
        new ClassInfo("Pepper___Bacterial_spot", "Bell Pepper with Bacterial Spot", "Bệnh đốm vi khuẩn trên ớt"),
        new ClassInfo("Pepper___healthy", "Healthy Bell Pepper Plant", "Cây ớt khỏe mạnh"),
        new ClassInfo("Potato___Early_blight", "Potato with Early Blight", "Bệnh đốm vòng cháy lá sớm khoai tây"),
        new ClassInfo("Potato___Late_blight", "Potato with Late Blight", "Bệnh mốc sương khoai tây"),
        new ClassInfo("Potato___healthy", "Healthy Potato Plant", "Cây khoai tây khỏe mạnh"),
        new ClassInfo("Raspberry___healthy", "Healthy Raspberry Plant", "Cây mâm xôi khỏe mạnh"),
        new ClassInfo("Soybean___healthy", "Healthy Soybean Plant", "Cây đậu nành khỏe mạnh"),
        new ClassInfo("Squash___Powdery_mildew", "Squash with Powdery Mildew", "Bệnh phấn trắng trên cây bí"),
        new ClassInfo("Strawberry___Leaf_scorch", "Strawberry with Leaf Scorch", "Bệnh cháy lá dâu tây"),
        new ClassInfo("Strawberry___healthy", "Healthy Strawberry Plant", "Cây dâu tây khỏe mạnh"),
        new ClassInfo("Tomato___Bacterial_spot", "Tomato with Bacterial Spot", "Bệnh đốm vi khuẩn trên cà chua"),
        new ClassInfo("Tomato___Early_blight", "Tomato with Early Blight", "Bệnh đốm vòng cháy lá sớm cà chua"),
        new ClassInfo("Tomato___Late_blight", "Tomato with Late Blight", "Bệnh mốc sương sương mai cà chua"),
        new ClassInfo("Tomato___Leaf_Mold", "Tomato with Leaf Mold", "Bệnh mốc lá cà chua"),
        new ClassInfo("Tomato___Septoria_leaf_spot", "Tomato with Septoria Leaf Spot", "Bệnh đốm lá Septoria cà chua"),
        new ClassInfo("Tomato___Spider_mites", "Tomato with Spider Mites or Two-spotted Spider Mite", "Nhện đỏ hại cà chua"),
        new ClassInfo("Tomato___Target_Spot", "Tomato with Target Spot", "Bệnh đốm mắt cua trên cà chua"),
        new ClassInfo("Tomato___Tomato_Yellow_Leaf_Curl_Virus", "Tomato Yellow Leaf Curl Virus", "Bệnh virus xoăn vàng lá cà chua"),
        new ClassInfo("Tomato___Tomato_mosaic_virus", "Tomato Mosaic Virus", "Bệnh virus khảm lá cà chua"),
        new ClassInfo("Tomato___healthy", "Healthy Tomato Plant", "Cây cà chua khỏe mạnh")
    };

    @PostConstruct
    public void init() {
        try {
            log.info("Dang khoi tao ONNX Runtime Environment va nap model...");
            env = OrtEnvironment.getEnvironment();

            ClassPathResource resource = new ClassPathResource("models/model.onnx");
            if (!resource.exists()) {
                log.warn("Khong tim thay file models/model.onnx trong classpath!");
                return;
            }

            try (InputStream is = resource.getInputStream()) {
                byte[] modelBytes = is.readAllBytes();
                OrtSession.SessionOptions opts = new OrtSession.SessionOptions();
                session = env.createSession(modelBytes, opts);
                log.info("Nap model ONNX thanh cong! Input count: {}, Output count: {}",
                        session.getNumInputs(), session.getNumOutputs());
            }
        } catch (Exception e) {
            log.error("Loi khi nap model ONNX: {}", e.getMessage(), e);
        }
    }

    @PreDestroy
    public void cleanup() {
        try {
            if (session != null) session.close();
            if (env != null) env.close();
        } catch (Exception e) {
            log.error("Loi khi dong ONNX session: {}", e.getMessage());
        }
    }

    public static class InferenceResult {
        public final ClassInfo topClass;
        public final float confidenceScore;
        public final List<PredictionItem> topPredictions;

        public InferenceResult(ClassInfo topClass, float confidenceScore, List<PredictionItem> topPredictions) {
            this.topClass = topClass;
            this.confidenceScore = confidenceScore;
            this.topPredictions = topPredictions;
        }
    }

    public InferenceResult infer(BufferedImage originalImage) {
        if (session == null || env == null) {
            log.error("ONNX Session chua duoc khoi tao thanh cong!");
            throw new BusinessException(ErrorCode.AI_INFERENCE_FAILED, "Mo hinh AI chua duoc khoi dong");
        }

        try {
            // 1. Resize anh ve 224x224 RGB
            BufferedImage resized = new BufferedImage(224, 224, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = resized.createGraphics();
            g.drawImage(originalImage, 0, 0, 224, 224, null);
            g.dispose();

            // 2. Chuan hoa ImageNet: mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]
            // Format NCHW: (1, 3, 224, 224)
            FloatBuffer buffer = FloatBuffer.allocate(1 * 3 * 224 * 224);
            float[] mean = {0.485f, 0.456f, 0.406f};
            float[] std = {0.229f, 0.224f, 0.225f};

            for (int c = 0; c < 3; c++) {
                for (int y = 0; y < 224; y++) {
                    for (int x = 0; x < 224; x++) {
                        int rgb = resized.getRGB(x, y);
                        int val = (c == 0) ? (rgb >> 16) & 0xFF : (c == 1) ? (rgb >> 8) & 0xFF : rgb & 0xFF;
                        float normalized = ((val / 255.0f) - mean[c]) / std[c];
                        buffer.put(normalized);
                    }
                }
            }
            buffer.rewind();

            long[] shape = new long[]{1, 3, 224, 224};
            try (OnnxTensor inputTensor = OnnxTensor.createTensor(env, buffer, shape)) {
                String inputName = session.getInputNames().iterator().next();
                try (OrtSession.Result results = session.run(Collections.singletonMap(inputName, inputTensor))) {
                    float[][] output = (float[][]) results.get(0).getValue();
                    float[] logits = output[0];

                    // 3. Tinh Softmax
                    float maxLogit = Float.NEGATIVE_INFINITY;
                    for (float v : logits) {
                        if (v > maxLogit) maxLogit = v;
                    }

                    float sumExp = 0.0f;
                    float[] probs = new float[logits.length];
                    for (int i = 0; i < logits.length; i++) {
                        probs[i] = (float) Math.exp(logits[i] - maxLogit);
                        sumExp += probs[i];
                    }

                    // Danh sach Prediction sap xep theo xac suat giam dan
                    List<PredictionScore> scores = new ArrayList<>();
                    for (int i = 0; i < probs.length; i++) {
                        probs[i] /= sumExp;
                        scores.add(new PredictionScore(i, probs[i]));
                    }
                    scores.sort((a, b) -> Float.compare(b.prob, a.prob));

                    PredictionScore topScore = scores.get(0);
                    ClassInfo topClass = (topScore.index < CLASSES.length) ? CLASSES[topScore.index] :
                            new ClassInfo("Unknown", "Unknown", "Không xác định");

                    float topConfidence = Math.round(topScore.prob * 10000.0f) / 100.0f;

                    // Top 3 du doan de tham khao
                    List<PredictionItem> top3 = new ArrayList<>();
                    for (int i = 0; i < Math.min(3, scores.size()); i++) {
                        PredictionScore ps = scores.get(i);
                        ClassInfo ci = (ps.index < CLASSES.length) ? CLASSES[ps.index] :
                                new ClassInfo("Unknown", "Unknown", "Không xác định");
                        top3.add(PredictionItem.builder()
                                .diseaseCode(ci.code)
                                .commonName(ci.vietnameseName)
                                .confidenceScore(Math.round(ps.prob * 10000.0f) / 100.0f)
                                .build());
                    }

                    log.info("Ket qua suy luan ONNX: {} ({}) - Do tin cay: {}%",
                            topClass.code, topClass.vietnameseName, topConfidence);

                    return new InferenceResult(topClass, topConfidence, top3);
                }
            }
        } catch (BusinessException be) {
            throw be;
        } catch (Exception e) {
            log.error("Loi trong qua trinh suy luan ONNX: {}", e.getMessage(), e);
            throw new BusinessException(ErrorCode.AI_INFERENCE_FAILED, "Lỗi phân tích hình ảnh AI: " + e.getMessage());
        }
    }

    private static class PredictionScore {
        final int index;
        final float prob;

        PredictionScore(int index, float prob) {
            this.index = index;
            this.prob = prob;
        }
    }
}
