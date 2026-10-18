package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.UserPlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.dto.response.UserPlantResponse;

import java.util.List;

public interface UserPlantService {

    List<UserPlantResponse> getAll();

    UserPlantResponse getById(Integer userId, Integer plantId);

    List<UserPlantResponse> getAllByUserId(Integer userId);

    List<PlantResponse> getAllPlantByUserId(Integer userId);

    List<PlantResponse> getMyPlants();

    List<UserPlantResponse> getByPlantId(Integer plantId);

    UserPlantResponse create(UserPlantRequest request);

    UserPlantResponse update(UserPlantRequest request);

    void delete(UserPlantRequest request);
}
