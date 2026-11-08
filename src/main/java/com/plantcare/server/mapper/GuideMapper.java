package com.plantcare.server.mapper;

import com.plantcare.server.dto.response.GuideDetailResponse;
import com.plantcare.server.dto.response.GuideFootnoteResponse;
import com.plantcare.server.dto.response.GuideSummaryResponse;
import com.plantcare.server.dto.response.GuideTagResponse;
import com.plantcare.server.entity.GuideArticle;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class GuideMapper {

    public GuideSummaryResponse toSummary(GuideArticle entity) {
        GuideSummaryResponse.GuideSummaryResponseBuilder<?, ?> builder = GuideSummaryResponse.builder();
        fillCard(builder, entity);

        return builder.build();
    }

    public GuideDetailResponse toDetail(GuideArticle entity) {
        GuideDetailResponse.GuideDetailResponseBuilder<?, ?> builder = GuideDetailResponse.builder();
        fillCard(builder, entity);
        builder.detail(entity.getDetail());

        return builder.build();
    }

    public GuideArticle toEntity(GuideDetailResponse response) {
        GuideArticle entity = new GuideArticle();

        entity.setId(response.getId());
        entity.setKind(response.getKind());
        entity.setTitle(response.getTitle());
        entity.setScientificName(response.getScientificName());
        entity.setMetaNote(response.getMetaNote());
        entity.setCategory(response.getCategory());
        entity.setImageUrl(response.getImageUrl());
        entity.setImageAlt(response.getImageAlt());
        entity.setTagLabel(response.getTag().getLabel());
        entity.setTagIcon(response.getTag().getIcon());
        entity.setSummary(response.getSummary());
        entity.setFootnoteText(response.getFootnote().getText());
        entity.setFootnoteIcon(response.getFootnote().getIcon());
        entity.setFootnoteTone(response.getFootnote().getTone());
        entity.setSeverity(response.getSeverity());
        entity.setPublishedAt(LocalDate.parse(response.getPublishedAt()));
        entity.setDetail(response.getDetail());

        return entity;
    }

    // Các trường của thẻ dùng chung cho cả danh sách lẫn chi tiết.
    private void fillCard(GuideSummaryResponse.GuideSummaryResponseBuilder<?, ?> builder, GuideArticle entity) {
        builder.id(entity.getId());
        builder.kind(entity.getKind());
        builder.title(entity.getTitle());
        builder.scientificName(entity.getScientificName());
        builder.metaNote(entity.getMetaNote());
        builder.category(entity.getCategory());
        builder.imageUrl(entity.getImageUrl());
        builder.imageAlt(entity.getImageAlt());
        builder.tag(new GuideTagResponse(entity.getTagLabel(), entity.getTagIcon()));
        builder.summary(entity.getSummary());
        builder.footnote(new GuideFootnoteResponse(
                entity.getFootnoteText(),
                entity.getFootnoteIcon(),
                entity.getFootnoteTone()));
        builder.severity(entity.getSeverity());
        builder.publishedAt(entity.getPublishedAt().toString());
    }
}
