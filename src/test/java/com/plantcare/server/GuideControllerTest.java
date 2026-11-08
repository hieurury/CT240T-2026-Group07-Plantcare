package com.plantcare.server;

import com.plantcare.server.controller.GuideController;
import com.plantcare.server.dto.response.GuideDetailResponse;
import com.plantcare.server.dto.response.GuideFootnoteResponse;
import com.plantcare.server.dto.response.GuideSummaryResponse;
import com.plantcare.server.dto.response.GuideTagResponse;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.exception.GlobalExceptionHandler;
import com.plantcare.server.service.interfaces.GuideService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Kiem tra GuideController: GET /guides (khong detail), GET /guides/{id} (co detail), 404.
 * Dung MockMvc standalone + Mockito nen khong can ket noi CSDL.
 */
@ExtendWith(MockitoExtension.class)
class GuideControllerTest {

    @Mock
    private GuideService guideService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new GuideController(guideService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private GuideSummaryResponse summary() {
        return GuideSummaryResponse.builder()
                .id("zz-demo")
                .kind("care")
                .title("Cay Kim Tien")
                .category("indoor")
                .tag(new GuideTagResponse("Cay noi that", "leaf"))
                .footnote(new GuideFootnoteResponse("Tuoi it", "water", "default"))
                .publishedAt("2026-10-08")
                .build();
    }

    private GuideDetailResponse detail() {
        return GuideDetailResponse.builder()
                .id("zz-demo")
                .kind("care")
                .title("Cay Kim Tien")
                .category("indoor")
                .tag(new GuideTagResponse("Cay noi that", "leaf"))
                .footnote(new GuideFootnoteResponse("Tuoi it", "water", "default"))
                .publishedAt("2026-10-08")
                .detail(Map.of("id", "zz-demo", "relatedIds", List.of("snake-demo")))
                .build();
    }

    @Test
    void getAll_returnsCards_withNestedTag_andNoDetail() throws Exception {
        when(guideService.getAll()).thenReturn(List.of(summary()));

        mockMvc.perform(get("/guides"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value("zz-demo"))
                .andExpect(jsonPath("$[0].tag.label").value("Cay noi that"))
                .andExpect(jsonPath("$[0].footnote.tone").value("default"))
                .andExpect(jsonPath("$[0].publishedAt").value("2026-10-08"))
                .andExpect(jsonPath("$[0].detail").doesNotExist());
    }

    @Test
    void getById_returnsCardWithDetail() throws Exception {
        when(guideService.getById("zz-demo")).thenReturn(detail());

        mockMvc.perform(get("/guides/zz-demo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("zz-demo"))
                .andExpect(jsonPath("$.detail.id").value("zz-demo"))
                .andExpect(jsonPath("$.detail.relatedIds[0]").value("snake-demo"));
    }

    @Test
    void getById_unknownId_returns404_withGuideNotFoundCode() throws Exception {
        when(guideService.getById("khong-co")).thenThrow(new BusinessException(ErrorCode.GUIDE_NOT_FOUND));

        mockMvc.perform(get("/guides/khong-co"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("GUIDE_NOT_FOUND"));
    }
}
