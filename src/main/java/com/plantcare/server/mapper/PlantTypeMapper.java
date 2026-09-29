package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.PlantTypeRequest;
import com.plantcare.server.dto.response.PlantTypeResponse;
import com.plantcare.server.entity.PlantType;
import org.springframework.stereotype.Component;

@Component
public class PlantTypeMapper {

    public PlantTypeResponse toResponse(PlantType entity) {
        if (entity == null) {
            return null;
        }

        return PlantTypeResponse.builder()
                .id(entity.getId())
                .commonName(entity.getCommon_name())
                .scienificName(entity.getScienific_name())
                .description(entity.getDescription())
                .lightRequirement(entity.getLight_requirement())
                .wateringIntervalDay(entity.getWatering_interval_day())
                .soilType(entity.getSoil_type())
                .defaultImageUrl(entity.getDefault_image_url())
                .createdAt(entity.getCreated_at())
                .updatedAt(entity.getUpdated_at())
                .build();
    }

    public PlantType toEntity(PlantTypeRequest request) {
        if (request == null) {
            return null;
        }

        return PlantType.builder()
                .common_name(request.getCommonName())
                .scienific_name(request.getScienificName())
                .description(request.getDescription())
                .light_requirement(request.getLightRequirement())
                .watering_interval_day(request.getWateringIntervalDay())
                .soil_type(request.getSoilType())
                .default_image_url(request.getDefaultImageUrl())
                .build();
    }

    public void update(PlantType entity, PlantTypeRequest request) {
        if (entity == null || request == null) {
            return;
        }

        entity.setCommon_name(request.getCommonName());
        entity.setScienific_name(request.getScienificName());
        entity.setDescription(request.getDescription());
        entity.setLight_requirement(request.getLightRequirement());
        entity.setWatering_interval_day(request.getWateringIntervalDay());
        entity.setSoil_type(request.getSoilType());
        entity.setDefault_image_url(request.getDefaultImageUrl());
    }
}
