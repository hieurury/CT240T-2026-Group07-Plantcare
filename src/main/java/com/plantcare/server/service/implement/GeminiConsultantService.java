package com.plantcare.server.service.implement;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

@Service
@Slf4j
public class GeminiConsultantService {

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    public String consultAdvice(String plantName, String diseaseName, String symptoms, String treatmentProtocol) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return "Khuyến nghị tự động từ hệ thống PlantCare: Hãy cách ly cây bị bệnh, cắt tỉa vùng lá tổn thương và làm theo các bước điều trị đã cung cấp ở trên.";
        }

        try {
            String prompt = String.format(
                "Bạn là chuyên gia nông nghiệp và bác sĩ cây trồng thông minh của hệ thống PlantCare. " +
                "Cây trồng: %s. Chẩn đoán bệnh: %s. Triệu chứng quan sát: %s. " +
                "Phác đồ khuyến nghị cơ bản: %s. " +
                "Hãy đưa ra lời khuyên ngắn gọn (khoảng 3-4 câu, thực tế, dễ hiểu) dành cho người làm vườn về cách chăm sóc, lưu ý về tưới tiêu, phân bón và cách ngăn ngừa bệnh lây lan sang các cây khác.",
                plantName != null ? plantName : "Cây trồng",
                diseaseName,
                symptoms != null ? symptoms : "Không có",
                treatmentProtocol != null ? treatmentProtocol : "Không có"
            );

            String requestBody = objectMapper.writeValueAsString(Map.of(
                "contents", new Object[]{
                    Map.of("parts", new Object[]{
                        Map.of("text", prompt)
                    })
                }
            ));

            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + geminiApiKey;

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .timeout(Duration.ofSeconds(15))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                JsonNode root = objectMapper.readTree(response.body());
                JsonNode candidates = root.path("candidates");
                if (candidates.isArray() && !candidates.isEmpty()) {
                    String advice = candidates.get(0)
                            .path("content")
                            .path("parts")
                            .get(0)
                            .path("text")
                            .asText();
                    return advice.trim();
                }
            } else {
                log.warn("Gemini API tra ve loi status {}: {}", response.statusCode(), response.body());
            }
        } catch (Exception e) {
            log.warn("Loi khi goi Gemini AI consultation: {}", e.getMessage());
        }

        return "Khuyến nghị từ PlantCare: Hãy cách ly cây bị bệnh, loại bỏ các lá hỏng và đảm bảo cây được đặt nơi thoáng khí, đủ ánh sáng.";
    }
}
