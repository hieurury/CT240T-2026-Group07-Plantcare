package com.plantcare.server.mapper;

import com.plantcare.server.dto.response.AIDiagnosisHistoryResponse;
import com.plantcare.server.dto.response.DiagnosisResponse;
import com.plantcare.server.entity.AIDiagnosisHistory;
import org.springframework.stereotype.Component;

@Component
public class AIDiagnosisMapper {

    public DiagnosisResponse toResponse(AIDiagnosisHistory entity) {
        if (entity == null) {
            return null;
        }

        DiagnosisResponse.DiagnosisResponseBuilder builder = DiagnosisResponse.builder()
                .historyId(entity.getId())
                .originalImageUrl(entity.getOriginalImageUrl())
                .thumbnailUrl(entity.getThumbnailUrl())
                .confidenceScore(entity.getConfidenceScore())
                .leafDetected(entity.getLeafDetected())
                .diagnosisStatus(entity.getDiagnosisStatus())
                .createdAt(entity.getCreatedAt());

        if (entity.getDisease() != null) {
            builder.diseaseId(entity.getDisease().getId())
                   .diseaseCode(entity.getDisease().getDiseaseCode())
                   .commonName(entity.getDisease().getCommonName())
                   .scientificName(entity.getDisease().getScientificName())
                   .symptoms(entity.getDisease().getSymptoms())
                   .treatmentProtocol(entity.getDisease().getTreatmentProtocol())
                   .severityLevel(entity.getDisease().getSeverityLevel());
        }

        if (entity.getPlant() != null) {
            builder.plantId(entity.getPlant().getId())
                   .plantName(entity.getPlant().getPlantName());
            if (entity.getPlant().getPlantType() != null && entity.getPlant().getPlantType().getPayload() != null) {
                builder.carePayload(entity.getPlant().getPlantType().getPayload());
            }
        }

        return builder.build();
    }

    public AIDiagnosisHistoryResponse toHistoryResponse(AIDiagnosisHistory entity) {
        if (entity == null) {
            return null;
        }

        AIDiagnosisHistoryResponse.AIDiagnosisHistoryResponseBuilder builder = AIDiagnosisHistoryResponse.builder()
                .diagnosisStatus(entity.getDiagnosisStatus())
                .id(entity.getId())
                .originalImageUrl(entity.getOriginalImageUrl())
                .thumbnailUrl(entity.getThumbnailUrl())
                .confidenceScore(entity.getConfidenceScore())
                .leafDetected(entity.getLeafDetected())
                .userFeedback(entity.getUserFeedback())
                .createdAt(entity.getCreatedAt());

        if (entity.getDisease() != null) {
            builder.diseaseId(entity.getDisease().getId())
                   .diseaseCode(entity.getDisease().getDiseaseCode())
                   .commonName(entity.getDisease().getCommonName())
                   .severityLevel(entity.getDisease().getSeverityLevel());
        }

        if (entity.getPlant() != null) {
            builder.plantId(entity.getPlant().getId())
                   .plantName(entity.getPlant().getPlantName());
        }

        return builder.build();
    }
}
