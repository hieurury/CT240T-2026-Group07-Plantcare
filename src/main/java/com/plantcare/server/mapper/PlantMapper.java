package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.PlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.entity.Plant;
import org.springframework.stereotype.Component;

@Component
public class PlantMapper {

    public PlantResponse toResponse(Plant entity) {
        if (entity == null) {
            return null;
        }

        return PlantResponse.builder()
                .id(entity.getId())
                .plantName(entity.getPlantName())
                .plantingDate(entity.getPlantingDate())
                .location(entity.getLocation())
                .imageUrl(entity.getImageUrl())
                .notes(entity.getNotes())
                .isDeleted(entity.getIsDeleted())
                .plantTypeId(entity.getPlantTypeId())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public Plant toEntity(PlantRequest request) {

        return Plant.builder()
                .plantName(request.getPlantName())
                .plantingDate(request.getPlantingDate())
                .location(request.getLocation())
                .imageUrl(request.getImageUrl())
                .notes(request.getNotes())
                .plantTypeId(request.getPlantTypeId())
                .isDeleted(false)
                .build();
    }

    public void update(Plant entity, PlantRequest request) {
        entity.setPlantName(request.getPlantName());
        entity.setPlantingDate(request.getPlantingDate());
        entity.setLocation(request.getLocation());
        entity.setImageUrl(request.getImageUrl());
        entity.setNotes(request.getNotes());
        entity.setPlantTypeId(request.getPlantTypeId());
    }
}
