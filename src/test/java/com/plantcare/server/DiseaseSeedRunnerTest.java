package com.plantcare.server;

import com.plantcare.server.config.DiseaseSeedRunner;
import com.plantcare.server.config.DiseaseSeedRunner.DiseaseSeedItem;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.service.implement.OnnxInferenceService;
import com.plantcare.server.service.implement.OnnxInferenceService.ClassInfo;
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
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DiseaseSeedRunnerTest {

    private static final String SEED_FILE = "diseases-seed.json";

    @Mock
    private DiseaseRepository diseaseRepository;

    @Captor
    private ArgumentCaptor<Disease> savedCaptor;

    private final ObjectMapper objectMapper = JsonMapper.builder().build();
    private final Resource seed = new ClassPathResource(SEED_FILE);
    private DiseaseSeedRunner runner;

    @BeforeEach
    void setUp() {
        runner = new DiseaseSeedRunner(diseaseRepository, objectMapper, seed);
    }

    private List<DiseaseSeedItem> readSeed() throws Exception {
        try (InputStream in = seed.getInputStream()) {
            return objectMapper.readValue(in, new TypeReference<List<DiseaseSeedItem>>() {});
        }
    }

    @Test
    void seedFile_containsExactly38ClassesMatchingModel() throws Exception {
        List<DiseaseSeedItem> items = readSeed();
        assertEquals(37, items.size(), "Phải có đúng 37 trạng thái/bệnh (38 lớp của model.onnx trừ các lớp bị loại có chủ đích)");

        Set<String> codesInSeed = new HashSet<>();
        long healthyCount = 0;
        long diseaseCount = 0;

        for (DiseaseSeedItem item : items) {
            codesInSeed.add(item.getDiseaseCode());
            assertNotNull(item.getCommonName(), "commonName không được null: " + item.getDiseaseCode());
            assertNotNull(item.getPathogenType(), "pathogenType không được null: " + item.getDiseaseCode());
            assertNotNull(item.getSeverityLevel(), "severityLevel không được null: " + item.getDiseaseCode());
            assertNotNull(item.getTreatmentProtocol(), "treatmentProtocol không được null: " + item.getDiseaseCode());

            if (item.getDiseaseCode().toLowerCase().contains("healthy")) {
                healthyCount++;
                assertFalse(item.getShowInGuide(), "Dòng cây khỏe mạnh phải ẩn khỏi cẩm nang: " + item.getDiseaseCode());
            } else {
                diseaseCount++;
                assertTrue(item.getShowInGuide(), "Dòng bệnh lý phải hiển thị ở cẩm nang: " + item.getDiseaseCode());
                assertNotNull(item.getDetail(), "Bệnh lý phải có detail: " + item.getDiseaseCode());
            }
        }

        assertEquals(12, healthyCount, "Phải có đúng 12 trạng thái khỏe mạnh");
        assertEquals(25, diseaseCount, "Phải có đúng 25 bệnh lý hại thực vật");

        // Mọi lớp của model đều có trong seed, trừ các lớp bị loại có chủ đích khỏi Cẩm nang
        // (TYLCV: chưa có ảnh cà chua có giấy phép tự do, đã gỡ khỏi trang và CSDL)
        Set<String> excluded = Set.of("Tomato___Tomato_Yellow_Leaf_Curl_Virus");
        ClassInfo[] modelClasses = new OnnxInferenceService().getAllClasses();
        assertEquals(38, modelClasses.length);
        for (ClassInfo mc : modelClasses) {
            if (excluded.contains(mc.code)) {
                assertFalse(codesInSeed.contains(mc.code), "Lớp bị loại không được có trong seed: " + mc.code);
            } else {
                assertTrue(codesInSeed.contains(mc.code), "Seed thiếu mã nhãn của model: " + mc.code);
            }
        }
    }

    @Test
    void run_insertsMissingDiseases() {
        when(diseaseRepository.findByDiseaseCode(any())).thenReturn(Optional.empty());

        runner.run(null);

        verify(diseaseRepository, atLeast(37)).save(savedCaptor.capture());
        assertTrue(savedCaptor.getAllValues().size() >= 37);
    }
}
