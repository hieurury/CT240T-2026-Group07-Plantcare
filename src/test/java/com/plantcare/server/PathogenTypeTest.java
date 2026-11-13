package com.plantcare.server;

import com.plantcare.server.enums.PathogenType;
import com.plantcare.server.service.implement.OnnxInferenceService;
import com.plantcare.server.service.implement.OnnxInferenceService.ClassInfo;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Kiem tra phan loai tac nhan benh (PathogenType.classify) khong can CSDL hay model ONNX.
 */
class PathogenTypeTest {

    private static final Set<String> BACTERIA_CODES = Set.of(
            "Peach___Bacterial_spot", "Pepper___Bacterial_spot", "Tomato___Bacterial_spot",
            "Orange___Haunglongbing");

    private static final Set<String> VIRUS_CODES = Set.of(
            "Tomato___Tomato_Yellow_Leaf_Curl_Virus", "Tomato___Tomato_mosaic_virus");

    private static final Set<String> PEST_CODES = Set.of("Tomato___Spider_mites");

    @Test
    void healthyPlantsHaveNoPathogen() {
        assertEquals(PathogenType.NONE, PathogenType.classify("Healthy Plant Tissue", "healthy", true));
    }

    @Test
    void missingPathogenIsUnknown() {
        assertEquals(PathogenType.UNKNOWN, PathogenType.classify(null, "Bacterial_spot", false));
        assertEquals(PathogenType.UNKNOWN, PathogenType.classify("  ", "Bacterial_spot", false));
        assertEquals(PathogenType.UNKNOWN, PathogenType.classify("Unknown", "Bacterial_spot", false));
    }

    @Test
    void recognisesBacteriaVirusAndPest() {
        assertEquals(PathogenType.BACTERIA, PathogenType.classify("Xanthomonas campestris", "Bacterial_spot", false));
        assertEquals(PathogenType.BACTERIA, PathogenType.classify("Candidatus Liberibacter", "Huanglongbing", false));
        assertEquals(PathogenType.VIRUS, PathogenType.classify("Tomato Mosaic Virus", "Mosaic_virus", false));
        assertEquals(PathogenType.PEST, PathogenType.classify("Tetranychus urticae", "Spider_mites", false));
    }

    @Test
    void otherGeneraAreFungiIncludingOomycetes() {
        assertEquals(PathogenType.FUNGI, PathogenType.classify("Alternaria solani", "Early_blight", false));
        assertEquals(PathogenType.FUNGI, PathogenType.classify("Phytophthora infestans", "Late_blight", false));
    }

    @Test
    void everyModelClassGetsTheExpectedCategory() {
        ClassInfo[] classes = new OnnxInferenceService().getAllClasses();
        assertEquals(38, classes.length, "So lop cua mo hinh thay doi: kiem tra lai phan loai tac nhan");

        for (ClassInfo info : classes) {
            PathogenType expected;
            if (info.isHealthy()) {
                expected = PathogenType.NONE;
            } else if (BACTERIA_CODES.contains(info.code)) {
                expected = PathogenType.BACTERIA;
            } else if (VIRUS_CODES.contains(info.code)) {
                expected = PathogenType.VIRUS;
            } else if (PEST_CODES.contains(info.code)) {
                expected = PathogenType.PEST;
            } else {
                expected = PathogenType.FUNGI;
            }
            assertEquals(expected,
                    PathogenType.classify(info.pathogenScientificName, info.conditionCode, info.isHealthy()),
                    info.code);
        }
    }
}
