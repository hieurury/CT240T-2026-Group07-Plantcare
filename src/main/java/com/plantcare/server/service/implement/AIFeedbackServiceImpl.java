package com.plantcare.server.service.implement;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.plantcare.server.dto.request.AIFeedbackRequest;
import com.plantcare.server.dto.request.VerifyFeedbackRequest;
import com.plantcare.server.dto.response.AIFeedbackResponse;
import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.AIModelFeedback;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.AIFeedbackMapper;
import com.plantcare.server.repository.AIDiagnosisHistoryRepository;
import com.plantcare.server.repository.AIModelFeedbackRepository;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.service.interfaces.AIFeedbackService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIFeedbackServiceImpl implements AIFeedbackService {

    private final AIModelFeedbackRepository feedbackRepository;
    private final AIDiagnosisHistoryRepository diagnosisHistoryRepository;
    private final DiseaseRepository diseaseRepository;
    private final AIFeedbackMapper feedbackMapper;

    @Value("${storage.local.dir:uploads/ai}")
    private String localUploadDir;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new JavaTimeModule())
            .enable(SerializationFeature.INDENT_OUTPUT);

    @Override
    @Transactional
    public AIFeedbackResponse submitFeedback(AIFeedbackRequest request) {
        AIDiagnosisHistory history = diagnosisHistoryRepository.findById(request.getDiagnosisHistoryId())
                .orElseThrow(() -> new BusinessException(ErrorCode.AI_DIAGNOSIS_NOT_FOUND));

        Optional<AIModelFeedback> existingOpt = feedbackRepository.findByAiDiagnosisHistoryId(history.getId());
        if (existingOpt.isPresent()) {
            throw new BusinessException(ErrorCode.AI_FEEDBACK_ALREADY_EXISTS);
        }

        history.setUserFeedback(request.getIsAccurate());
        diagnosisHistoryRepository.save(history);

        AIModelFeedback feedback = AIModelFeedback.builder()
                .aiDiagnosisHistory(history)
                .feedbackType(request.getFeedbackType() != null ? request.getFeedbackType() : com.plantcare.server.enums.FeedbackType.INCORRECT_DISEASE)
                .userComment(request.getUserComment())
                .isExported(false)
                .build();

        AIModelFeedback saved = feedbackRepository.save(feedback);
        log.info("Nguoi dung gui gop y cho ca chan doan ID={}: '{}'", history.getId(), request.getUserComment());

        return feedbackMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AIFeedbackResponse> getPendingFeedback(Pageable pageable) {
        Page<AIModelFeedback> pendingPage = feedbackRepository.findPendingInaccurateFeedback(pageable);
        return pendingPage.map(feedbackMapper::toResponse);
    }

    @Override
    @Transactional
    public AIFeedbackResponse verifyFeedback(Integer feedbackId, VerifyFeedbackRequest request) {
        AIModelFeedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new BusinessException(ErrorCode.AI_FEEDBACK_NOT_FOUND));

        Disease correctedDisease = diseaseRepository.findById(request.getCorrectedDiseaseId())
                .orElseThrow(() -> new BusinessException(ErrorCode.DISEASE_NOT_FOUND));

        feedback.setCorrectedDisease(correctedDisease);
        feedback.setAdminNote(request.getAdminNote());
        feedback.setIsExported(false);

        AIModelFeedback updated = feedbackRepository.save(feedback);
        log.info("Admin tham dinh phan hoi ID={}: Nhãn dung='{}', Ghi chu='{}'",
                feedbackId, correctedDisease.getCommonName(), request.getAdminNote());

        return feedbackMapper.toResponse(updated);
    }

    @Override
    @Transactional
    public byte[] exportDatasetZip() {
        List<String> classCodes = OnnxInferenceService.classCodesInModelOrder();
        Map<String, Integer> classIndex = new LinkedHashMap<>();
        for (int i = 0; i < classCodes.size(); i++) {
            classIndex.put(classCodes.get(i), i);
        }

        List<AIModelFeedback> verifiedFeedbacks = feedbackRepository.findByCorrectedDiseaseIsNotNull();
        List<AIDiagnosisHistory> completed = diagnosisHistoryRepository
                .findByDiagnosisStatusAndDiseaseIsNotNull(DiagnosisStatus.COMPLETED);

        Set<Integer> usedHistoryIds = new HashSet<>();
        LocalDateTime exportTime = LocalDateTime.now();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
             ZipOutputStream zos = new ZipOutputStream(baos)) {

            List<Map<String, Object>> annotationsList = new ArrayList<>();

            for (AIModelFeedback fb : verifiedFeedbacks) {
                AIDiagnosisHistory hist = fb.getAiDiagnosisHistory();
                if (hist == null || fb.getCorrectedDisease() == null) {
                    continue;
                }
                String label = fb.getCorrectedDisease().getDiseaseCode();
                if (!appendSample(zos, annotationsList, hist, label, "admin_verified",
                        fb.getUserComment(), fb.getAdminNote(), classIndex)) {
                    continue;
                }
                usedHistoryIds.add(hist.getId());
                fb.setIsExported(true);
                fb.setExportedAt(exportTime);
            }

            for (AIDiagnosisHistory hist : completed) {
                if (hist.getId() != null && usedHistoryIds.contains(hist.getId())) {
                    continue;
                }
                if (Boolean.FALSE.equals(hist.getUserFeedback())) {
                    continue;
                }
                if (hist.getDisease() == null || hist.getDisease().getDiseaseCode() == null) {
                    continue;
                }
                String source = Boolean.TRUE.equals(hist.getUserFeedback())
                        ? "user_confirmed"
                        : "model_prediction";
                if (!appendSample(zos, annotationsList, hist, hist.getDisease().getDiseaseCode(),
                        source, null, null, classIndex)) {
                    continue;
                }
                usedHistoryIds.add(hist.getId());
            }

            Map<String, Integer> samplesPerClass = new LinkedHashMap<>();
            for (String code : classCodes) {
                samplesPerClass.put(code, 0);
            }
            for (Map<String, Object> item : annotationsList) {
                String label = String.valueOf(item.get("label"));
                samplesPerClass.merge(label, 1, Integer::sum);
            }

            Map<String, Object> rootDataset = new LinkedHashMap<>();
            rootDataset.put("dataset_name", "PlantCare_Verified_Dataset");
            rootDataset.put("version", "1.0.0");
            rootDataset.put("exported_at", exportTime.toString());
            rootDataset.put("total_samples", annotationsList.size());
            rootDataset.put("num_classes", classCodes.size());
            rootDataset.put("input_size", List.of(224, 224));
            rootDataset.put("class_names", classCodes);
            rootDataset.put("class_index", classIndex);
            rootDataset.put("samples_per_class", samplesPerClass);
            rootDataset.put("annotations", annotationsList);

            writeZipText(zos, "dataset_annotations.json", objectMapper.writeValueAsString(rootDataset));
            writeZipText(zos, "class_index.json", objectMapper.writeValueAsString(classIndex));
            writeZipText(zos, "train.py", TRAIN_SCRIPT);
            writeZipText(zos, "README_RETRAIN.md", buildReadme(annotationsList.size()));

            zos.finish();
            feedbackRepository.saveAll(verifiedFeedbacks);

            log.info("Xuat tap du lieu thanh cong: {} mau, export time: {}", annotationsList.size(), exportTime);
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("Loi khi tao file ZIP xuat dataset: {}", e.getMessage(), e);
            throw new RuntimeException("Lỗi khi tạo tập dữ liệu xuất nén: " + e.getMessage(), e);
        }
    }

    private boolean appendSample(ZipOutputStream zos,
                                 List<Map<String, Object>> annotationsList,
                                 AIDiagnosisHistory hist,
                                 String label,
                                 String labelSource,
                                 String userComment,
                                 String adminNote,
                                 Map<String, Integer> classIndex) throws Exception {
        if (label == null || label.isBlank()) {
            return false;
        }
        byte[] imageBytes = fetchImageBytes(hist.getOriginalImageUrl());
        if (imageBytes == null || imageBytes.length == 0) {
            log.warn("Bo qua ca ID={} vi khong doc duoc anh: {}", hist.getId(), hist.getOriginalImageUrl());
            return false;
        }

        String ext = imageExtension(hist.getOriginalImageUrl());
        String imageFilename = "images/" + label + "/sample_" + hist.getId() + ext;
        ZipEntry imgEntry = new ZipEntry(imageFilename);
        zos.putNextEntry(imgEntry);
        zos.write(imageBytes);
        zos.closeEntry();

        Map<String, Object> item = new LinkedHashMap<>();
        item.put("diagnosis_history_id", hist.getId());
        item.put("image_file", imageFilename);
        item.put("label", label);
        item.put("class_index", classIndex.getOrDefault(label, -1));
        item.put("label_source", labelSource);
        item.put("original_prediction", hist.getDisease() != null ? hist.getDisease().getDiseaseCode() : null);
        item.put("original_confidence", hist.getConfidenceScore());
        item.put("user_comment", userComment);
        item.put("admin_note", adminNote);
        if (hist.getCreatedAt() != null) {
            item.put("created_at", hist.getCreatedAt().toString());
        }
        annotationsList.add(item);
        return true;
    }

    private static void writeZipText(ZipOutputStream zos, String name, String content) throws Exception {
        ZipEntry entry = new ZipEntry(name);
        zos.putNextEntry(entry);
        zos.write(content.getBytes(StandardCharsets.UTF_8));
        zos.closeEntry();
    }

    private static String imageExtension(String imageUrl) {
        if (imageUrl == null) {
            return ".jpg";
        }
        String path = imageUrl;
        int query = path.indexOf('?');
        if (query >= 0) {
            path = path.substring(0, query);
        }
        int dot = path.lastIndexOf('.');
        int slash = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'));
        if (dot > slash && dot >= 0) {
            String ext = path.substring(dot).toLowerCase(Locale.ROOT);
            if (ext.matches("\\.(jpg|jpeg|png|webp|bmp|gif)")) {
                return ext;
            }
        }
        return ".jpg";
    }

    private byte[] fetchImageBytes(String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) {
            return null;
        }

        String trimmed = imageUrl.trim();
        List<Path> candidates = new ArrayList<>();

        if (trimmed.startsWith("/uploads/") || trimmed.startsWith("uploads/")) {
            String relative = trimmed.startsWith("/") ? trimmed.substring(1) : trimmed;
            candidates.add(Path.of(relative));
            candidates.add(Path.of(relative).toAbsolutePath());
            String filename = Path.of(relative).getFileName().toString();
            candidates.add(Path.of(localUploadDir).resolve(filename));
            candidates.add(Path.of(localUploadDir).toAbsolutePath().resolve(filename));
        } else if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
            candidates.add(Path.of(trimmed));
            candidates.add(Path.of(localUploadDir).resolve(trimmed));
        }

        for (Path candidate : candidates) {
            try {
                if (Files.isRegularFile(candidate)) {
                    return Files.readAllBytes(candidate);
                }
            } catch (Exception e) {
                log.warn("Khong the doc file local {}: {}", candidate, e.getMessage());
            }
        }

        if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            try {
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(trimmed))
                        .timeout(Duration.ofSeconds(10))
                        .GET()
                        .build();

                HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());
                if (response.statusCode() == 200) {
                    return response.body();
                }
            } catch (Exception e) {
                log.warn("Khong the tai anh tu URL {}: {}", trimmed, e.getMessage());
            }
        }

        return null;
    }

    private static String buildReadme(int totalSamples) {
        return """
                # PlantCare Retraining Dataset

                Dataset ảnh thật từ hệ thống PlantCare, đóng gói theo ImageFolder để fine-tune MobileNetV2 (38 lớp PlantVillage) rồi xuất lại `model.onnx`.

                ## Cấu trúc

                ```
                images/<disease_code>/sample_<id>.<ext>
                dataset_annotations.json
                class_index.json
                train.py
                README_RETRAIN.md
                ```

                - `images/`: mỗi thư mục con là đúng một nhãn `disease_code` (thứ tự 38 lớp nằm trong `class_index.json`).
                - `dataset_annotations.json`: metadata từng mẫu (`label`, `class_index`, `label_source`).
                - `label_source`: `admin_verified` (ưu tiên) | `user_confirmed` | `model_prediction`.
                - Số mẫu trong lần xuất này: %d

                Ca người dùng báo sai nhưng admin chưa thẩm định **không** được đưa vào.

                ## Fine-tune trên Google Colab / Kaggle

                1. Tải ZIP này lên Drive hoặc upload trực tiếp.
                2. Giải nén, mở notebook GPU.
                3. Chạy:

                ```bash
                pip install torch torchvision onnx
                python train.py --data_dir . --epochs 8 --batch_size 16 --output model.onnx
                ```

                4. Thay file `src/main/resources/models/model.onnx` bằng `model.onnx` vừa xuất, rồi rebuild server.

                `train.py` giữ **đúng 38 đầu ra** theo `class_index.json` để không lệch nhãn với `OnnxInferenceService`.
                """.formatted(totalSamples);
    }

    private static final String TRAIN_SCRIPT = """
            #!/usr/bin/env python3
            \"\"\"Fine-tune MobileNetV2 (38 lop PlantVillage) va xuat model.onnx.\"\"\"
            import argparse
            import json
            from pathlib import Path

            import torch
            import torch.nn as nn
            from torch.utils.data import DataLoader, Dataset
            from torchvision import models, transforms
            from PIL import Image


            class AnnotationDataset(Dataset):
                def __init__(self, root: Path, annotations: list, class_index: dict, transform):
                    self.root = root
                    self.items = [
                        a for a in annotations
                        if (root / a["image_file"]).is_file() and a.get("label") in class_index
                    ]
                    self.class_index = class_index
                    self.transform = transform

                def __len__(self):
                    return len(self.items)

                def __getitem__(self, idx):
                    item = self.items[idx]
                    img = Image.open(self.root / item["image_file"]).convert("RGB")
                    label = self.class_index[item["label"]]
                    return self.transform(img), label


            def main():
                parser = argparse.ArgumentParser()
                parser.add_argument("--data_dir", default=".")
                parser.add_argument("--epochs", type=int, default=8)
                parser.add_argument("--batch_size", type=int, default=16)
                parser.add_argument("--lr", type=float, default=1e-4)
                parser.add_argument("--output", default="model.onnx")
                args = parser.parse_args()

                root = Path(args.data_dir)
                with open(root / "dataset_annotations.json", encoding="utf-8") as f:
                    meta = json.load(f)
                class_index = meta["class_index"]
                num_classes = meta.get("num_classes", len(class_index))

                transform = transforms.Compose([
                    transforms.Resize((224, 224)),
                    transforms.ToTensor(),
                    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
                ])
                dataset = AnnotationDataset(root, meta["annotations"], class_index, transform)
                if len(dataset) == 0:
                    raise SystemExit("Dataset rong: khong co anh hop le de train.")

                loader = DataLoader(dataset, batch_size=args.batch_size, shuffle=True, num_workers=0)
                device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

                model = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.IMAGENET1K_V1)
                model.classifier[1] = nn.Linear(model.last_channel, num_classes)
                model.to(device)
                model.train()

                criterion = nn.CrossEntropyLoss()
                optimizer = torch.optim.Adam(model.parameters(), lr=args.lr)

                for epoch in range(args.epochs):
                    running = 0.0
                    correct = 0
                    total = 0
                    for images, labels in loader:
                        images, labels = images.to(device), labels.to(device)
                        optimizer.zero_grad()
                        logits = model(images)
                        loss = criterion(logits, labels)
                        loss.backward()
                        optimizer.step()
                        running += loss.item() * images.size(0)
                        correct += (logits.argmax(1) == labels).sum().item()
                        total += labels.size(0)
                    print(f"epoch {epoch + 1}/{args.epochs} loss={running / total:.4f} acc={correct / total:.4f}")

                model.eval()
                dummy = torch.randn(1, 3, 224, 224, device=device)
                torch.onnx.export(
                    model,
                    dummy,
                    args.output,
                    input_names=["input"],
                    output_names=["logits"],
                    opset_version=12,
                    dynamic_axes={"input": {0: "batch"}, "logits": {0: "batch"}},
                )
                print(f"Da xuat ONNX: {args.output}")


            if __name__ == "__main__":
                main()
            """;
}
