package com.plantcare.server.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.util.Map;

/**
 * Bài trong Cẩm nang cây trồng (thẻ bệnh hoặc cẩm nang chăm sóc).
 * Khác bảng diseases: id là slug dùng trên URL (ví dụ "benh-dom-la-cercospora"),
 * còn disease_code của Disease dành cho kết quả AI chẩn đoán.
 */
@Entity
@Table(name = "guide_articles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GuideArticle {

    @Id
    @Column(name = "id", length = 100)
    private String id;

    /** "disease" hoặc "care" */
    @Column(name = "kind", nullable = false, length = 20)
    private String kind;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "scientific_name")
    private String scientificName;

    @Column(name = "meta_note", columnDefinition = "text")
    private String metaNote;

    /** indoor | succulent | bonsai | aquatic | fruit */
    @Column(name = "category", nullable = false, length = 30)
    private String category;

    @Column(name = "image_url", columnDefinition = "text")
    private String imageUrl;

    @Column(name = "image_alt", columnDefinition = "text")
    private String imageAlt;

    @Column(name = "tag_label")
    private String tagLabel;

    @Column(name = "tag_icon", length = 30)
    private String tagIcon;

    @Column(name = "summary", columnDefinition = "text")
    private String summary;

    @Column(name = "footnote_text", columnDefinition = "text")
    private String footnoteText;

    @Column(name = "footnote_icon", length = 30)
    private String footnoteIcon;

    @Column(name = "footnote_tone", length = 20)
    private String footnoteTone;

    /** mild | moderate | severe; chỉ có với thẻ bệnh, thẻ chăm sóc để null */
    @Column(name = "severity", length = 20)
    private String severity;

    @Column(name = "published_at", nullable = false)
    private LocalDate publishedAt;

    /** Phần chi tiết (DiseaseDetail hoặc CareGuideDetail của FE) lưu nguyên dạng JSON. */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "detail", columnDefinition = "jsonb")
    private Map<String, Object> detail;
}
