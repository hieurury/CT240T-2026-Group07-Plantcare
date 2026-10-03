package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.DiseaseRequest;
import com.plantcare.server.dto.response.DiseaseResponse;
import com.plantcare.server.enums.SeverityLevel;

import java.util.List;

public interface DiseaseService {
    List<DiseaseResponse> getAll();

    DiseaseResponse getByDiseaseCode(String diseaseCode);

    DiseaseResponse create(DiseaseRequest request);

    DiseaseResponse update(
        String diseaseCode,
        DiseaseRequest request
    );

    List<DiseaseResponse> getAllBySeverityLevel(SeverityLevel severityLevel);
}
