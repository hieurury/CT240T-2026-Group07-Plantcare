package com.plantcare.server;

import com.plantcare.server.config.PlantTypeSeedRunner;
import com.plantcare.server.config.PlantTypeSeedRunner.PlantTypeSeedItem;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.repository.PlantTypeRepository;
import com.plantcare.server.service.implement.OnnxInferenceService;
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
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PlantTypeSeedRunnerTest {

    private static final String SEED_FILE = "plant-types-seed.json";

    @Mock
    private PlantTypeRepository plantTypeRepository;

    @Captor
    private ArgumentCaptor<PlantType> savedCaptor;

    private final ObjectMapper objectMapper = JsonMapper.builder().build();
    private final Resource seed = new ClassPathResource(SEED_FILE);
    private PlantTypeSeedRunner runner;

    @BeforeEach
    void setUp() {
        runner = new PlantTypeSeedRunner(plantTypeRepository, objectMapper, seed);
    }

    private List<PlantTypeSeedItem> readSeed() throws Exception {
        try (InputStream in = seed.getInputStream()) {
            return objectMapper.readValue(in, new TypeReference<List<PlantTypeSeedItem>>() {});
        }
    }

    @Test
    void seedFile_containsExactly14Plants() throws Exception {
        List<PlantTypeSeedItem> items = readSeed();
        assertEquals(14, items.size(), "Phải có đúng 14 loại cây trồng");

        for (PlantTypeSeedItem item : items) {
            assertNotNull(item.getCropCode(), "cropCode không được rỗng");
            assertNotNull(item.getCommonName(), "commonName không được rỗng");
            assertNotNull(item.getScienificName(), "scienificName không được rỗng");
            assertNotNull(item.getWateringIntervalDay(), "wateringIntervalDay không được rỗng");
            assertNotNull(item.getPayload(), "payload không được rỗng");
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void seedFile_everyPayloadHasGuideSectionForCareGuidePage() throws Exception {
        List<PlantTypeSeedItem> items = readSeed();

        assertEquals(
                new java.util.HashSet<>(OnnxInferenceService.SUPPORTED_CROP_CODES),
                items.stream().map(PlantTypeSeedItem::getCropCode).collect(java.util.stream.Collectors.toSet()),
                "crop_code của seed phải trùng đúng 14 mã mô hình hỗ trợ");

        for (PlantTypeSeedItem item : items) {
            String code = item.getCropCode();
            Map<String, Object> payload = item.getPayload();
            Map<String, Object> guide = (Map<String, Object>) payload.get("guide");
            assertNotNull(guide, code + ": thiếu payload.guide");

            assertTrue(List.of("fruit", "vegetable", "crop").contains(guide.get("category")), code + ": category không hợp lệ");
            for (String key : List.of("summary", "metaNote", "imageAlt")) {
                assertTrue(guide.get(key) instanceof String s && !s.isBlank(), code + ": thiếu guide." + key);
            }
            Map<String, Object> tag = (Map<String, Object>) guide.get("tag");
            assertTrue(tag != null && tag.get("label") != null && tag.get("icon") != null, code + ": thiếu guide.tag");
            Map<String, Object> footnote = (Map<String, Object>) guide.get("footnote");
            assertTrue(footnote != null && footnote.get("text") != null && footnote.get("icon") != null
                    && footnote.get("tone") != null, code + ": thiếu guide.footnote");

            List<Map<String, Object>> topics = (List<Map<String, Object>>) guide.get("careTopics");
            assertTrue(topics != null && topics.size() >= 4, code + ": cần ít nhất 4 careTopics");
            for (Map<String, Object> t : topics) {
                assertTrue(List.of("sun", "droplet", "sprout", "leaf", "check").contains(t.get("icon")), code + ": icon careTopic lạ");
                assertNotNull(t.get("title"));
                assertNotNull(t.get("description"));
            }

            List<?> infoRows = (List<?>) guide.get("infoRows");
            assertTrue(infoRows != null && infoRows.size() >= 3, code + ": cần ít nhất 3 infoRows");

            List<String> related = (List<String>) guide.get("relatedCropCodes");
            assertTrue(related != null && !related.isEmpty(), code + ": thiếu relatedCropCodes");
            for (String r : related) {
                assertTrue(OnnxInferenceService.isSupportedCropCode(r), code + ": relatedCropCodes chứa mã lạ " + r);
                assertNotEquals(code, r, code + ": không tự liên kết chính mình");
            }

            // 4 khóa AI đang đọc phải còn nguyên
            for (String key : List.of("quickParameters", "careSchedule", "commonIssues", "safetyNotes")) {
                assertNotNull(payload.get(key), code + ": mất khóa " + key);
            }
        }
    }

    @Test
    void run_emptyTable_savesAll14Plants() {
        when(plantTypeRepository.findByCommonName(any())).thenReturn(Optional.empty());

        runner.run(null);

        verify(plantTypeRepository, times(14)).save(savedCaptor.capture());
        assertEquals(14, savedCaptor.getAllValues().size());
        assertEquals("TOMATO", savedCaptor.getAllValues().get(0).getCropCode());
    }

    @Test
    void run_existingTable_doesNotDuplicateWhenAlreadySynced() throws Exception {
        List<PlantTypeSeedItem> items = readSeed();

        when(plantTypeRepository.findByCommonName(any())).thenAnswer(inv -> {
            String name = inv.getArgument(0);
            return items.stream()
                    .filter(i -> i.getCommonName().equals(name))
                    .findFirst()
                    .map(i -> PlantType.builder()
                            .commonName(i.getCommonName())
                            .cropCode(i.getCropCode())
                            .scienificName(i.getScienificName())
                            .description(i.getDescription())
                            .lightRequirement(i.getLightRequirement())
                            .wateringIntervalDay(i.getWateringIntervalDay())
                            .soilType(i.getSoilType())
                            .defaultImageUrl(i.getDefaultImageUrl())
                            .payload(i.getPayload())
                            .build());
        });

        runner.run(null);

        verify(plantTypeRepository, never()).save(any());
    }

    @Test
    void run_existingRow_updatesAllSeedManagedFields() {
        when(plantTypeRepository.findByCommonName(any())).thenAnswer(inv -> {
            String name = inv.getArgument(0);
            return Optional.of(PlantType.builder()
                    .commonName(name)
                    .cropCode("OLD")
                    .scienificName("Old name")
                    .description("cũ")
                    .lightRequirement("cũ")
                    .wateringIntervalDay(99)
                    .soilType("cũ")
                    .defaultImageUrl("https://old/img.jpg")
                    .payload(Map.of("old", "old"))
                    .build());
        });

        runner.run(null);

        verify(plantTypeRepository, times(14)).save(savedCaptor.capture());
        PlantType tomato = savedCaptor.getAllValues().get(0);
        assertEquals("TOMATO", tomato.getCropCode());
        assertEquals("Solanum lycopersicum", tomato.getScienificName());
        assertNotEquals("cũ", tomato.getDescription());
        assertNotEquals("cũ", tomato.getLightRequirement());
        assertEquals(2, tomato.getWateringIntervalDay());
        assertNotEquals("cũ", tomato.getSoilType());
        assertNotEquals("https://old/img.jpg", tomato.getDefaultImageUrl());
        assertTrue(tomato.getPayload().containsKey("guide"));
    }

    @Test
    void run_existingTable_updatesWhenCropCodeOrPayloadMissing() {
        when(plantTypeRepository.findByCommonName(any())).thenAnswer(inv -> {
            String name = inv.getArgument(0);
            return Optional.of(PlantType.builder()
                    .commonName(name)
                    .cropCode(null)
                    .payload(null)
                    .build());
        });

        runner.run(null);

        verify(plantTypeRepository, times(14)).save(savedCaptor.capture());
        assertEquals(14, savedCaptor.getAllValues().size());
        assertEquals("TOMATO", savedCaptor.getAllValues().get(0).getCropCode());
        assertNotNull(savedCaptor.getAllValues().get(0).getPayload());
    }
}
