package com.plantcare.server.mapper;

import com.plantcare.server.dto.response.UserPlantResponse;
import com.plantcare.server.entity.UserPlant;
import org.springframework.stereotype.Component;

@Component
public class UserPlantMapper {

    public UserPlantResponse toResponse(UserPlant entity) {

        return UserPlantResponse.builder()
                .userId(entity.getUser().getId())
                .plantId(entity.getPlant().getId())
                .plantName(entity.getPlant().getPlantName())
                .build();
    }
}
