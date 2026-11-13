package com.plantcare.server.enums;

import java.util.List;
import java.util.Locale;

/**
 * Loại tác nhân gây bệnh, lưu ở cột diseases.pathogen_type bằng mã tiếng Anh ({@link #name()}).
 * Giao diện tự dịch mã sang tiếng Việt nên cột này không lưu chữ tiếng Việt hay tên Latin.
 */
public enum PathogenType {
    FUNGI,
    BACTERIA,
    VIRUS,
    PEST,
    NUTRIENT_DEFICIENCY,
    NONE,
    UNKNOWN;

    private static final List<String> BACTERIA_GENERA = List.of(
            "xanthomonas", "pseudomonas", "erwinia", "pectobacterium", "ralstonia",
            "clavibacter", "agrobacterium", "xylella", "candidatus");

    private static final List<String> PEST_GENERA = List.of(
            "tetranychus", "bemisia", "aphis", "myzus", "thrips", "frankliniella",
            "planococcus", "pseudococcus");

    /**
     * Phân loại tác nhân từ tên khoa học của mầm bệnh trong danh sách lớp của mô hình AI.
     * Cây khỏe mạnh là NONE, không biết tác nhân là UNKNOWN; chi vi khuẩn/sâu hại/virus được nhận
     * diện theo danh sách trên, mọi chi còn lại (nấm và nấm giả như Phytophthora) tính là FUNGI.
     * Khi mô hình thêm lớp mới, bổ sung chi tương ứng vào danh sách (test
     * {@code PathogenTypeTest} sẽ báo nếu phân loại thay đổi ngoài ý muốn).
     */
    public static PathogenType classify(String pathogenScientificName, String conditionCode, boolean healthy) {
        if (healthy) {
            return NONE;
        }
        if (pathogenScientificName == null || pathogenScientificName.isBlank()
                || "unknown".equalsIgnoreCase(pathogenScientificName.trim())) {
            return UNKNOWN;
        }

        String name = pathogenScientificName.trim().toLowerCase(Locale.ROOT);
        if (name.contains("virus") || name.contains("viroid")) {
            return VIRUS;
        }
        if (startsWithAny(name, BACTERIA_GENERA)) {
            return BACTERIA;
        }
        String condition = conditionCode == null ? "" : conditionCode.toLowerCase(Locale.ROOT);
        if (startsWithAny(name, PEST_GENERA) || condition.contains("mite")) {
            return PEST;
        }
        return FUNGI;
    }

    private static boolean startsWithAny(String name, List<String> prefixes) {
        return prefixes.stream().anyMatch(name::startsWith);
    }
}
