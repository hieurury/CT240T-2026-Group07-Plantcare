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
        public final String hostCropEnglish;
        public final String hostCropVietnamese;
        public final String conditionCode;
        public final String conditionVietnamese;
        public final String pathogenScientificName;
        public final boolean healthy;

        public ClassInfo(String code, String englishName, String vietnameseName,
                         String hostCropEnglish, String hostCropVietnamese,
                         String conditionCode, String conditionVietnamese,
                         String pathogenScientificName, boolean healthy) {
            this.code = code;
            this.englishName = englishName;
            this.vietnameseName = vietnameseName;
            this.hostCropEnglish = hostCropEnglish;
            this.hostCropVietnamese = hostCropVietnamese;
            this.conditionCode = conditionCode;
            this.conditionVietnamese = conditionVietnamese;
            this.pathogenScientificName = pathogenScientificName;
            this.healthy = healthy;
        }

        public ClassInfo(String code, String englishName, String vietnameseName) {
            this(code, englishName, vietnameseName, "Unknown", "Không xác định",
                    code != null && code.contains("___") ? code.substring(code.indexOf("___") + 3) : code,
                    vietnameseName, "Unknown",
                    code != null && code.toLowerCase().contains("healthy"));
        }

        public boolean isHealthy() {
            return healthy;
        }
    }

    private static ClassInfo c(String code, String en, String vn, String hostEn, String hostVn,
                              String condCode, String condVn, String pathogen, boolean healthy) {
        return new ClassInfo(code, en, vn, hostEn, hostVn, condCode, condVn, pathogen, healthy);
    }

    // 38 lop cua mo hinh MobileNetV2 PlantVillage
    private static final ClassInfo[] CLASSES = new ClassInfo[] {
        c("Apple___Apple_scab", "Apple Scab", "Bệnh vảy nấm trên táo", "Apple", "Cây táo", "Apple_scab", "Bệnh vảy nấm (Apple Scab)", "Venturia inaequalis", false),
        c("Apple___Black_rot", "Apple with Black Rot", "Bệnh thối đen quả táo", "Apple", "Cây táo", "Black_rot", "Bệnh thối đen (Black Rot)", "Botryosphaeria obtusa", false),
        c("Apple___Cedar_apple_rust", "Cedar Apple Rust", "Bệnh rỉ sắt cây táo", "Apple", "Cây táo", "Cedar_apple_rust", "Bệnh rỉ sắt (Rust)", "Gymnosporangium juniperi-virginianae", false),
        c("Apple___healthy", "Healthy Apple", "Cây táo khỏe mạnh", "Apple", "Cây táo", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Blueberry___healthy", "Healthy Blueberry Plant", "Cây việt quất khỏe mạnh", "Blueberry", "Cây việt quất", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Cherry___Powdery_mildew", "Cherry with Powdery Mildew", "Bệnh phấn trắng trên cây anh đào", "Cherry", "Cây anh đào", "Powdery_mildew", "Bệnh phấn trắng (Powdery Mildew)", "Podosphaera clandestina", false),
        c("Cherry___healthy", "Healthy Cherry Plant", "Cây anh đào khỏe mạnh", "Cherry", "Cây anh đào", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Corn___Cercospora_leaf_spot", "Corn (Maize) with Cercospora and Gray Leaf Spot", "Bệnh đốm xám đốm lá ngô", "Corn", "Cây ngô (bắp)", "Cercospora_leaf_spot", "Bệnh đốm lá Cercospora", "Cercospora zeae-maydis", false),
        c("Corn___Common_rust", "Corn (Maize) with Common Rust", "Bệnh rỉ sắt thông thường trên ngô", "Corn", "Cây ngô (bắp)", "Common_rust", "Bệnh rỉ sắt (Rust)", "Puccinia sorghi", false),
        c("Corn___Northern_Leaf_Blight", "Corn (Maize) with Northern Leaf Blight", "Bệnh cháy lá đốm lớn ngô", "Corn", "Cây ngô (bắp)", "Northern_Leaf_Blight", "Bệnh cháy lá đốm lớn (Northern Blight)", "Exserohilum turcicum", false),
        c("Corn___healthy", "Healthy Corn (Maize) Plant", "Cây ngô (bắp) khỏe mạnh", "Corn", "Cây ngô (bắp)", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Grape___Black_rot", "Grape with Black Rot", "Bệnh thối đen trên nho", "Grape", "Cây nho", "Black_rot", "Bệnh thối đen (Black Rot)", "Guignardia bidwellii", false),
        c("Grape___Esca_(Black_Measles)", "Grape with Esca (Black Measles)", "Bệnh nấm Esca sởi đen trên nho", "Grape", "Cây nho", "Esca", "Bệnh nấm sởi đen (Esca)", "Phaeomoniella chlamydospora", false),
        c("Grape___Leaf_blight", "Grape with Isariopsis Leaf Spot", "Bệnh đốm cháy lá trên nho", "Grape", "Cây nho", "Leaf_blight", "Bệnh đốm cháy lá (Leaf Blight)", "Pseudocercospora cladosporioides", false),
        c("Grape___healthy", "Healthy Grape Plant", "Cây nho khỏe mạnh", "Grape", "Cây nho", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Orange___Haunglongbing", "Orange with Citrus Greening", "Bệnh vàng lá gân xanh (Huanglongbing) trên cam quýt", "Orange", "Cây cam quýt", "Huanglongbing", "Bệnh vàng lá gân xanh (Citrus Greening)", "Candidatus Liberibacter", false),
        c("Peach___Bacterial_spot", "Peach with Bacterial Spot", "Bệnh đốm vi khuẩn trên đào", "Peach", "Cây đào", "Bacterial_spot", "Bệnh đốm vi khuẩn (Bacterial Spot)", "Xanthomonas arboricola", false),
        c("Peach___healthy", "Healthy Peach Plant", "Cây đào khỏe mạnh", "Peach", "Cây đào", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Pepper___Bacterial_spot", "Bell Pepper with Bacterial Spot", "Bệnh đốm vi khuẩn trên ớt", "Pepper", "Cây ớt", "Bacterial_spot", "Bệnh đốm vi khuẩn (Bacterial Spot)", "Xanthomonas campestris", false),
        c("Pepper___healthy", "Healthy Bell Pepper Plant", "Cây ớt khỏe mạnh", "Pepper", "Cây ớt", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Potato___Early_blight", "Potato with Early Blight", "Bệnh đốm vòng cháy lá sớm khoai tây", "Potato", "Cây khoai tây", "Early_blight", "Bệnh đốm vòng cháy lá sớm (Early Blight)", "Alternaria solani", false),
        c("Potato___Late_blight", "Potato with Late Blight", "Bệnh mốc sương khoai tây", "Potato", "Cây khoai tây", "Late_blight", "Bệnh mốc sương (Late Blight)", "Phytophthora infestans", false),
        c("Potato___healthy", "Healthy Potato Plant", "Cây khoai tây khỏe mạnh", "Potato", "Cây khoai tây", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Raspberry___healthy", "Healthy Raspberry Plant", "Cây mâm xôi khỏe mạnh", "Raspberry", "Cây mâm xôi", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Soybean___healthy", "Healthy Soybean Plant", "Cây đậu nành khỏe mạnh", "Soybean", "Cây đậu nành", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Squash___Powdery_mildew", "Squash with Powdery Mildew", "Bệnh phấn trắng trên cây bí", "Squash", "Cây bí", "Powdery_mildew", "Bệnh phấn trắng (Powdery Mildew)", "Erysiphe cichoracearum", false),
        c("Strawberry___Leaf_scorch", "Strawberry with Leaf Scorch", "Bệnh cháy lá dâu tây", "Strawberry", "Cây dâu tây", "Leaf_scorch", "Bệnh cháy lá / Đốm viền lá (Leaf Scorch)", "Diplocarpon earlianum", false),
        c("Strawberry___healthy", "Healthy Strawberry Plant", "Cây dâu tây khỏe mạnh", "Strawberry", "Cây dâu tây", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true),
        c("Tomato___Bacterial_spot", "Tomato with Bacterial Spot", "Bệnh đốm vi khuẩn trên cà chua", "Tomato", "Cây cà chua", "Bacterial_spot", "Bệnh đốm vi khuẩn (Bacterial Spot)", "Xanthomonas campestris", false),
        c("Tomato___Early_blight", "Tomato with Early Blight", "Bệnh đốm vòng cháy lá sớm cà chua", "Tomato", "Cây cà chua", "Early_blight", "Bệnh đốm vòng cháy lá sớm (Early Blight)", "Alternaria solani", false),
        c("Tomato___Late_blight", "Tomato with Late Blight", "Bệnh mốc sương sương mai cà chua", "Tomato", "Cây cà chua", "Late_blight", "Bệnh mốc sương (Late Blight)", "Phytophthora infestans", false),
        c("Tomato___Leaf_Mold", "Tomato with Leaf Mold", "Bệnh mốc lá cà chua", "Tomato", "Cây cà chua", "Leaf_Mold", "Bệnh mốc lá (Leaf Mold)", "Passalora fulva", false),
        c("Tomato___Septoria_leaf_spot", "Tomato with Septoria Leaf Spot", "Bệnh đốm lá Septoria cà chua", "Tomato", "Cây cà chua", "Septoria_leaf_spot", "Bệnh đốm lá Septoria", "Septoria lycopersici", false),
        c("Tomato___Spider_mites", "Tomato with Spider Mites or Two-spotted Spider Mite", "Nhện đỏ hại cà chua", "Tomato", "Cây cà chua", "Spider_mites", "Nhện đỏ hại lá (Spider Mites)", "Tetranychus urticae", false),
        c("Tomato___Target_Spot", "Tomato with Target Spot", "Bệnh đốm mắt cua trên cà chua", "Tomato", "Cây cà chua", "Target_Spot", "Bệnh đốm mắt cua (Target Spot)", "Corynespora cassiicola", false),
        c("Tomato___Tomato_Yellow_Leaf_Curl_Virus", "Tomato Yellow Leaf Curl Virus", "Bệnh virus xoăn vàng lá cà chua", "Tomato", "Cây cà chua", "Yellow_Leaf_Curl", "Bệnh xoăn vàng lá do virus (Yellow Leaf Curl)", "Tomato Yellow Leaf Curl Virus", false),
        c("Tomato___Tomato_mosaic_virus", "Tomato Mosaic Virus", "Bệnh virus khảm lá cà chua", "Tomato", "Cây cà chua", "Mosaic_virus", "Bệnh virus khảm lá (Mosaic Virus)", "Tomato Mosaic Virus", false),
        c("Tomato___healthy", "Healthy Tomato Plant", "Cây cà chua khỏe mạnh", "Tomato", "Cây cà chua", "healthy", "Khỏe mạnh", "Healthy Plant Tissue", true)
    };

    public static final List<String> SUPPORTED_CROP_CODES = List.of(
        "APPLE", "BLUEBERRY", "CHERRY", "CORN", "GRAPE", "ORANGE",
        "PEACH", "PEPPER", "POTATO", "RASPBERRY", "SOYBEAN", "SQUASH",
        "STRAWBERRY", "TOMATO"
    );

    public static boolean isSupportedCropCode(String cropCode) {
        if (cropCode == null) return false;
        return SUPPORTED_CROP_CODES.contains(cropCode.trim().toUpperCase());
    }

    public static boolean isHostCropMatch(String plantNameOrCropCode, String hostCropEnglish) {
        if (plantNameOrCropCode == null || hostCropEnglish == null) return false;
        String trimmed = plantNameOrCropCode.trim();
        if (trimmed.equalsIgnoreCase(hostCropEnglish)) {
            return true;
        }
        String lower = trimmed.toLowerCase();
        return switch (hostCropEnglish.toLowerCase()) {
            case "tomato" -> lower.contains("cà chua") || lower.contains("tomato");
            case "pepper" -> lower.contains("ớt") || lower.contains("pepper")
                    || lower.contains("chili") || lower.contains("chilli") || lower.contains("capsicum");
            case "potato" -> lower.contains("khoai tây") || lower.contains("potato");
            case "strawberry" -> lower.contains("dâu tây") || lower.contains("strawberry");
            case "apple" -> lower.contains("táo") || lower.contains("apple");
            case "corn" -> lower.contains("ngô") || lower.contains("bắp") || lower.contains("corn") || lower.contains("maize");
            case "grape" -> lower.contains("nho") || lower.contains("grape");
            case "orange" -> lower.contains("cam") || lower.contains("quýt") || lower.contains("chanh") || lower.contains("bưởi") || lower.contains("citrus") || lower.contains("orange");
            case "peach" -> lower.contains("đào") || lower.contains("peach");
            case "cherry" -> lower.contains("anh đào") || lower.contains("cherry");
            case "squash" -> lower.contains("bí") || lower.contains("squash") || lower.contains("pumpkin");
            case "soybean" -> lower.contains("đậu nành") || lower.contains("đậu tương") || lower.contains("soybean");
            case "blueberry" -> lower.contains("việt quất") || lower.contains("blueberry");
            case "raspberry" -> lower.contains("mâm xôi") || lower.contains("raspberry");
            default -> false;
        };
    }

    public ClassInfo findClassByCode(String code) {
        if (code == null) return null;
        for (ClassInfo ci : CLASSES) {
            if (ci.code.equalsIgnoreCase(code)) {
                return ci;
            }
        }
        return null;
    }

    public ClassInfo[] getAllClasses() {
        return CLASSES;
    }

    public static List<String> classCodesInModelOrder() {
        List<String> codes = new ArrayList<>(CLASSES.length);
        for (ClassInfo ci : CLASSES) {
            codes.add(ci.code);
        }
        return codes;
    }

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
        public final float[] probabilities;
        public final boolean distributionUncertain;

        public InferenceResult(ClassInfo topClass, float confidenceScore, List<PredictionItem> topPredictions) {
            this(topClass, confidenceScore, topPredictions, null, false);
        }

        public InferenceResult(ClassInfo topClass, float confidenceScore, List<PredictionItem> topPredictions, float[] probabilities) {
            this(topClass, confidenceScore, topPredictions, probabilities, false);
        }

        public InferenceResult(ClassInfo topClass, float confidenceScore, List<PredictionItem> topPredictions,
                               float[] probabilities, boolean distributionUncertain) {
            this.topClass = topClass;
            this.confidenceScore = confidenceScore;
            this.topPredictions = topPredictions;
            this.probabilities = probabilities;
            this.distributionUncertain = distributionUncertain;
        }
    }

    public InferenceResult infer(BufferedImage originalImage) {
        return infer(originalImage, null);
    }

    public InferenceResult infer(BufferedImage originalImage, String expectedHostEnglish) {
        float[] raw = computeProbabilities(originalImage);
        boolean uncertain = isDistributionUncertain(raw, expectedHostEnglish);
        return resultFromProbabilities(calibrate(raw, expectedHostEnglish), uncertain);
    }

    /**
     * Phân tích song song 1–3 góc ảnh cùng một cây, kiểm tra loài chủ rồi trung bình softmax.
     */
    public InferenceResult inferMultiAngle(List<BufferedImage> images) {
        return inferMultiAngle(images, null);
    }

    public InferenceResult inferMultiAngle(List<BufferedImage> images, String expectedHostEnglish) {
        if (images == null || images.isEmpty()) {
            throw new BusinessException(ErrorCode.IMAGE_EMPTY);
        }
        if (images.size() > 3) {
            throw new BusinessException(ErrorCode.TOO_MANY_DIAGNOSIS_IMAGES);
        }
        if (images.size() == 1) {
            return infer(images.get(0), expectedHostEnglish);
        }

        // OrtSession không an toàn khi run() song song trên thread pool; suy luận lần lượt trên request thread.
        List<float[]> allProbs = new ArrayList<>();
        for (BufferedImage img : images) {
            allProbs.add(computeProbabilities(img));
        }

        List<ClassInfo> tops = allProbs.stream()
                .map(this::topClassFromProbs)
                .toList();

        assertSameHostCrop(allProbs, tops, expectedHostEnglish);

        int n = allProbs.get(0).length;
        float[] avg = new float[n];
        for (float[] p : allProbs) {
            for (int i = 0; i < n && i < p.length; i++) {
                avg[i] += p[i];
            }
        }
        for (int i = 0; i < n; i++) {
            avg[i] /= allProbs.size();
        }

        boolean uncertain = isDistributionUncertain(avg, expectedHostEnglish);
        InferenceResult merged = resultFromProbabilities(calibrate(avg, expectedHostEnglish), uncertain);
        log.info("Hop nhat {} goc anh, loai chu: {}, ket qua: {} ({}%)",
                images.size(), tops.get(0).hostCropVietnamese, merged.topClass.code, merged.confidenceScore);
        return merged;
    }

    /**
     * Giới hạn xác suất theo loài đã chọn (nếu có) và thiên vị lớp healthy khi bệnh không rõ.
     * Softmax 38 lớp luôn chọn một bệnh — ảnh củ/OOD và cây khỏe dễ bị gán Tomato/Apple bệnh.
     */
    public float[] calibrate(float[] probs, String expectedHostEnglish) {
        float[] p = Arrays.copyOf(probs, probs.length);
        String host = expectedHostEnglish;
        if (host != null && !host.isBlank()) {
            float mass = 0f;
            for (int i = 0; i < p.length && i < CLASSES.length; i++) {
                if (host.equalsIgnoreCase(CLASSES[i].hostCropEnglish)) {
                    mass += p[i];
                } else {
                    p[i] = 0f;
                }
            }
            if (mass < 0.18f) {
                log.warn("Xac suat loai {} thap (mass={}) — van chan doan, khong khoa loai", host, mass);
                return applyHealthyMargin(Arrays.copyOf(probs, probs.length), host);
            }
            for (int i = 0; i < p.length; i++) {
                p[i] /= mass;
            }
        } else {
            CropMass m = cropMass(p);
            host = m.host;
        }
        return applyHealthyMargin(p, host);
    }

    public boolean isDistributionUncertain(float[] probs, String expectedHostEnglish) {
        if (probs == null || probs.length == 0) {
            return true;
        }
        if (expectedHostEnglish != null && !expectedHostEnglish.isBlank()) {
            float mass = 0f;
            for (int i = 0; i < probs.length && i < CLASSES.length; i++) {
                if (expectedHostEnglish.equalsIgnoreCase(CLASSES[i].hostCropEnglish)) {
                    mass += probs[i];
                }
            }
            return mass < 0.18f;
        }
        CropMass m = cropMass(probs);
        return maxProb(probs) < 0.32f || !m.certain();
    }

    public float[] applyHealthyMargin(float[] p, String host) {
        if (host == null || host.isBlank()) {
            return p;
        }
        int healthyIdx = -1;
        float diseaseBest = -1f;
        for (int i = 0; i < CLASSES.length && i < p.length; i++) {
            if (!host.equalsIgnoreCase(CLASSES[i].hostCropEnglish)) {
                continue;
            }
            if (CLASSES[i].healthy) {
                healthyIdx = i;
            } else if (p[i] > diseaseBest) {
                diseaseBest = p[i];
            }
        }
        if (healthyIdx < 0) {
            return p;
        }
        float h = p[healthyIdx];
        // PlantVillage lệch bệnh (nhiều lớp bệnh / 1 lớp khỏe): chỉ kết luận bệnh khi vượt healthy rõ.
        if (diseaseBest < 0.50f || diseaseBest - h < 0.18f) {
            p[healthyIdx] = Math.max(h, diseaseBest + 0.08f);
            float sum = 0f;
            for (float v : p) {
                sum += v;
            }
            if (sum > 0f) {
                for (int i = 0; i < p.length; i++) {
                    p[i] /= sum;
                }
            }
        }
        return p;
    }

    /**
     * Loài chủ theo tổng xác suất các lớp cùng host (không chỉ top-1),
     * tránh cà chua OOD bị gán nhầm nho rồi hợp nhất sai.
     */
    public String dominantHostFromProbs(float[] probs) {
        return cropMass(probs).host;
    }

    private static class CropMass {
        final String host;
        final float top;
        final float second;

        CropMass(String host, float top, float second) {
            this.host = host;
            this.top = top;
            this.second = second;
        }

        boolean certain() {
            return top >= 0.45f && (top - second) >= 0.15f;
        }

        /** Đủ rõ loài để so sánh giữa các ảnh. Ngưỡng thấp khiến ảnh OOD (củ khoai) bị gán cà chua vs táo. */
        boolean distinct() {
            return top >= 0.40f && (top - second) >= 0.12f;
        }
    }

    CropMass cropMass(float[] probs) {
        Map<String, Float> mass = new LinkedHashMap<>();
        int n = Math.min(probs.length, CLASSES.length);
        for (int i = 0; i < n; i++) {
            String host = CLASSES[i].hostCropEnglish == null ? "Unknown" : CLASSES[i].hostCropEnglish;
            mass.merge(host, probs[i], Float::sum);
        }
        String topHost = "Unknown";
        float top = 0f;
        float second = 0f;
        for (Map.Entry<String, Float> e : mass.entrySet()) {
            float v = e.getValue();
            if (v > top) {
                second = top;
                top = v;
                topHost = e.getKey();
            } else if (v > second) {
                second = v;
            }
        }
        return new CropMass(topHost, top, second);
    }

    /** Ngưỡng tin cậy top-1 mới kết luận loài để so sánh giữa các ảnh. */
    static final float MIXED_TOP1_CONF = 0.40f;

    private static float maxProb(float[] p) {
        float m = 0f;
        for (float v : p) {
            if (v > m) m = v;
        }
        return m;
    }

    private void assertSameHostCrop(List<float[]> allProbs, List<ClassInfo> tops, String expectedHostEnglish) {
        // Dùng top-1 (loài mô hình vừa nhận), không dùng crop-mass:
        // cà chua có 10 lớp bệnh nên mass dễ thắng dù top-1 đúng là khoai/táo.
        Set<String> distinctHosts = new LinkedHashSet<>();
        for (int i = 0; i < tops.size(); i++) {
            if (maxProb(allProbs.get(i)) >= MIXED_TOP1_CONF && tops.get(i).hostCropEnglish != null) {
                distinctHosts.add(tops.get(i).hostCropEnglish.trim().toLowerCase());
            }
        }

        String expected = expectedHostEnglish == null ? null : expectedHostEnglish.trim().toLowerCase();
        boolean mixed;
        if (expected != null && !expected.isBlank()) {
            // Cây vườn đã khóa loài: chỉ báo mixed khi CÓ ảnh đúng loài lẫn ảnh loài khác.
            // Hai ảnh OOD (củ khoai → cà chua vs táo) không được gọi là "nhiều loài".
            long foreign = 0;
            long matching = 0;
            for (int i = 0; i < tops.size(); i++) {
                if (maxProb(allProbs.get(i)) < MIXED_TOP1_CONF) {
                    continue;
                }
                String h = tops.get(i).hostCropEnglish;
                if (h != null && h.equalsIgnoreCase(expected)) {
                    matching++;
                } else {
                    foreign++;
                }
            }
            mixed = foreign >= 1 && matching >= 1;
        } else {
            mixed = distinctHosts.size() > 1;
        }
        if (!mixed) {
            return;
        }
        List<String> parts = new ArrayList<>();
        for (int i = 0; i < tops.size(); i++) {
            float conf = maxProb(allProbs.get(i));
            String name = tops.get(i).hostCropVietnamese;
            if (conf < MIXED_TOP1_CONF) {
                parts.add("ảnh " + (i + 1) + ": chưa rõ loài");
            } else {
                parts.add("ảnh " + (i + 1) + ": " + name);
            }
        }
        throw new BusinessException(ErrorCode.MIXED_HOST_CROPS,
                "Phát hiện nhiều loài cây khác nhau trong bộ ảnh (" + String.join("; ", parts)
                        + "). Chỉ gửi 2–3 góc của cùng một cây — không chẩn đoán khi ảnh thuộc cây khác nhau.");
    }

    /** Dùng trong test: true nếu bộ xác suất bị từ chối vì khác loài. */
    public boolean hasMixedHostCrops(List<float[]> allProbs, String expectedHostEnglish) {
        List<ClassInfo> tops = allProbs.stream().map(this::topClassFromProbs).toList();
        try {
            assertSameHostCrop(allProbs, tops, expectedHostEnglish);
            return false;
        } catch (BusinessException e) {
            if (e.getErrorCode() == ErrorCode.MIXED_HOST_CROPS) {
                return true;
            }
            throw e;
        }
    }

    private static String hostVietnamese(String hostEn) {
        if (hostEn == null) {
            return "Không xác định";
        }
        for (ClassInfo c : CLASSES) {
            if (c.hostCropEnglish != null && c.hostCropEnglish.equalsIgnoreCase(hostEn)) {
                return c.hostCropVietnamese;
            }
        }
        return hostEn;
    }

    private ClassInfo topClassFromProbs(float[] probs) {
        int best = 0;
        float bestP = -1f;
        for (int i = 0; i < probs.length; i++) {
            if (probs[i] > bestP) {
                bestP = probs[i];
                best = i;
            }
        }
        return best < CLASSES.length ? CLASSES[best] : new ClassInfo("Unknown", "Unknown", "Không xác định");
    }

    private InferenceResult resultFromProbabilities(float[] probs) {
        return resultFromProbabilities(probs, false);
    }

    private InferenceResult resultFromProbabilities(float[] probs, boolean distributionUncertain) {
        List<PredictionScore> scores = new ArrayList<>();
        for (int i = 0; i < probs.length; i++) {
            scores.add(new PredictionScore(i, probs[i]));
        }
        scores.sort((a, b) -> Float.compare(b.prob, a.prob));

        PredictionScore topScore = scores.get(0);
        ClassInfo topClass = (topScore.index < CLASSES.length) ? CLASSES[topScore.index] :
                new ClassInfo("Unknown", "Unknown", "Không xác định");
        float topConfidence = Math.round(topScore.prob * 10000.0f) / 100.0f;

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
        return new InferenceResult(topClass, topConfidence, top3, probs, distributionUncertain);
    }

    private float[] computeProbabilities(BufferedImage originalImage) {
        if (session == null || env == null) {
            log.error("ONNX Session chua duoc khoi tao thanh cong!");
            throw new BusinessException(ErrorCode.AI_INFERENCE_FAILED, "Mo hinh AI chua duoc khoi dong");
        }

        try {
            BufferedImage resized = new BufferedImage(224, 224, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = resized.createGraphics();
            g.drawImage(originalImage, 0, 0, 224, 224, null);
            g.dispose();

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
            synchronized (session) {
                try (OnnxTensor inputTensor = OnnxTensor.createTensor(env, buffer, shape)) {
                    String inputName = session.getInputNames().iterator().next();
                    try (OrtSession.Result results = session.run(Collections.singletonMap(inputName, inputTensor))) {
                        float[][] output = (float[][]) results.get(0).getValue();
                        float[] logits = output[0];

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
                        for (int i = 0; i < probs.length; i++) {
                            probs[i] /= sumExp;
                        }
                        return probs;
                    }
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
