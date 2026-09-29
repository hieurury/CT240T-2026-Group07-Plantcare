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

        java.util.List<Integer> userIds = (entity.getUsers() != null)
                ? entity.getUsers().stream().map(com.plantcare.server.entity.User::getId).toList()
                : java.util.Collections.emptyList();

        Integer primaryUserId = userIds.isEmpty() ? null : userIds.get(0);

        return PlantResponse.builder()
                .id(entity.getId())
                .plantName(entity.getPlant_name())
                .plantingDate(entity.getPlanting_date())
                .location(entity.getLocation())
                .imageUrl(entity.getImage_url())
                .notes(entity.getNotes())
                .isDeleted(entity.getIs_deleted())
                .plantTypeId(entity.getPlant_type_id())
                .userId(primaryUserId)
                .userIds(userIds)
                .createdAt(entity.getCreated_at())
                .build();
    }

    public Plant toEntity(PlantRequest request) {
        if (request == null) {
            return null;
        }

        return Plant.builder()
                .plant_name(request.getPlantName())
                .planting_date(request.getPlantingDate())
                .location(request.getLocation())
                .image_url(request.getImageUrl())
                .notes(request.getNotes())
                .plant_type_id(request.getPlantTypeId())
                .is_deleted(false)
                .build();
    }

    public void update(Plant entity, PlantRequest request) {
        if (entity == null || request == null) {
            return;
        }

        entity.setPlant_name(request.getPlantName());
        entity.setPlanting_date(request.getPlantingDate());
        entity.setLocation(request.getLocation());
        entity.setImage_url(request.getImageUrl());
        entity.setNotes(request.getNotes());
        if (request.getPlantTypeId() != null) {
            entity.setPlant_type_id(request.getPlantTypeId());
        }
    }
}
