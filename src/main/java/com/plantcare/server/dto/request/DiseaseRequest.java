package com.plantcare.server.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DiseaseRequest {

    private String diseaseCode;

    private String commonName;

    private String scientificName;

    private String symptoms;

    private String pathogenType;

    private String treatmentProtocol;

    private String sampleImageUrl;

    private String severityLevel;

    /** Tùy chọn: hiển thị ở trang Cẩm nang hay không. Bỏ trống khi tạo mới = hiển thị; khi cập nhật = giữ nguyên. */
    private Boolean showInGuide;
}
