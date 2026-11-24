package com.plantcare.server.service.implement;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.plantcare.server.dto.response.AiConsultAdvice;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class GroqConsultantService {

    public record ConsultResult(String advice, String error, AiConsultAdvice structured) {
        public ConsultResult(String advice, String error) {
            this(advice, error, null);
        }

        public boolean ok() {
            return error == null && (advice != null && !advice.isBlank() || structured != null);
        }
    }

    @Value("${groq.api.key:}")
    private String groqApiKey;

    @Value("${groq.model:openai/gpt-oss-20b}")
    private String groqModel;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    public ConsultResult consultAdvice(String plantName, String diseaseName, String symptoms, String treatmentProtocol,
                                       String careContext, String warningContext) {
        if (groqApiKey == null || groqApiKey.isBlank()) {
            return new ConsultResult(null,
                    "Chưa cấu hình khóa Bác sĩ AI. Thêm GROQ_API_KEY vào file .env rồi khởi động lại máy chủ.",
                    null);
        }

        String prompt = buildPrompt(plantName, diseaseName, symptoms, treatmentProtocol, careContext, warningContext);

        try {
            String requestBody = objectMapper.writeValueAsString(Map.of(
                    "model", groqModel,
                    "messages", List.of(Map.of("role", "user", "content", prompt)),
                    "max_tokens", 500,
                    "temperature", 0.35,
                    "response_format", Map.of("type", "json_object")
            ));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.groq.com/openai/v1/chat/completions"))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + groqApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .timeout(Duration.ofSeconds(20))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            JsonNode root = objectMapper.readTree(response.body());
            int status = response.statusCode();

            if (status == 200) {
                JsonNode choices = root.path("choices");
                if (choices.isArray() && !choices.isEmpty()) {
                    String text = choices.get(0).path("message").path("content").asText();
                    if (text != null && !text.isBlank()) {
                        return parseAdvice(text.trim());
                    }
                }
                return new ConsultResult(null, "Bác sĩ AI không trả về nội dung. Vui lòng thử lại sau.", null);
            }

            String apiMessage = root.path("error").path("message").asText("");
            String apiCode = root.path("error").path("code").asText("");
            log.warn("Groq status {} code={}: {}", status, apiCode, apiMessage);
            return new ConsultResult(null, userFacingError(status, apiCode, apiMessage), null);
        } catch (Exception e) {
            log.warn("Loi khi goi Groq: {}", e.getMessage());
            return new ConsultResult(null, "Không kết nối được Bác sĩ AI. Kiểm tra mạng rồi thử lại.", null);
        }
    }

    ConsultResult parseAdvice(String text) {
        try {
            String json = extractJson(text);
            JsonNode node = objectMapper.readTree(json);
            AiConsultAdvice structured = AiConsultAdvice.builder()
                    .summary(textOrNull(node, "summary"))
                    .actions(stringList(node.path("actions")))
                    .watering(textOrNull(node, "watering"))
                    .light(textOrNull(node, "light"))
                    .fertilizer(textOrNull(node, "fertilizer"))
                    .caution(textOrNull(node, "caution"))
                    .build();
            String summary = structured.getSummary();
            if (summary == null || summary.isBlank()) {
                summary = text;
                structured.setSummary(summary);
            }
            return new ConsultResult(summary, null, structured);
        } catch (Exception e) {
            log.warn("Khong parse duoc JSON loi khuyen, dung van ban tho: {}", e.getMessage());
            return new ConsultResult(text, null, AiConsultAdvice.builder().summary(text).build());
        }
    }

    private static String extractJson(String text) {
        String trimmed = text.trim();
        int start = trimmed.indexOf('{');
        int end = trimmed.lastIndexOf('}');
        if (start >= 0 && end > start) {
            return trimmed.substring(start, end + 1);
        }
        return trimmed;
    }

    private static String textOrNull(JsonNode node, String field) {
        String v = node.path(field).asText(null);
        return v == null || v.isBlank() ? null : v.trim();
    }

    private static List<String> stringList(JsonNode node) {
        if (!node.isArray()) {
            return List.of();
        }
        java.util.ArrayList<String> out = new java.util.ArrayList<>();
        for (JsonNode item : node) {
            String v = item.asText("");
            if (!v.isBlank()) {
                out.add(v.trim());
            }
        }
        return out;
    }

    public static String userFacingError(int status, String apiCode, String apiMessage) {
        String blob = ((apiCode == null ? "" : apiCode) + " " + (apiMessage == null ? "" : apiMessage)).toLowerCase();
        if (status == 429 || blob.contains("rate_limit") || blob.contains("tokens per")
                || blob.contains("quota") || blob.contains("tpm") || blob.contains("too many")) {
            return "Bác sĩ AI tạm hết lượt miễn phí (hết token/giới hạn phút). Đợi vài phút rồi bấm Tham vấn lại — không cần đổi khóa.";
        }
        if (status == 404 || blob.contains("model_not_found") || blob.contains("does not exist")) {
            return "Model Bác sĩ AI không còn trên Groq. Đặt GROQ_MODEL=openai/gpt-oss-20b trong .env rồi khởi động lại máy chủ.";
        }
        if (status == 401 || blob.contains("invalid api key") || blob.contains("unauthorized")) {
            return "Khóa Bác sĩ AI không hợp lệ. Kiểm tra GROQ_API_KEY rồi khởi động lại máy chủ.";
        }
        if (status == 413 || blob.contains("context_length") || blob.contains("too large")) {
            return "Nội dung gửi Bác sĩ AI quá dài. Thử chẩn đoán lại với ít thông tin hơn.";
        }
        if (status >= 500) {
            return "Máy chủ Bác sĩ AI đang bận. Vui lòng thử lại sau ít phút.";
        }
        if (apiMessage != null && !apiMessage.isBlank()) {
            return "Bác sĩ AI chưa trả lời được. " + apiMessage;
        }
        return "Bác sĩ AI chưa trả lời được (mã " + status + "). Vui lòng thử lại.";
    }

    private String buildPrompt(String plantName, String diseaseName, String symptoms, String treatmentProtocol,
                               String careContext, String warningContext) {
        StringBuilder sb = new StringBuilder();
        sb.append("Bạn là chuyên gia nông nghiệp và bác sĩ cây trồng của hệ thống PlantCare.\n");
        sb.append("Cây trồng: ").append(plantName != null ? plantName : "Cây trồng").append(".\n");
        sb.append("Chẩn đoán bệnh: ").append(diseaseName).append(".\n");
        sb.append("Triệu chứng quan sát: ").append(symptoms != null ? symptoms : "Không có").append(".\n");
        sb.append("Phác đồ khuyến nghị cơ bản: ").append(treatmentProtocol != null ? treatmentProtocol : "Không có").append(".\n");
        if (careContext != null && !careContext.isBlank()) {
            sb.append("Đặc tính chăm sóc từ cẩm nang cây: ").append(careContext).append(".\n");
        }
        if (warningContext != null && !warningContext.isBlank()) {
            sb.append("Lưu ý ngữ cảnh nhận diện: ").append(warningContext).append(".\n");
        }
        sb.append("Viết lời khuyên riêng cho CA BỆNH này (đừng lặp lại cẩm nang loài một cách máy móc).\n");
        sb.append("Chỉ trả JSON, không markdown, đúng schema:\n");
        sb.append("{\"summary\":\"1-2 câu tóm tắt\",\"actions\":[\"việc cần làm 1\",\"việc 2\",\"việc 3\"],");
        sb.append("\"watering\":\"tưới nước cho ca này\",\"light\":\"ánh sáng cho ca này\",");
        sb.append("\"fertilizer\":\"phân bón / dinh dưỡng\",\"caution\":\"lưu ý an toàn hoặc khi nào cần chuyên gia\"}\n");
        sb.append("Tiếng Việt, ngắn, thực tế, mỗi trường tối đa 2 câu.");
        return sb.toString();
    }
}
