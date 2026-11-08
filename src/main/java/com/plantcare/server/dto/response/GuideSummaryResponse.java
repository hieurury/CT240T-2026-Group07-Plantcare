package com.plantcare.server.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

/**
 * Thẻ trong danh sách Cẩm nang (GET /guides), không kèm detail.
 * Hình dạng khớp GuideCardData của FE (tag/footnote lồng nhau, publishedAt dạng YYYY-MM-DD).
 */
@Data
@NoArgsConstructor
@SuperBuilder
public class GuideSummaryResponse {
    private String id;

    private String kind;

    private String title;

    private String scientificName;

    private String metaNote;

    private String category;

    private String imageUrl;

    private String imageAlt;

    private GuideTagResponse tag;

    private String summary;

    private GuideFootnoteResponse footnote;

    /** Chỉ có với thẻ bệnh; thẻ chăm sóc là null */
    private String severity;

    private String publishedAt;
}
