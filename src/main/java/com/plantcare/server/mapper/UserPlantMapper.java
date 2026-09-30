package com.plantcare.server.mapper;

import com.plantcare.server.dto.response.UserPlantResponse;
import com.plantcare.server.entity.UserPlant;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserPlantMapper {

    private final PlantMapper plantMapper;

    public UserPlantResponse toResponse(UserPlant entity) {

        return UserPlantResponse.builder()
                .userId(entity.getUser().getId())
                .userFullName(entity.getUser().getFullName())
                .userEmail(entity.getUser().getEmail())
                .plantId(entity.getPlant().getId())
                .plantName(entity.getPlant().getPlantName())
                .plant(plantMapper.toResponse(entity.getPlant()))
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
