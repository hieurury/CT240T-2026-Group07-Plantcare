package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.CareScheduleRequest;
import com.plantcare.server.dto.response.CareScheduleResponse;

import java.util.List;

public interface CareScheduleService {
    List<CareScheduleResponse> getAll();

    CareScheduleResponse create(CareScheduleRequest request);

    CareScheduleResponse getById(Integer id);

    CareScheduleResponse update(Integer id, CareScheduleRequest request);

    void delete(Integer id);

    // timf kiem
    List<CareScheduleResponse> getAllByPlantId(Integer plantId);

}
