package com.plantcare.server.dto.response;

import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.enums.SeverityLevel;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DiagnosisResponse {
    private Integer historyId;
    private String originalImageUrl;
    private String thumbnailUrl;

    // Disease info (from DB)
    private Integer diseaseId;
    private String diseaseCode;
    private String commonName;
    private String scientificName;
    private String symptoms;
    private String treatmentProtocol;
    private SeverityLevel severityLevel;

    // AI Prediction metrics
    private Float confidenceScore;
    private Boolean leafDetected;
    private DiagnosisStatus diagnosisStatus;
    private List<PredictionItem> topPredictions;

    // Hybrid AI consultation advice (if available)
    private String geminiAdvice;

    // Plant linkage info
    private Integer plantId;
    private String plantName;

    private LocalDateTime createdAt;
}
