package com.plantcare.server;

import com.plantcare.server.dto.response.GuideDetailResponse;
import com.plantcare.server.dto.response.GuideSummaryResponse;
import com.plantcare.server.entity.GuideArticle;
import com.plantcare.server.mapper.GuideMapper;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

/**
 * Kiem tra GuideMapper: entity <-> DTO, tag/footnote long nhau, ngay xuat dang YYYY-MM-DD.
 * Khong can ket noi CSDL.
 */
class GuideMapperTest {

    private final GuideMapper mapper = new GuideMapper();

    private GuideArticle careArticle() {
        return GuideArticle.builder()
                .id("zz-demo")
                .kind("care")
                .title("Cay Kim Tien")
                .scientificName("Zamioculcas zamiifolia")
                .metaNote("Nhu cau sang: Thap")
                .category("indoor")
                .imageUrl("/plant-guide/zz-plant.jpg")
                .imageAlt("Cay Kim Tien trong phong khach")
                .tagLabel("Cay noi that")
                .tagIcon("leaf")
                .summary("Huong dan tuoi 2 tuan/lan")
                .footnoteText("Tuoi it: 10-14 ngay/lan")
                .footnoteIcon("water")
                .footnoteTone("default")
                .severity(null)
                .publishedAt(LocalDate.of(2026, 10, 8))
                .detail(Map.of("id", "zz-demo", "relatedIds", List.of("snake-demo")))
                .build();
    }

    private GuideArticle diseaseArticle() {
        GuideArticle article = careArticle();
        article.setId("benh-demo");
        article.setKind("disease");
        article.setSeverity("moderate");
        article.setFootnoteTone("danger");
        return article;
    }

    @Test
    void toSummary_mapsAllCardFields_withNestedTagAndFootnote() {
        GuideSummaryResponse summary = mapper.toSummary(careArticle());

        assertEquals("zz-demo", summary.getId());
        assertEquals("care", summary.getKind());
        assertEquals("Cay Kim Tien", summary.getTitle());
        assertEquals("Zamioculcas zamiifolia", summary.getScientificName());
        assertEquals("Nhu cau sang: Thap", summary.getMetaNote());
        assertEquals("indoor", summary.getCategory());
        assertEquals("/plant-guide/zz-plant.jpg", summary.getImageUrl());
        assertEquals("Cay Kim Tien trong phong khach", summary.getImageAlt());
        assertEquals("Cay noi that", summary.getTag().getLabel());
        assertEquals("leaf", summary.getTag().getIcon());
        assertEquals("Huong dan tuoi 2 tuan/lan", summary.getSummary());
        assertEquals("Tuoi it: 10-14 ngay/lan", summary.getFootnote().getText());
        assertEquals("water", summary.getFootnote().getIcon());
        assertEquals("default", summary.getFootnote().getTone());
    }

    @Test
    void toSummary_formatsPublishedAtAsIsoDate() {
        assertEquals("2026-10-08", mapper.toSummary(careArticle()).getPublishedAt());
    }

    @Test
    void toSummary_careCardHasNoSeverity_diseaseCardKeepsIt() {
        assertNull(mapper.toSummary(careArticle()).getSeverity());
        assertEquals("moderate", mapper.toSummary(diseaseArticle()).getSeverity());
    }

    @Test
    void toDetail_includesDetailOnTopOfCardFields() {
        GuideDetailResponse detail = mapper.toDetail(diseaseArticle());

        assertEquals("benh-demo", detail.getId());
        assertEquals("danger", detail.getFootnote().getTone());
        assertEquals("zz-demo", detail.getDetail().get("id"));
        assertEquals(List.of("snake-demo"), detail.getDetail().get("relatedIds"));
    }

    @Test
    void toEntity_isInverseOfToDetail() {
        GuideArticle original = diseaseArticle();

        GuideArticle restored = mapper.toEntity(mapper.toDetail(original));

        assertEquals(original.getId(), restored.getId());
        assertEquals(original.getKind(), restored.getKind());
        assertEquals(original.getTitle(), restored.getTitle());
        assertEquals(original.getScientificName(), restored.getScientificName());
        assertEquals(original.getMetaNote(), restored.getMetaNote());
        assertEquals(original.getCategory(), restored.getCategory());
        assertEquals(original.getImageUrl(), restored.getImageUrl());
        assertEquals(original.getImageAlt(), restored.getImageAlt());
        assertEquals(original.getTagLabel(), restored.getTagLabel());
        assertEquals(original.getTagIcon(), restored.getTagIcon());
        assertEquals(original.getSummary(), restored.getSummary());
        assertEquals(original.getFootnoteText(), restored.getFootnoteText());
        assertEquals(original.getFootnoteIcon(), restored.getFootnoteIcon());
        assertEquals(original.getFootnoteTone(), restored.getFootnoteTone());
        assertEquals(original.getSeverity(), restored.getSeverity());
        assertEquals(original.getPublishedAt(), restored.getPublishedAt());
        assertEquals(original.getDetail(), restored.getDetail());
    }
}
