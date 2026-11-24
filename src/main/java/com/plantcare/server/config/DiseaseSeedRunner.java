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
import java.util.Objects;
import java.util.Optional;

/**
 * Đồng bộ đủ 38 lớp PlantVillage (model.onnx) từ diseases-seed.json vào bảng diseases.
 * Gộp alias mã 2/3 dấu gạch dưới (Tomato__healthy ↔ Tomato___healthy).
 */
@Slf4j
@Component
@Order(2)
public class DiseaseSeedRunner implements ApplicationRunner {

    public static final String SAMPLE_IMAGE_BASE =
            "https://bqkurddcpedlfgndwczi.supabase.co/storage/v1/object/public/avatars/diseases/";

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
            if (item.getSampleImageUrl() == null || item.getSampleImageUrl().isBlank()) {
                item.setSampleImageUrl(SAMPLE_IMAGE_BASE + item.getDiseaseCode() + ".jpg");
            }
            SeverityLevel severity = item.getSeverityLevel() != null
                    ? SeverityLevel.valueOf(item.getSeverityLevel())
                    : SeverityLevel.MEDIUM;

            Optional<Disease> existingOpt = findByCodeOrAlias(item.getDiseaseCode());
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
                if (applySeed(existing, item, severity)) {
                    diseaseRepository.save(existing);
                    updated++;
                }
            }
        }

        log.info("Đã đồng bộ {} bệnh/trạng thái PlantVillage từ diseases-seed.json (Thêm mới: {}, Cập nhật: {})",
                seedItems.size(), inserted, updated);
    }

    public Optional<Disease> findByCodeOrAlias(String code) {
        if (code == null || code.isBlank()) {
            return Optional.empty();
        }
        Optional<Disease> exact = diseaseRepository.findByDiseaseCode(code);
        if (exact.isPresent()) {
            return exact;
        }
        if (code.contains("___")) {
            return diseaseRepository.findByDiseaseCode(code.replace("___", "__"));
        }
        if (code.contains("__") && !code.contains("___")) {
            return diseaseRepository.findByDiseaseCode(code.replace("__", "___"));
        }
        return Optional.empty();
    }

    private boolean applySeed(Disease existing, DiseaseSeedItem item, SeverityLevel severity) {
        boolean changed = false;
        if (!item.getDiseaseCode().equals(existing.getDiseaseCode())) {
            existing.setDiseaseCode(item.getDiseaseCode());
            changed = true;
        }
        if (!Objects.equals(item.getCommonName(), existing.getCommonName())) {
            existing.setCommonName(item.getCommonName());
            changed = true;
        }
        if (!Objects.equals(item.getScientificName(), existing.getScientificName())) {
            existing.setScientificName(item.getScientificName());
            changed = true;
        }
        if (item.getSymptoms() != null && !item.getSymptoms().equals(existing.getSymptoms())) {
            existing.setSymptoms(item.getSymptoms());
            changed = true;
        }
        if (item.getPathogenType() != null && !item.getPathogenType().equals(existing.getPathogenType())) {
            existing.setPathogenType(item.getPathogenType());
            changed = true;
        }
        if (severity != existing.getSeverityLevel()) {
            existing.setSeverityLevel(severity);
            changed = true;
        }
        if (item.getTreatmentProtocol() != null
                && !item.getTreatmentProtocol().equals(existing.getTreatmentProtocol())) {
            existing.setTreatmentProtocol(item.getTreatmentProtocol());
            changed = true;
        }
        if (item.getSampleImageUrl() != null
                && !item.getSampleImageUrl().equals(existing.getSampleImageUrl())) {
            existing.setSampleImageUrl(item.getSampleImageUrl());
            changed = true;
        }
        Boolean show = item.getShowInGuide() != null ? item.getShowInGuide() : Boolean.TRUE;
        if (!show.equals(existing.getShowInGuide())) {
            existing.setShowInGuide(show);
            changed = true;
        }
        if (item.getDetail() != null) {
            existing.setDetail(item.getDetail());
            changed = true;
        }
        return changed;
    }

    private List<DiseaseSeedItem> readSeed() {
        try (InputStream in = seed.getInputStream()) {
            return objectMapper.readValue(in, new TypeReference<List<DiseaseSeedItem>>() {});
        } catch (IOException e) {
            throw new UncheckedIOException("Không đọc được diseases-seed.json", e);
        }
    }
}
