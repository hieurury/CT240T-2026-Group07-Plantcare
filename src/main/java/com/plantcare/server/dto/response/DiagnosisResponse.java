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

    // Lời khuyên Bác sĩ AI (Groq). consultError khi hết token / lỗi gọi API.
    private String geminiAdvice;
    private String consultError;
    private AiConsultAdvice aiConsult;

    // Plant linkage info
    private Integer plantId;
    private String plantName;

    // Trạng thái cây có thuộc 14 loài cây tối ưu của mô hình hay không
    private Boolean isSupportedCrop;

    // Cảnh báo (disclaimer) khi cây nằm ngoài 14 loài cây tối ưu hoặc độ tin cậy thấp
    private String warningMessage;

    // Dữ liệu cẩm nang chăm sóc từ plant_types.payload (thông số nhanh, lịch chăm, lưu ý)
    private java.util.Map<String, Object> carePayload;

    private LocalDateTime createdAt;
}
