package com.plantcare.server.dto.response;

import com.plantcare.server.enums.DiagnosisStatus;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Mot dong chan doan trong danh sach cua quan tri vien (GET /admin/ai-diagnoses).
 * Cac truong user/plant/disease co the null (khach vang lai, chan doan khong gan cay).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminDiagnosisResponse {
    private Integer id;
    private LocalDateTime createdAt;
    private String originalImageUrl;
    private String thumbnailUrl;

    private Integer userId;
    private String userFullName;
    private String userEmail;

    private Integer plantId;
    private String plantName;
    private String plantLocation;

    private String diseaseCode;
    private String diseaseName;

    private Float confidenceScore;
    private DiagnosisStatus diagnosisStatus;
    private Boolean userFeedback;
}
