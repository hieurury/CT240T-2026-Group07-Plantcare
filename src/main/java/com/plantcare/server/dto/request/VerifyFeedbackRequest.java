package com.plantcare.server.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VerifyFeedbackRequest {

    @NotNull(message = "ID bệnh chuẩn xác không được để trống")
    private Integer correctedDiseaseId;

    private String adminNote;
}
