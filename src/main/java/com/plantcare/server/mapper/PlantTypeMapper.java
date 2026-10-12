package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.PlantTypeRequest;
import com.plantcare.server.dto.response.PlantTypeResponse;
import com.plantcare.server.entity.PlantType;
import org.springframework.stereotype.Component;

@Component
public class PlantTypeMapper {

    public PlantTypeResponse toResponse(PlantType entity) {

        return PlantTypeResponse.builder()
                .id(entity.getId())
                .commonName(entity.getCommonName())
                .scienificName(entity.getScienificName())
                .description(entity.getDescription())
                .lightRequirement(entity.getLightRequirement())
                .wateringIntervalDay(entity.getWateringIntervalDay())
                .soilType(entity.getSoilType())
                .defaultImageUrl(entity.getDefaultImageUrl())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public PlantType toEntity(PlantTypeRequest request, String defaultImageUrl) {

        return PlantType.builder()
                .commonName(request.getCommonName())
                .scienificName(request.getScienificName())
                .description(request.getDescription())
                .lightRequirement(request.getLightRequirement())
                .wateringIntervalDay(request.getWateringIntervalDay())
                .soilType(request.getSoilType())
                .defaultImageUrl(defaultImageUrl)
                .build();
    }

    public void update(PlantType entity, PlantTypeRequest request, String defaultImageUrl) {

        entity.setCommonName(request.getCommonName());
        entity.setScienificName(request.getScienificName());
        entity.setDescription(request.getDescription());
        entity.setLightRequirement(request.getLightRequirement());
        entity.setWateringIntervalDay(request.getWateringIntervalDay());
        entity.setSoilType(request.getSoilType());
        entity.setDefaultImageUrl(defaultImageUrl);
    }
}
