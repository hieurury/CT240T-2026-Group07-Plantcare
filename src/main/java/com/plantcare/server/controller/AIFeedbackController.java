package com.plantcare.server.controller;

import com.plantcare.server.dto.request.AIFeedbackRequest;
import com.plantcare.server.dto.response.AIFeedbackResponse;
import com.plantcare.server.service.interfaces.AIFeedbackService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ai/feedback")
@CrossOrigin
@RequiredArgsConstructor
@Tag(name = "AI Feedback", description = "Tiếp nhận phản hồi và báo cáo sai sót từ người dùng cho các kết quả chẩn đoán AI")
public class AIFeedbackController {

    private final AIFeedbackService feedbackService;

    @PostMapping
    @Operation(summary = "Gửi phản hồi báo sai chẩn đoán AI", description = "Người dùng gửi góp ý nếu thấy AI chẩn đoán chưa chuẩn xác, hỗ trợ quá trình hoàn thiện mô hình.")
    public ResponseEntity<AIFeedbackResponse> submitFeedback(@Valid @RequestBody AIFeedbackRequest request) {
        AIFeedbackResponse response = feedbackService.submitFeedback(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
