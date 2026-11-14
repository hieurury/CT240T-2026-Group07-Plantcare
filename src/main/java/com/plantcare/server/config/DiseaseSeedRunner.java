package com.plantcare.server.config;

import com.plantcare.server.entity.Disease;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.repository.DiseaseRepository;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Nạp và đồng bộ 38 trạng thái/bệnh lý chuẩn của mô hình ONNX MobileNetV2
 * từ file diseases-seed.json vào bảng diseases.
 */
@Slf4j
@Component
@Order(2)
public class DiseaseSeedRunner implements ApplicationRunner {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DiseaseSeedItem {
        private String diseaseCode;
        private String commonName;
        private String scientificName;
        private String symptoms;
        private String pathogenType;
        private String severityLevel;
        private String treatmentProtocol;
        private String sampleImageUrl;
        private Boolean showInGuide;
        private Map<String, Object> detail;
    }

    private final DiseaseRepository diseaseRepository;
    private final ObjectMapper objectMapper;
    private final Resource seed;

    public DiseaseSeedRunner(
        DiseaseRepository diseaseRepository,
        ObjectMapper objectMapper,
        @Value("classpath:diseases-seed.json") Resource seed
    ) {
        this.diseaseRepository = diseaseRepository;
        this.objectMapper = objectMapper;
        this.seed = seed;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!seed.exists()) {
            log.warn("Không tìm thấy file diseases-seed.json, bỏ qua nạp bệnh lý");
            return;
        }

        List<DiseaseSeedItem> seedItems = readSeed();
        int inserted = 0;
        int updated = 0;

        for (DiseaseSeedItem item : seedItems) {
            Optional<Disease> existingOpt = diseaseRepository.findByDiseaseCode(item.getDiseaseCode());
            SeverityLevel severity = item.getSeverityLevel() != null
                    ? SeverityLevel.valueOf(item.getSeverityLevel())
                    : SeverityLevel.MEDIUM;

            if (existingOpt.isEmpty()) {
                Disease entity = Disease.builder()
                        .diseaseCode(item.getDiseaseCode())
                        .commonName(item.getCommonName())
                        .scientificName(item.getScientificName())
                        .symptoms(item.getSymptoms())
                        .pathogenType(item.getPathogenType())
                        .severityLevel(severity)
                        .treatmentProtocol(item.getTreatmentProtocol())
                        .sampleImageUrl(item.getSampleImageUrl())
                        .showInGuide(item.getShowInGuide() != null ? item.getShowInGuide() : true)
                        .detail(item.getDetail())
                        .build();
                diseaseRepository.save(entity);
                inserted++;
            } else {
                Disease existing = existingOpt.get();
                boolean changed = false;

                if (existing.getDetail() == null && item.getDetail() != null) {
                    existing.setDetail(item.getDetail());
                    changed = true;
                }
                if ((existing.getTreatmentProtocol() == null || existing.getTreatmentProtocol().isBlank()) && item.getTreatmentProtocol() != null) {
                    existing.setTreatmentProtocol(item.getTreatmentProtocol());
                    changed = true;
                }
                if ((existing.getSymptoms() == null || existing.getSymptoms().isBlank()) && item.getSymptoms() != null) {
                    existing.setSymptoms(item.getSymptoms());
                    changed = true;
                }
                if ((existing.getSampleImageUrl() == null || existing.getSampleImageUrl().isBlank()) && item.getSampleImageUrl() != null) {
                    existing.setSampleImageUrl(item.getSampleImageUrl());
                    changed = true;
                }
                if (item.getShowInGuide() != null && !item.getShowInGuide().equals(existing.getShowInGuide())) {
                    existing.setShowInGuide(item.getShowInGuide());
                    changed = true;
                }

                if (changed) {
                    diseaseRepository.save(existing);
                    updated++;
                }
            }
        }

        log.info("Đã đồng bộ {} bệnh/trạng thái từ diseases-seed.json (Thêm mới: {}, Cập nhật: {})",
                seedItems.size(), inserted, updated);
    }

    private List<DiseaseSeedItem> readSeed() {
        try (InputStream in = seed.getInputStream()) {
            return objectMapper.readValue(in, new TypeReference<List<DiseaseSeedItem>>() {});
        } catch (IOException e) {
            throw new UncheckedIOException("Không đọc được diseases-seed.json", e);
        }
    }
}
