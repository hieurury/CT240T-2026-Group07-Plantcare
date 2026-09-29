package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.PlantTypeRequest;
import com.plantcare.server.dto.response.PlantTypeResponse;

import java.util.List;

public interface PlantTypeService {

    List<PlantTypeResponse> getAll();

    PlantTypeResponse getById(Integer id);

    PlantTypeResponse create(PlantTypeRequest request);

    PlantTypeResponse update(Integer id, PlantTypeRequest request);

    void delete(Integer id);
}
