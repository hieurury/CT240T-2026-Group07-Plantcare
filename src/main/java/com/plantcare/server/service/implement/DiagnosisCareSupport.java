package com.plantcare.server.service.implement;

import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.PlantType;

import java.util.List;
import java.util.Map;

/**
 * Các hàm thuần dựng nội dung chăm sóc và cảnh báo cho kết quả chẩn đoán AI từ
 * {@code plant_types.payload} (schema ở docs/PLANT_TYPE_PAYLOAD_SPEC.md).
 * Chỉ đọc 4 khóa dùng chung với AI: quickParameters, careSchedule, commonIssues, safetyNotes.
 */
public final class DiagnosisCareSupport {

    /** Dưới ngưỡng này (đơn vị %) thì kèm cảnh báo độ tin cậy. */
    static final float LOW_CONFIDENCE_THRESHOLD = 60.0f;

    private DiagnosisCareSupport() {
    }

    /**
     * Ngữ cảnh chăm sóc (nhiều dòng "Nhãn: giá trị") đưa vào prompt Gemini.
     * Ưu tiên quickParameters của payload, thiếu thì dùng các cột của plant_types.
     */
    public static String careContext(PlantType plantType) {
        if (plantType == null) {
            return null;
        }
        Object quick = plantType.getPayload() == null ? null : plantType.getPayload().get("quickParameters");
        if (quick instanceof Map<?, ?> params && !params.isEmpty()) {
            StringBuilder sb = new StringBuilder();
            appendLine(sb, "Ánh sáng", params.get("light"));
            appendLine(sb, "Tưới nước", params.get("watering"));
            appendLine(sb, "Đất", params.get("soil"));
            appendLine(sb, "Nhiệt độ", params.get("temperature"));
            if (!sb.isEmpty()) {
                return sb.toString().trim();
            }
        }
        StringBuilder sb = new StringBuilder();
        appendLine(sb, "Ánh sáng", plantType.getLightRequirement());
        if (plantType.getWateringIntervalDay() != null) {
            appendLine(sb, "Chu kỳ tưới", plantType.getWateringIntervalDay() + " ngày/lần");
        }
        appendLine(sb, "Đất", plantType.getSoilType());
        return sb.isEmpty() ? null : sb.toString().trim();
    }

    /**
     * Cảnh báo hiển thị cùng kết quả: cây ngoài 14 loại (ưu tiên) hoặc độ tin cậy thấp.
     * Trả về null khi không cần cảnh báo.
     */
    public static String cropWarning(Plant plant, boolean isCropMatch, Float confidence) {
        if (plant != null && !isCropMatch) {
            return "Loại cây này (" + plant.getPlantName() + ") chưa nằm trong danh mục 14 cây trồng tối ưu của mô hình AI. "
                    + "Kết quả phân tích mang tính chất tham khảo dựa trên nhận diện hình thái tổn thương phiến lá tương đồng.";
        }
        if (confidence != null && confidence < LOW_CONFIDENCE_THRESHOLD) {
            return "Độ tin cậy nhận diện ở mức trung bình (" + String.format("%.1f", confidence) + "%). "
                    + "Khuyến nghị quan sát kỹ biểu hiện thực tế hoặc chụp lại góc ảnh rõ nét hơn.";
        }
        return null;
    }

    /**
     * Hướng dẫn duy trì sức khỏe khi cây được chẩn đoán "khỏe mạnh", lấy thông số từ payload của
     * loại cây. Không có loại cây thì trả lời chung.
     */
    public static String healthyProtocol(PlantType plantType, String fallbackPlantName) {
        if (plantType == null) {
            return "Cây phát triển tốt. Duy trì chế độ tưới nước đều đặn và bón phân định kỳ theo nhu cầu từng giai đoạn.";
        }
        String plantName = plantType.getCommonName() != null ? plantType.getCommonName() : fallbackPlantName;
        StringBuilder sb = new StringBuilder();
        sb.append("Cây ").append(plantName).append(" đang trong trạng thái khỏe mạnh, không phát hiện dấu hiệu sâu bệnh hại.\n");

        Map<String, Object> payload = plantType.getPayload();
        if (payload != null && !payload.isEmpty()) {
            if (payload.get("quickParameters") instanceof Map<?, ?> quick) {
                appendBullet(sb, "Ánh sáng tối ưu", quick.get("light"));
                appendBullet(sb, "Chế độ tưới nước", quick.get("watering"));
                appendBullet(sb, "Đất và giá thể", quick.get("soil"));
            }
            if (payload.get("safetyNotes") instanceof List<?> safety && !safety.isEmpty()) {
                appendBullet(sb, "Lưu ý an toàn", safety.get(0));
            }
        } else {
            appendBullet(sb, "Ánh sáng", plantType.getLightRequirement());
            if (plantType.getWateringIntervalDay() != null) {
                sb.append("• Chu kỳ tưới: Khoảng ").append(plantType.getWateringIntervalDay())
                        .append(" ngày/lần tùy độ ẩm đất.\n");
            }
            appendBullet(sb, "Đất trồng", plantType.getSoilType());
        }
        sb.append("Duy trì chế độ dinh dưỡng hữu cơ và quan sát định kỳ để sớm phát hiện các bất thường.");
        return sb.toString();
    }

    private static void appendLine(StringBuilder sb, String label, Object value) {
        if (value != null && !value.toString().isBlank()) {
            sb.append(label).append(": ").append(value).append('\n');
        }
    }

    private static void appendBullet(StringBuilder sb, String label, Object value) {
        if (value != null && !value.toString().isBlank()) {
            sb.append("• ").append(label).append(": ").append(value).append('\n');
        }
    }
}
