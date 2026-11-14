package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.DiseaseRequest;
import com.plantcare.server.dto.response.DiseaseResponse;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.enums.SeverityLevel;
import org.springframework.stereotype.Component;

@Component
public class DiseaseMapper {

    public Disease toEntity(DiseaseRequest request) {
        Disease entity = new Disease();

        entity.setDiseaseCode(request.getDiseaseCode());
        entity.setCommonName(request.getCommonName());
        entity.setScientificName(request.getScientificName());
        entity.setSymptoms(request.getSymptoms());
        entity.setPathogenType(request.getPathogenType());
        entity.setTreatmentProtocol(request.getTreatmentProtocol());
        entity.setSampleImageUrl(request.getSampleImageUrl());
        entity.setSeverityLevel(SeverityLevel.valueOf(request.getSeverityLevel()));
        entity.setShowInGuide(request.getShowInGuide() == null || request.getShowInGuide());

        return entity;
    }

    public DiseaseResponse toResponse(Disease entity) {
         return new DiseaseResponse(
                entity.getId(),
                entity.getDiseaseCode(),
                entity.getCommonName(),
                entity.getScientificName(),
                entity.getSymptoms(),
                entity.getPathogenType(),
                entity.getTreatmentProtocol(),
                entity.getSampleImageUrl(),
                entity.getSeverityLevel().name(),
                entity.getDetail()
         );
    }

    public void update(Disease entity, DiseaseRequest request) {

        entity.setDiseaseCode(request.getDiseaseCode());
        entity.setCommonName(request.getCommonName());
        entity.setScientificName(request.getScientificName());
        entity.setSymptoms(request.getSymptoms());
        entity.setPathogenType(request.getPathogenType());
        entity.setTreatmentProtocol(request.getTreatmentProtocol());
        entity.setSampleImageUrl(request.getSampleImageUrl());
        entity.setSeverityLevel(SeverityLevel.valueOf(request.getSeverityLevel()));
        if (request.getShowInGuide() != null) {
            entity.setShowInGuide(request.getShowInGuide());
        }

    }
}
