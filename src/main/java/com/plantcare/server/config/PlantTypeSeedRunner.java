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
import java.util.function.Consumer;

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
                if (syncSeedFields(existing, item)) {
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

    /**
     * Seed là nguồn chuẩn của 14 loại cây: ghi đè mọi trường có giá trị trong seed lên dòng đã tồn tại.
     * Trường seed để trống thì giữ nguyên giá trị trong DB. Trả về true nếu có thay đổi.
     */
    private boolean syncSeedFields(PlantType existing, PlantTypeSeedItem seedItem) {
        boolean changed = false;
        changed |= syncField(existing.getCropCode(), seedItem.getCropCode(), existing::setCropCode);
        changed |= syncField(existing.getScienificName(), seedItem.getScienificName(), existing::setScienificName);
        changed |= syncField(existing.getDescription(), seedItem.getDescription(), existing::setDescription);
        changed |= syncField(existing.getLightRequirement(), seedItem.getLightRequirement(), existing::setLightRequirement);
        changed |= syncField(existing.getWateringIntervalDay(), seedItem.getWateringIntervalDay(), existing::setWateringIntervalDay);
        changed |= syncField(existing.getSoilType(), seedItem.getSoilType(), existing::setSoilType);
        changed |= syncField(existing.getDefaultImageUrl(), seedItem.getDefaultImageUrl(), existing::setDefaultImageUrl);
        changed |= syncField(existing.getPayload(), seedItem.getPayload(), existing::setPayload);
        return changed;
    }

    private <T> boolean syncField(T current, T fromSeed, Consumer<T> setter) {
        if (fromSeed == null || Objects.equals(current, fromSeed)) {
            return false;
        }
        setter.accept(fromSeed);
        return true;
    }

    private List<PlantTypeSeedItem> readSeed() {
        try (InputStream in = seed.getInputStream()) {
            return objectMapper.readValue(in, new TypeReference<List<PlantTypeSeedItem>>() {});
        } catch (IOException e) {
            throw new UncheckedIOException("Không đọc được plant-types-seed.json", e);
        }
    }
}
