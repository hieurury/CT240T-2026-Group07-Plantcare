package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.PlantRequest;
import com.plantcare.server.dto.response.PlantResponse;

import java.util.List;

public interface PlantService {

    List<PlantResponse> getAll();

    PlantResponse getById(Integer id);

    PlantResponse create(PlantRequest request);

    PlantResponse update(Integer id, PlantRequest request);

    void delete(Integer id);
}
