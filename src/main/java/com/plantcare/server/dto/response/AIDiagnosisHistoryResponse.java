package com.plantcare.server.dto.response;

import com.plantcare.server.enums.SeverityLevel;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIDiagnosisHistoryResponse {
    private com.plantcare.server.enums.DiagnosisStatus diagnosisStatus;
    private Integer id;
    private String originalImageUrl;
    private String thumbnailUrl;

    private Integer diseaseId;
    private String diseaseCode;
    private String commonName;
    private SeverityLevel severityLevel;

    private Float confidenceScore;
    private Boolean leafDetected;
    private Boolean userFeedback;

    private Integer plantId;
    private String plantName;

    private LocalDateTime createdAt;
}
