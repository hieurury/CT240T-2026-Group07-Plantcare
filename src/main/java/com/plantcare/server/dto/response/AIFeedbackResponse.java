package com.plantcare.server.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIFeedbackResponse {
    private Integer id;
    private Integer diagnosisHistoryId;
    private String imageUrl;
    private String originalPredictedCode;
    private String originalPredictedName;
    private Float confidenceScore;
    private Boolean userFeedback;

    private com.plantcare.server.enums.FeedbackType feedbackType;
    private String userComment;
    private String adminNote;

    private Integer correctedDiseaseId;
    private String correctedDiseaseName;

    private Boolean isExported;
    private LocalDateTime createdAt;
    private LocalDateTime exportedAt;
}
