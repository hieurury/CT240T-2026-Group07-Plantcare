package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.UserPlantRequest;
import com.plantcare.server.dto.response.UserPlantResponse;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.User;
import com.plantcare.server.entity.UserPlant;
import org.springframework.stereotype.Component;

@Component
public class UserPlantMapper {

    public UserPlantResponse toResponse(UserPlant entity) {

        return UserPlantResponse.builder()
                .userId(entity.getUser().getId())
                .plantId(entity.getPlant().getId())
                .plantName(entity.getPlant().getPlantName())
                .healthStatus(entity.getHealthStatus())
                .build();
    }

    public UserPlant toEntity(UserPlantRequest request, User user, Plant plant) {
        return UserPlant.builder()
                .user(user)
                .plant(plant)
                .healthStatus(request.getHealthStatus())
                .build();
    }

    public void update(UserPlant userPlant, UserPlantRequest request) {
        userPlant.setHealthStatus(request.getHealthStatus());
    }
}
