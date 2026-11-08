package com.plantcare.server.dto.response;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;
import lombok.experimental.SuperBuilder;

import java.util.Map;

/**
 * Chi tiết một bài (GET /guides/{id}): các trường của thẻ cộng detail.
 * Cũng là hình dạng mỗi phần tử trong guides-seed.json.
 */
@Data
@NoArgsConstructor
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
public class GuideDetailResponse extends GuideSummaryResponse {
    /** DiseaseDetail hoặc CareGuideDetail của FE, giữ nguyên dạng JSON */
    private Map<String, Object> detail;
}
