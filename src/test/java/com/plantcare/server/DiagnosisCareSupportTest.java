package com.plantcare.server;

import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.service.implement.DiagnosisCareSupport;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class DiagnosisCareSupportTest {

    private static PlantType tomatoWithPayload() {
        return PlantType.builder()
                .cropCode("TOMATO")
                .commonName("Cây Cà Chua")
                .lightRequirement("cột ánh sáng")
                .wateringIntervalDay(2)
                .soilType("cột đất")
                .payload(Map.of(
                        "quickParameters", Map.of(
                                "light", "Nắng trực tiếp 6-8 giờ/ngày",
                                "watering", "2 ngày/lần",
                                "soil", "Đất tơi xốp, pH 6.0 - 6.8",
                                "temperature", "20°C - 30°C"),
                        "safetyNotes", List.of("Không tưới lên lá vào chiều muộn")))
                .build();
    }

    // ---- careContext: văn bản gửi cho Gemini ----

    @Test
    void careContext_nullPlantType_returnsNull() {
        assertNull(DiagnosisCareSupport.careContext(null));
    }

    @Test
    void careContext_usesQuickParametersAsReadableLines() {
        String context = DiagnosisCareSupport.careContext(tomatoWithPayload());

        assertTrue(context.contains("Ánh sáng: Nắng trực tiếp 6-8 giờ/ngày"));
        assertTrue(context.contains("Tưới nước: 2 ngày/lần"));
        assertTrue(context.contains("Đất: Đất tơi xốp, pH 6.0 - 6.8"));
        assertTrue(context.contains("Nhiệt độ: 20°C - 30°C"));
        assertFalse(context.contains("{"), "không được rò cú pháp Map.toString()");
        assertFalse(context.contains("="), "không được rò cú pháp Map.toString()");
    }

    @Test
    void careContext_withoutPayload_fallsBackToColumns() {
        PlantType type = PlantType.builder()
                .commonName("Cây Mới")
                .lightRequirement("Nắng nhẹ")
                .wateringIntervalDay(5)
                .soilType("Đất xốp")
                .build();

        String context = DiagnosisCareSupport.careContext(type);

        assertTrue(context.contains("Ánh sáng: Nắng nhẹ"));
        assertTrue(context.contains("5 ngày/lần"));
        assertTrue(context.contains("Đất: Đất xốp"));
    }

    // ---- cropWarning ----

    @Test
    void cropWarning_plantOutsideSupportedCrops_mentionsPlantAndDisclaimer() {
        Plant kimTien = Plant.builder().plantName("Kim tiền").build();

        String warning = DiagnosisCareSupport.cropWarning(kimTien, false, 95.0f);

        assertTrue(warning.contains("Kim tiền"));
        assertTrue(warning.contains("chưa nằm trong danh mục 14 cây trồng tối ưu"));
    }

    @Test
    void cropWarning_unsupportedPlantTakesPriorityOverLowConfidence() {
        Plant kimTien = Plant.builder().plantName("Kim tiền").build();

        String warning = DiagnosisCareSupport.cropWarning(kimTien, false, 10.0f);

        assertTrue(warning.contains("chưa nằm trong danh mục 14 cây trồng"));
    }

    @Test
    void cropWarning_supportedPlantWithLowConfidence_warnsAboutConfidence() {
        Plant tomato = Plant.builder().plantName("Cà chua").build();

        String warning = DiagnosisCareSupport.cropWarning(tomato, true, 45.5f);

        assertTrue(warning.contains("Độ tin cậy"));
        assertTrue(warning.contains("45.5%") || warning.contains("45,5%"));
    }

    @Test
    void cropWarning_supportedPlantWithHighConfidence_returnsNull() {
        Plant tomato = Plant.builder().plantName("Cà chua").build();

        assertNull(DiagnosisCareSupport.cropWarning(tomato, true, 90.0f));
        assertNull(DiagnosisCareSupport.cropWarning(null, true, 90.0f));
        assertNull(DiagnosisCareSupport.cropWarning(null, true, null));
    }

    @Test
    void cropWarning_supportedPepperWithMismatchedPrediction_doesNotClaimOutside14Crops() {
        Plant pepper = Plant.builder().plantName("Cây ớt c").build();

        String warning = DiagnosisCareSupport.cropWarning(pepper, true, false, 42.0f);

        assertNotNull(warning);
        assertFalse(warning.contains("chưa nằm trong danh mục 14 cây trồng"));
        assertTrue(warning.contains("danh mục mô hình") || warning.contains("cận"));
    }

    @Test
    void cropWarning_weakLeaf_asksForCloserLeafPhoto() {
        Plant tomato = Plant.builder().plantName("Cà chua").build();

        String warning = DiagnosisCareSupport.cropWarning(tomato, true, 90.0f, true, false, false);

        assertTrue(warning.contains("cận"));
        assertTrue(warning.contains("lá"));
    }

    @Test
    void cropWarning_blurry_warnsButDoesNotReject() {
        String warning = DiagnosisCareSupport.cropWarning(null, true, 90.0f, false, true, false);

        assertTrue(warning.contains("mờ"));
        assertTrue(warning.contains("tham khảo") || warning.contains("chụp lại"));
    }

    @Test
    void cropWarning_qualityTakesPriorityOverCropMismatch() {
        Plant kimTien = Plant.builder().plantName("Kim tiền").build();

        String warning = DiagnosisCareSupport.cropWarning(kimTien, false, 10.0f, true, false, true);

        assertTrue(warning.contains("phiến lá") || warning.contains("toàn cây"));
        assertFalse(warning.contains("14 cây trồng tối ưu"));
    }

    // ---- healthyProtocol ----

    @Test
    void healthyProtocol_withPayload_listsQuickParametersAndSafetyNote() {
        String protocol = DiagnosisCareSupport.healthyProtocol(tomatoWithPayload(), "Cà chua");

        assertTrue(protocol.contains("Cà Chua"));
        assertTrue(protocol.contains("Ánh sáng tối ưu: Nắng trực tiếp 6-8 giờ/ngày"));
        assertTrue(protocol.contains("Chế độ tưới nước: 2 ngày/lần"));
        assertTrue(protocol.contains("Đất và giá thể: Đất tơi xốp, pH 6.0 - 6.8"));
        assertTrue(protocol.contains("Lưu ý an toàn: Không tưới lên lá vào chiều muộn"));
    }

    @Test
    void healthyProtocol_withoutPlantType_returnsGenericAdvice() {
        String protocol = DiagnosisCareSupport.healthyProtocol(null, "Kim tiền");

        assertFalse(protocol.isBlank());
        assertFalse(protocol.contains("Ánh sáng tối ưu"));
    }
}
