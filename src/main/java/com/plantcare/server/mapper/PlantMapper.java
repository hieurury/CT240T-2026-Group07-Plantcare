package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.PlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.PlantType;
import org.springframework.stereotype.Component;

@Component
public class PlantMapper {

    public PlantResponse toResponse(Plant entity) {
        Integer plantTypeId = entity.getPlantType() != null ? entity.getPlantType().getId() : null;

        return PlantResponse.builder()
                .id(entity.getId())
                .plantName(entity.getPlantName())
                .plantingDate(entity.getPlantingDate())
                .location(entity.getLocation())
                .imageUrl(entity.getImageUrl())
                .notes(entity.getNotes())
                .isDeleted(entity.getIsDeleted())
                .plantTypeId(plantTypeId)
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public Plant toEntity(PlantRequest request) {
        return toEntity(request, null);
    }

    public Plant toEntity(PlantRequest request, PlantType plantType) {
        Plant entity = Plant.builder()
                .plantName(request.getPlantName())
                .plantingDate(request.getPlantingDate())
                .location(request.getLocation())
                .imageUrl(request.getImageUrl())
                .notes(request.getNotes())
                .plantType(plantType)
                .isDeleted(false)
                .build();

        return entity;
    }

    public void update(Plant entity, PlantRequest request) {
        update(entity, request, null);
    }

    public void update(Plant entity, PlantRequest request, PlantType plantType) {
        entity.setPlantName(request.getPlantName());
        entity.setPlantingDate(request.getPlantingDate());
        entity.setLocation(request.getLocation());
        entity.setImageUrl(request.getImageUrl());
        entity.setNotes(request.getNotes());
        entity.setPlantType(plantType);
    }
}
