package com.plantcare.server.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIFeedbackRequest {

    @NotNull(message = "ID lịch sử chẩn đoán không được để trống")
    private Integer diagnosisHistoryId;

    private com.plantcare.server.enums.FeedbackType feedbackType;

    private String userComment;

    @Builder.Default
    private Boolean isAccurate = false;
}
