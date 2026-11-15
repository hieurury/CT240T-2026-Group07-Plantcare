package com.plantcare.server;

import com.plantcare.server.config.PlantTypeSeedRunner;
import com.plantcare.server.config.PlantTypeSeedRunner.PlantTypeSeedItem;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.repository.PlantTypeRepository;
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
                            .payload(i.getPayload())
                            .build());
        });

        runner.run(null);

        verify(plantTypeRepository, never()).save(any());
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
