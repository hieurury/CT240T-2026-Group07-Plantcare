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
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.InputStream;
import java.nio.FloatBuffer;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Service
@Slf4j
public class OnnxInferenceService {

    private OrtEnvironment env;
    private OrtSession session;
    private final ExecutorService inferenceExecutor = Executors.newFixedThreadPool(3, r -> {
        Thread t = new Thread(r, "onnx-angle-worker");
        t.setDaemon(true);
        return t;
    });

    // Guardrails trên softmax thô, không phải ngưỡng đã hiệu chuẩn cho ảnh thực địa/OOD.
    public static final float MIN_DIAGNOSIS_CONFIDENCE = 0.50f;
    private static final float MIN_CLASS_MARGIN = 0.15f;
    private static final float MIN_HOST_MASS = 0.60f;
    static final float MIXED_TOP1_CONF = 0.60f;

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

    // Thứ tự 38 lớp PlantVillage của mô hình ONNX (EfficientNet-B0 hiện tại).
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
        return cropCode != null && SUPPORTED_CROP_CODES.contains(cropCode.trim().toUpperCase(Locale.ROOT));
    }

    private static final Map<String, List<String>> HOST_ALIASES = Map.ofEntries(
            Map.entry("Apple", List.of("apple", "táo", "malus domestica")),
            Map.entry("Blueberry", List.of("blueberry", "việt quất", "vaccinium corymbosum")),
            Map.entry("Cherry", List.of("cherry", "anh đào", "prunus avium", "prunus cerasus")),
            Map.entry("Corn", List.of("corn", "maize", "ngô", "bắp", "zea mays")),
            Map.entry("Grape", List.of("grape", "nho", "vitis vinifera")),
            Map.entry("Orange", List.of("orange", "cam", "quýt", "citrus sinensis", "citrus reticulata")),
            Map.entry("Peach", List.of("peach", "đào", "prunus persica")),
            Map.entry("Pepper", List.of("pepper", "ớt", "chili", "chilli", "capsicum")),
            Map.entry("Potato", List.of("potato", "khoai tây", "solanum tuberosum")),
            Map.entry("Raspberry", List.of("raspberry", "mâm xôi", "rubus idaeus")),
            Map.entry("Soybean", List.of("soybean", "đậu nành", "đậu tương", "glycine max")),
            Map.entry("Squash", List.of("squash", "pumpkin", "bí", "cucurbita")),
            Map.entry("Strawberry", List.of("strawberry", "dâu tây", "fragaria")),
            Map.entry("Tomato", List.of("tomato", "cà chua", "solanum lycopersicum", "lycopersicon esculentum"))
    );

    /** Fallback cho dữ liệu cũ chưa có crop_code, không dùng substring (pineapple != apple). */
    public static String hostFromName(String name) {
        if (name == null || name.isBlank()) return null;
        String words = " " + java.text.Normalizer.normalize(name, java.text.Normalizer.Form.NFC)
                .toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}]+", " ").trim() + " ";
        Set<String> matches = new LinkedHashSet<>();
        for (Map.Entry<String, List<String>> entry : HOST_ALIASES.entrySet()) {
            for (String alias : entry.getValue()) {
                if (words.contains(" " + alias + " ")) {
                    matches.add(entry.getKey());
                    break;
                }
            }
        }
        // Tên cụ thể không được khớp với một từ nằm trong chính tên đó.
        if (words.contains(" anh đào ")) matches.remove("Peach");
        if (words.contains(" black pepper ") || words.contains(" piper nigrum ")) matches.remove("Pepper");
        if (words.contains(" cam thảo ")) matches.remove("Orange");
        // Tên chứa hai loài khác nhau không đủ để khóa loài.
        return matches.size() == 1 ? matches.iterator().next() : null;
    }

    public static boolean isHostCropMatch(String plantNameOrCropCode, String hostCropEnglish) {
        String host = hostFromName(plantNameOrCropCode);
        return host != null && hostCropEnglish != null && host.equalsIgnoreCase(hostCropEnglish.trim());
    }

    public ClassInfo findClassByCode(String code) {
        if (code == null) return null;
        String canonical = code.replaceAll("_{2,}", "___");
        for (ClassInfo ci : CLASSES) {
            if (ci.code.equalsIgnoreCase(canonical)) {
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
                opts.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.ALL_OPT);
                opts.setIntraOpNumThreads(Math.max(2, Runtime.getRuntime().availableProcessors() / 2));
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
        inferenceExecutor.shutdownNow();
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
        return inferMultiAngle(Collections.singletonList(originalImage), expectedHostEnglish);
    }

    /**
     * So sánh bằng chứng loài trên từng phân phối gốc trước khi hợp nhất 1–3 ảnh.
     * Classifier không phát hiện/đếm cá thể: cùng loài không chứng minh là cùng một cây,
     * và một ảnh có nhiều cây vẫn có thể cho top-1 rất cao.
     */
    public InferenceResult inferMultiAngle(List<BufferedImage> images) {
        return inferMultiAngle(images, null);
    }

    public InferenceResult inferMultiAngle(List<BufferedImage> images, String expectedHostEnglish) {
        if (images == null || images.isEmpty() || images.stream().anyMatch(Objects::isNull)) {
            throw new BusinessException(ErrorCode.IMAGE_EMPTY);
        }
        if (images.size() > 3) {
            throw new BusinessException(ErrorCode.TOO_MANY_DIAGNOSIS_IMAGES);
        }
        if (expectedHostEnglish != null && !isSupportedCropCode(expectedHostEnglish)) {
            throw new BusinessException(ErrorCode.UNSUPPORTED_CROP);
        }
        String expected = expectedHostEnglish == null ? null : expectedHostEnglish.trim();

        List<float[]> allProbs;
        if (session != null && env != null && getClass() == OnnxInferenceService.class && images.size() > 1) {
            allProbs = computeProbabilitiesBatch(images);
        } else {
            allProbs = new ArrayList<>(images.size());
            for (BufferedImage img : images) {
                allProbs.add(computeProbabilities(img));
            }
        }
        return inferFromProbabilities(allProbs, expected);
    }

    public InferenceResult inferFromProbabilities(List<float[]> allProbs, String expectedHostEnglish) {
        if (allProbs == null || allProbs.isEmpty()) {
            throw new BusinessException(ErrorCode.IMAGE_EMPTY);
        }
        if (allProbs.size() > 3) {
            throw new BusinessException(ErrorCode.TOO_MANY_DIAGNOSIS_IMAGES);
        }
        if (expectedHostEnglish != null && !isSupportedCropCode(expectedHostEnglish)) {
            throw new BusinessException(ErrorCode.UNSUPPORTED_CROP);
        }
        String expected = expectedHostEnglish == null ? null : expectedHostEnglish.trim();

        for (float[] raw : allProbs) {
            if (!isValidDistribution(raw)) {
                throw new BusinessException(ErrorCode.AI_INFERENCE_FAILED,
                        "Mô hình trả về phân phối xác suất không hợp lệ hoặc sai số lớp.");
            }
        }

        // Ưu tiên lỗi nhiều loài, kể cả khi KHÔNG ảnh nào khớp loài cây vườn.
        assertSameHostCrop(allProbs);
        boolean uncertain = false;
        Set<String> clearConditions = new LinkedHashSet<>();
        for (int i = 0; i < allProbs.size(); i++) {
            float[] raw = allProbs.get(i);
            String clearHost = clearHostFromProbs(raw);
            // Ngưỡng so sánh loài giữa nhiều ảnh thấp hơn ngưỡng chẩn đoán.
            // Không kết luận sai loài nếu phân phối độc lập vẫn chưa chắc chắn.
            if (expected != null && clearHost != null && !isDistributionUncertain(raw, null)
                    && !expected.equalsIgnoreCase(clearHost)) {
                throw new BusinessException(ErrorCode.HOST_CROP_MISMATCH,
                        "Ảnh " + (i + 1) + " có dấu hiệu thuộc " + hostVietnamese(clearHost)
                                + ", không khớp " + hostVietnamese(expected)
                                + " đã chọn. Vui lòng chụp cận lá của đúng cây trong vườn.");
            }
            // Một góc mơ hồ không được che đi bởi các góc khác có confidence cao.
            boolean imageUncertain = isDistributionUncertain(raw, expected);
            uncertain |= imageUncertain;
            if (!imageUncertain) clearConditions.add(topClassFromProbs(raw).code);
        }
        // Cùng loài nhưng các góc kết luận bệnh/khỏe khác nhau rõ rệt: không bỏ phiếu đa số.
        uncertain |= clearConditions.size() > 1;

        float[] avg = new float[CLASSES.length];
        for (float[] p : allProbs) {
            for (int i = 0; i < avg.length; i++) {
                avg[i] += p[i] / allProbs.size();
            }
        }
        uncertain |= isDistributionUncertain(avg, expected);
        InferenceResult merged = resultFromProbabilities(calibrate(avg, expected), uncertain);
        log.info("Hop nhat {} anh: {} ({}%), chua chac chan={}",
                allProbs.size(), merged.topClass.code, merged.confidenceScore, uncertain);
        return merged;
    }

    /**
     * Giữ API cũ nhưng KHÔNG mask/chia theo host mass: cây đã chọn chỉ dùng để đối chiếu,
     * không phải bằng chứng thị giác. Một host chỉ có 1 lớp không được thành 100% sau chia.
     */
    public float[] calibrate(float[] probs, String expectedHostEnglish) {
        return Arrays.copyOf(probs, probs.length);
    }

    public boolean isDistributionUncertain(float[] probs, String expectedHostEnglish) {
        if (!isValidDistribution(probs)) return true;
        float best = 0f;
        float second = 0f;
        for (float p : probs) {
            if (p > best) {
                second = best;
                best = p;
            } else if (p > second) {
                second = p;
            }
        }
        CropMass mass = cropMass(probs);
        String topHost = topClassFromProbs(probs).hostCropEnglish;
        return best < MIN_DIAGNOSIS_CONFIDENCE || best - second < MIN_CLASS_MARGIN
                || !mass.certain() || !topHost.equalsIgnoreCase(mass.host)
                || (expectedHostEnglish != null && !expectedHostEnglish.trim().equalsIgnoreCase(topHost));
    }

    /** Không có bằng chứng bệnh rõ KHÔNG đồng nghĩa cây khỏe. Giữ xác suất gốc, không boost healthy. */
    public float[] applyHealthyMargin(float[] p, String host) {
        return Arrays.copyOf(p, p.length);
    }

    private static boolean isValidDistribution(float[] probs) {
        if (probs == null || probs.length != CLASSES.length) return false;
        double sum = 0;
        for (float p : probs) {
            if (!Float.isFinite(p) || p < 0f || p > 1f) return false;
            sum += p;
        }
        return Math.abs(sum - 1.0) <= 0.001;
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
            return top >= MIN_HOST_MASS && (top - second) >= 0.20f;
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

    private static float maxProb(float[] p) {
        float m = 0f;
        for (float v : p) {
            if (v > m) m = v;
        }
        return m;
    }

    private String clearHostFromProbs(float[] probs) {
        if (!isValidDistribution(probs) || maxProb(probs) < MIXED_TOP1_CONF || isDistributionUncertain(probs, null)) {
            return null;
        }
        CropMass mass = cropMass(probs);
        String topHost = topClassFromProbs(probs).hostCropEnglish;
        return mass.certain() && topHost.equalsIgnoreCase(mass.host) ? topHost : null;
    }

    private void assertSameHostCrop(List<float[]> allProbs) {
        if (!hasMixedHostCrops(allProbs, null)) return;
        List<String> parts = new ArrayList<>();
        for (int i = 0; i < allProbs.size(); i++) {
            String host = clearHostFromProbs(allProbs.get(i));
            parts.add("ảnh " + (i + 1) + ": " + (host == null ? "chưa rõ loài" : hostVietnamese(host)));
        }
        throw new BusinessException(ErrorCode.MIXED_HOST_CROPS,
                "Bộ ảnh có bằng chứng thuộc nhiều loài cây (" + String.join("; ", parts)
                        + "). Chỉ gửi các góc lá của cùng một cây. Mô hình phân loại không đếm được cây trong ảnh.");
    }

    /** Chỉ so sánh bằng chứng giữa ảnh; expectedHost không được che mất sự khác loài. */
    public boolean hasMixedHostCrops(List<float[]> allProbs, String expectedHostEnglish) {
        if (allProbs == null) return false;
        Set<String> distinctHosts = new LinkedHashSet<>();
        for (float[] probs : allProbs) {
            String host = clearHostFromProbs(probs);
            if (host != null) distinctHosts.add(host);
        }
        return distinctHosts.size() > 1;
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

    /** Ranh giới runtime có thể thay thế trong unit test, không cần nạp ONNX/ApplicationContext. */
    protected float[] computeProbabilities(BufferedImage originalImage) {
        return computeProbabilitiesBatch(Collections.singletonList(originalImage)).get(0);
    }

    private List<float[]> computeProbabilitiesBatch(List<BufferedImage> images) {
        if (session == null || env == null) {
            log.error("ONNX Session chua duoc khoi tao thanh cong!");
            throw new BusinessException(ErrorCode.AI_INFERENCE_FAILED, "Mo hinh AI chua duoc khoi dong");
        }

        try {
            long started = System.nanoTime();
            List<float[]> tensors = images.size() == 1
                    ? Collections.singletonList(toNormalizedChw(images.get(0)))
                    : images.stream()
                            .map(img -> CompletableFuture.supplyAsync(() -> toNormalizedChw(img), inferenceExecutor))
                            .toList().stream()
                            .map(CompletableFuture::join)
                            .toList();

            int batchSize = tensors.size();
            int singleLen = 3 * 224 * 224;
            FloatBuffer buffer = FloatBuffer.allocate(batchSize * singleLen);
            for (float[] t : tensors) {
                buffer.put(t);
            }
            buffer.rewind();

            long[] shape = new long[]{batchSize, 3, 224, 224};
            synchronized (session) {
                try (OnnxTensor inputTensor = OnnxTensor.createTensor(env, buffer, shape)) {
                    String inputName = session.getInputNames().iterator().next();
                    try (OrtSession.Result results = session.run(Collections.singletonMap(inputName, inputTensor))) {
                        float[][] output = (float[][]) results.get(0).getValue();
                        List<float[]> allProbs = new ArrayList<>(batchSize);
                        for (int b = 0; b < batchSize; b++) {
                            allProbs.add(softmax(output[b]));
                        }
                        if (batchSize > 1) {
                            long ms = (System.nanoTime() - started) / 1_000_000;
                            log.info("Suy luan da luong + batch ({} anh) hoan tat trong {} ms", batchSize, ms);
                        }
                        return allProbs;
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

    private static float[] toNormalizedChw(BufferedImage originalImage) {
        BufferedImage img224 = originalImage;
        if (originalImage.getWidth() != 224 || originalImage.getHeight() != 224) {
            img224 = new BufferedImage(224, 224, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = img224.createGraphics();
            // Khớp nội suy bilinear của torchvision.transforms.Resize((224, 224)) khi train/export ONNX.
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            g.drawImage(originalImage, 0, 0, 224, 224, null);
            g.dispose();
        }
        float[] chw = new float[3 * 224 * 224];
        float[] mean = {0.485f, 0.456f, 0.406f};
        float[] std = {0.229f, 0.224f, 0.225f};
        int idx = 0;
        for (int c = 0; c < 3; c++) {
            for (int y = 0; y < 224; y++) {
                for (int x = 0; x < 224; x++) {
                    int rgb = img224.getRGB(x, y);
                    int val = (c == 0) ? (rgb >> 16) & 0xFF : (c == 1) ? (rgb >> 8) & 0xFF : rgb & 0xFF;
                    chw[idx++] = ((val / 255.0f) - mean[c]) / std[c];
                }
            }
        }
        return chw;
    }

    private static float[] softmax(float[] logits) {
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

    private static class PredictionScore {
        final int index;
        final float prob;

        PredictionScore(int index, float prob) {
            this.index = index;
            this.prob = prob;
        }
    }
}
