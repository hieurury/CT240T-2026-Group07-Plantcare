package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.CareLogRequest;
import com.plantcare.server.dto.response.CareLogResponse;

import java.util.List;

public interface CareLogService {
    List<CareLogResponse> getAll();

    List<CareLogResponse> getAllByCareScheduleId(Integer careScheduleId);

    CareLogResponse create(CareLogRequest request);

    CareLogResponse update(
            Integer id,
            CareLogRequest request);

    CareLogResponse getById(Integer id);

    void delete(Integer id);

}
