package com.plantcare.server;

import com.plantcare.server.dto.request.DiseaseRequest;
import com.plantcare.server.dto.response.DiseaseResponse;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.mapper.DiseaseMapper;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.service.implement.DiseaseServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Kiem tra co show_in_guide cua bang diseases bang Mockito (khong can CSDL):
 * danh sach cong khai chi gom benh duoc bat, tra theo ma van thay dong an.
 */
@ExtendWith(MockitoExtension.class)
class DiseaseGuideVisibilityTest {

    @Mock
    private DiseaseRepository repository;

    private final DiseaseMapper mapper = new DiseaseMapper();

    private DiseaseServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new DiseaseServiceImpl(repository, mapper);
    }

    private Disease disease(String code, boolean showInGuide) {
        return Disease.builder()
                .id(1)
                .diseaseCode(code)
                .commonName("Ten " + code)
                .severityLevel(SeverityLevel.MEDIUM)
                .showInGuide(showInGuide)
                .build();
    }

    private DiseaseRequest request(Boolean showInGuide) {
        return DiseaseRequest.builder()
                .diseaseCode("DIS_X")
                .commonName("Ten")
                .severityLevel("LOW")
                .showInGuide(showInGuide)
                .build();
    }

    @Test
    void getAllOnlyReturnsDiseasesShownInGuide() {
        when(repository.findAllByShowInGuideTrue()).thenReturn(List.of(disease("DIS_A", true)));

        List<DiseaseResponse> result = service.getAll();

        assertEquals(1, result.size());
        assertEquals("DIS_A", result.get(0).getDiseaseCode());
        verify(repository, never()).findAll();
    }

    @Test
    void getAllBySeverityLevelOnlyReturnsDiseasesShownInGuide() {
        when(repository.findAllBySeverityLevelAndShowInGuideTrue(SeverityLevel.MEDIUM))
                .thenReturn(List.of(disease("DIS_B", true)));

        List<DiseaseResponse> result = service.getAllBySeverityLevel(SeverityLevel.MEDIUM);

        assertEquals(1, result.size());
        assertEquals("DIS_B", result.get(0).getDiseaseCode());
        verify(repository, never()).findAllBySeverityLevel(SeverityLevel.MEDIUM);
    }

    @Test
    void getByDiseaseCodeStillReturnsHiddenDisease() {
        when(repository.findByDiseaseCode("HEALTHY_PLANT"))
                .thenReturn(Optional.of(disease("HEALTHY_PLANT", false)));

        DiseaseResponse result = service.getByDiseaseCode("HEALTHY_PLANT");

        assertEquals("HEALTHY_PLANT", result.getDiseaseCode());
    }

    @Test
    void diseaseIsShownInGuideByDefault() {
        assertTrue(new Disease().getShowInGuide());
        assertTrue(Disease.builder().build().getShowInGuide());
    }

    @Test
    void toEntityShowsDiseaseWhenRequestOmitsFlag() {
        assertTrue(mapper.toEntity(request(null)).getShowInGuide());
    }

    @Test
    void toEntityHidesDiseaseWhenRequestSaysFalse() {
        assertFalse(mapper.toEntity(request(false)).getShowInGuide());
    }

    @Test
    void updateKeepsFlagWhenRequestOmitsIt() {
        Disease entity = disease("DIS_X", false);

        mapper.update(entity, request(null));

        assertFalse(entity.getShowInGuide());
    }

    @Test
    void updateChangesFlagWhenRequestProvidesIt() {
        Disease entity = disease("DIS_X", false);

        mapper.update(entity, request(true));

        assertTrue(entity.getShowInGuide());
    }
}
