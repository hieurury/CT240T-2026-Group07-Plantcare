package com.plantcare.server;

import com.plantcare.server.config.GuideSeedRunner;
import com.plantcare.server.dto.response.GuideDetailResponse;
import com.plantcare.server.entity.GuideArticle;
import com.plantcare.server.mapper.GuideMapper;
import com.plantcare.server.repository.GuideRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

import java.io.InputStream;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Kiem tra GuideSeedRunner (nap guides-seed.json khi bang rong, chay lai khong tao trung)
 * va tinh toan ven cua chinh file seed. Dung Mockito nen khong can ket noi CSDL.
 */
@ExtendWith(MockitoExtension.class)
class GuideSeedRunnerTest {

    private static final String SEED_FILE = "guides-seed.json";

    @Mock
    private GuideRepository guideRepository;

    @Captor
    private ArgumentCaptor<List<GuideArticle>> savedCaptor;

    private final ObjectMapper objectMapper = JsonMapper.builder().build();
    private final Resource seed = new ClassPathResource(SEED_FILE);
    private GuideSeedRunner runner;

    @BeforeEach
    void setUp() {
        runner = new GuideSeedRunner(guideRepository, new GuideMapper(), objectMapper, seed);
    }

    private List<GuideDetailResponse> readSeed() throws Exception {
        try (InputStream in = seed.getInputStream()) {
            return objectMapper.readValue(in, new TypeReference<List<GuideDetailResponse>>() {});
        }
    }

    @Test
    void run_emptyTable_savesEveryCardInSeedOnce() throws Exception {
        List<GuideDetailResponse> expected = readSeed();
        when(guideRepository.count()).thenReturn(0L);

        runner.run(null);

        verify(guideRepository, times(1)).saveAll(savedCaptor.capture());
        List<GuideArticle> saved = savedCaptor.getValue();
        assertEquals(expected.size(), saved.size());
        assertEquals(expected.get(0).getId(), saved.get(0).getId());
        assertNotNull(saved.get(0).getDetail());
    }

    @Test
    void run_tableAlreadyHasData_doesNotSaveAnything() {
        when(guideRepository.count()).thenReturn(48L);

        runner.run(null);

        verify(guideRepository, never()).saveAll(any());
    }

    @Test
    void run_twice_savesOnlyOnce() {
        when(guideRepository.count()).thenReturn(0L, 48L);

        runner.run(null);
        runner.run(null);

        verify(guideRepository, times(1)).saveAll(any());
    }

    @Test
    void seedFile_isConsistent() throws Exception {
        List<GuideDetailResponse> cards = readSeed();
        assertFalse(cards.isEmpty());

        Set<String> ids = new HashSet<>();
        cards.forEach(card -> ids.add(card.getId()));
        assertEquals(cards.size(), ids.size(), "id phai duy nhat");

        for (GuideDetailResponse card : cards) {
            String id = card.getId();
            assertTrue("disease".equals(card.getKind()) || "care".equals(card.getKind()), "kind sai: " + id);
            if ("disease".equals(card.getKind())) {
                assertNotNull(card.getSeverity(), "the benh thieu severity: " + id);
            } else {
                assertNull(card.getSeverity(), "the cham soc khong co severity: " + id);
            }
            assertNotNull(card.getTag(), "thieu tag: " + id);
            assertNotNull(card.getFootnote(), "thieu footnote: " + id);
            assertNotNull(card.getDetail(), "thieu detail: " + id);
            assertEquals(id, card.getDetail().get("id"), "detail.id lech: " + id);

            Object related = card.getDetail().get("relatedIds");
            assertTrue(related instanceof List, "thieu relatedIds: " + id);
            for (Object relatedId : (List<?>) related) {
                assertTrue(ids.contains(relatedId), id + " tro toi id khong ton tai: " + relatedId);
            }
        }
    }
}
