package com.plantcare.server.mapper;

import com.plantcare.server.dto.response.AIFeedbackResponse;
import com.plantcare.server.entity.AIModelFeedback;
import org.springframework.stereotype.Component;

@Component
public class AIFeedbackMapper {

    public AIFeedbackResponse toResponse(AIModelFeedback entity) {
        if (entity == null) {
            return null;
        }

        AIFeedbackResponse.AIFeedbackResponseBuilder builder = AIFeedbackResponse.builder()
                .id(entity.getId())
                .feedbackType(entity.getFeedbackType())
                .userComment(entity.getUserComment())
                .adminNote(entity.getAdminNote())
                .isExported(entity.getIsExported())
                .createdAt(entity.getCreatedAt())
                .exportedAt(entity.getExportedAt());

        if (entity.getAiDiagnosisHistory() != null) {
            builder.diagnosisHistoryId(entity.getAiDiagnosisHistory().getId())
                   .imageUrl(entity.getAiDiagnosisHistory().getOriginalImageUrl())
                   .confidenceScore(entity.getAiDiagnosisHistory().getConfidenceScore())
                   .userFeedback(entity.getAiDiagnosisHistory().getUserFeedback());

            if (entity.getAiDiagnosisHistory().getDisease() != null) {
                builder.originalPredictedCode(entity.getAiDiagnosisHistory().getDisease().getDiseaseCode())
                       .originalPredictedName(entity.getAiDiagnosisHistory().getDisease().getCommonName());
            }
        }

        if (entity.getCorrectedDisease() != null) {
            builder.correctedDiseaseId(entity.getCorrectedDisease().getId())
                   .correctedDiseaseName(entity.getCorrectedDisease().getCommonName());
        }

        return builder.build();
    }
}
