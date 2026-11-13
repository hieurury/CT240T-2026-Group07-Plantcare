package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DiseaseResponse {
    private Integer id;

    private String diseaseCode;

    private String commonName;

    private String scientificName;

    private String symptoms;

    private String pathogenType;

    private String treatmentProtocol;

    private String sampleImageUrl;

    private String severityLevel;

    /** Nội dung chi tiết cho trang Cẩm nang; có thể null. */
    private Map<String, Object> detail;
}
