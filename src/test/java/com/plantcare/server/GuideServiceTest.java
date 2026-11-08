package com.plantcare.server;

import com.plantcare.server.dto.response.GuideDetailResponse;
import com.plantcare.server.dto.response.GuideSummaryResponse;
import com.plantcare.server.entity.GuideArticle;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.GuideMapper;
import com.plantcare.server.repository.GuideRepository;
import com.plantcare.server.service.implement.GuideServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

/**
 * Kiem tra GuideServiceImpl bang Mockito (khong can CSDL).
 */
@ExtendWith(MockitoExtension.class)
class GuideServiceTest {

    @Mock
    private GuideRepository guideRepository;

    private GuideServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new GuideServiceImpl(guideRepository, new GuideMapper());
    }

    private GuideArticle article(String id, String kind, LocalDate publishedAt) {
        return GuideArticle.builder()
                .id(id)
                .kind(kind)
                .title("Tieu de " + id)
                .scientificName("Ten khoa hoc")
                .metaNote("Ghi chu")
                .category("indoor")
                .imageUrl("/plant-guide/zz-plant.jpg")
                .imageAlt("Anh")
                .tagLabel("Nhan")
                .tagIcon("leaf")
                .summary("Tom tat")
                .footnoteText("Chu thich")
                .footnoteIcon("water")
                .footnoteTone("default")
                .severity("disease".equals(kind) ? "mild" : null)
                .publishedAt(publishedAt)
                .detail(Map.of("id", id))
                .build();
    }

    @Test
    void getAll_returnsEveryCard_inRepositoryOrder_withoutDetailField() {
        when(guideRepository.findAllByOrderByPublishedAtDescIdAsc()).thenReturn(List.of(
                article("moi-nhat", "care", LocalDate.of(2026, 10, 9)),
                article("cu-hon", "disease", LocalDate.of(2026, 10, 1))));

        List<GuideSummaryResponse> result = service.getAll();

        assertEquals(2, result.size());
        assertEquals("moi-nhat", result.get(0).getId());
        assertEquals("cu-hon", result.get(1).getId());
        assertEquals("Tieu de moi-nhat", result.get(0).getTitle());
        assertEquals("2026-10-09", result.get(0).getPublishedAt());
        assertEquals("mild", result.get(1).getSeverity());
    }

    @Test
    void getById_returnsCardFieldsAndDetail() {
        when(guideRepository.findById("zz-demo"))
                .thenReturn(Optional.of(article("zz-demo", "care", LocalDate.of(2026, 10, 8))));

        GuideDetailResponse result = service.getById("zz-demo");

        assertEquals("zz-demo", result.getId());
        assertEquals("care", result.getKind());
        assertEquals("Nhan", result.getTag().getLabel());
        assertEquals("Chu thich", result.getFootnote().getText());
        assertEquals(Map.of("id", "zz-demo"), result.getDetail());
    }

    @Test
    void getById_unknownId_throwsGuideNotFound() {
        when(guideRepository.findById("khong-co")).thenReturn(Optional.empty());

        BusinessException ex = assertThrows(BusinessException.class, () -> service.getById("khong-co"));

        assertEquals(ErrorCode.GUIDE_NOT_FOUND, ex.getErrorCode());
    }
}
