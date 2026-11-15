package com.plantcare.server.config;

import com.plantcare.server.entity.PlantType;
import com.plantcare.server.repository.PlantTypeRepository;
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
 * Nạp danh mục 14 loại cây trồng chuẩn của dự án từ plant-types-seed.json vào bảng plant_types.
 */
@Slf4j
@Component
@Order(1)
public class PlantTypeSeedRunner implements ApplicationRunner {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PlantTypeSeedItem {
        private String cropCode;
        private String commonName;
        private String scienificName;
        private String description;
        private String lightRequirement;
        private Integer wateringIntervalDay;
        private String soilType;
        private String defaultImageUrl;
        private Map<String, Object> payload;
    }

    private final PlantTypeRepository plantTypeRepository;
    private final ObjectMapper objectMapper;
    private final Resource seed;

    public PlantTypeSeedRunner(
        PlantTypeRepository plantTypeRepository,
        ObjectMapper objectMapper,
        @Value("classpath:plant-types-seed.json") Resource seed
    ) {
        this.plantTypeRepository = plantTypeRepository;
        this.objectMapper = objectMapper;
        this.seed = seed;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!seed.exists()) {
            log.warn("Không tìm thấy file plant-types-seed.json, bỏ qua nạp loại cây");
            return;
        }

        List<PlantTypeSeedItem> seedItems = readSeed();
        int inserted = 0;
        int updated = 0;

        for (PlantTypeSeedItem item : seedItems) {
            Optional<PlantType> existingOpt = plantTypeRepository.findByCommonName(item.getCommonName());
            if (existingOpt.isEmpty()) {
                PlantType entity = PlantType.builder()
                        .cropCode(item.getCropCode())
                        .commonName(item.getCommonName())
                        .scienificName(item.getScienificName())
                        .description(item.getDescription())
                        .lightRequirement(item.getLightRequirement())
                        .wateringIntervalDay(item.getWateringIntervalDay())
                        .soilType(item.getSoilType())
                        .defaultImageUrl(item.getDefaultImageUrl())
                        .payload(item.getPayload())
                        .build();
                plantTypeRepository.save(entity);
                inserted++;
            } else {
                PlantType existing = existingOpt.get();
                boolean changed = false;
                if (item.getCropCode() != null && !Objects.equals(existing.getCropCode(), item.getCropCode())) {
                    existing.setCropCode(item.getCropCode());
                    changed = true;
                }
                if (item.getPayload() != null && !Objects.equals(existing.getPayload(), item.getPayload())) {
                    existing.setPayload(item.getPayload());
                    changed = true;
                }
                if (changed) {
                    plantTypeRepository.save(existing);
                    updated++;
                }
            }
        }

        if (inserted > 0 || updated > 0) {
            log.info("Đã đồng bộ {} loại cây vào bảng plant_types (Thêm mới: {}, Cập nhật: {})",
                    inserted + updated, inserted, updated);
        } else {
            log.info("Bảng plant_types đã có đầy đủ dữ liệu ({} loại cây)", plantTypeRepository.count());
        }
    }

    private List<PlantTypeSeedItem> readSeed() {
        try (InputStream in = seed.getInputStream()) {
            return objectMapper.readValue(in, new TypeReference<List<PlantTypeSeedItem>>() {});
        } catch (IOException e) {
            throw new UncheckedIOException("Không đọc được plant-types-seed.json", e);
        }
    }
}
