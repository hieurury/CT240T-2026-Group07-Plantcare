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
        private String commonName;
        private String scienificName;
        private String description;
        private String lightRequirement;
        private Integer wateringIntervalDay;
        private String soilType;
        private String defaultImageUrl;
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

        for (PlantTypeSeedItem item : seedItems) {
            if (!Boolean.TRUE.equals(plantTypeRepository.existsByCommonName(item.getCommonName()))) {
                PlantType entity = PlantType.builder()
                        .commonName(item.getCommonName())
                        .scienificName(item.getScienificName())
                        .description(item.getDescription())
                        .lightRequirement(item.getLightRequirement())
                        .wateringIntervalDay(item.getWateringIntervalDay())
                        .soilType(item.getSoilType())
                        .defaultImageUrl(item.getDefaultImageUrl())
                        .build();
                plantTypeRepository.save(entity);
                inserted++;
            }
        }

        if (inserted > 0) {
            log.info("Đã nạp mới {} loại cây vào bảng plant_types từ plant-types-seed.json", inserted);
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
