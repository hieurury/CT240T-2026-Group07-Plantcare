package com.plantcare.server.mapper;

import com.plantcare.server.dto.response.AdminDiagnosisResponse;
import com.plantcare.server.entity.AIDiagnosisHistory;
import org.springframework.stereotype.Component;

@Component
public class AdminDiagnosisMapper {

    public AdminDiagnosisResponse toResponse(AIDiagnosisHistory entity) {
        if (entity == null) {
            return null;
        }

        AdminDiagnosisResponse.AdminDiagnosisResponseBuilder builder = AdminDiagnosisResponse.builder()
                .id(entity.getId())
                .createdAt(entity.getCreatedAt())
                .originalImageUrl(entity.getOriginalImageUrl())
                .thumbnailUrl(entity.getThumbnailUrl() != null ? entity.getThumbnailUrl() : entity.getOriginalImageUrl())
                .confidenceScore(entity.getConfidenceScore())
                .diagnosisStatus(entity.getDiagnosisStatus())
                .userFeedback(entity.getUserFeedback());

        if (entity.getUser() != null) {
            builder.userId(entity.getUser().getId())
                   .userFullName(entity.getUser().getFullName())
                   .userEmail(entity.getUser().getEmail());
        }

        if (entity.getPlant() != null) {
            builder.plantId(entity.getPlant().getId())
                   .plantName(entity.getPlant().getPlantName())
                   .plantLocation(entity.getPlant().getLocation());
        }

        if (entity.getDisease() != null) {
            builder.diseaseCode(entity.getDisease().getDiseaseCode())
                   .diseaseName(entity.getDisease().getCommonName());
        }

        return builder.build();
    }
}
