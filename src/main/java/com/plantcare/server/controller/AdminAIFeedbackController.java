package com.plantcare.server.controller;

import com.plantcare.server.annotations.AuditLog;
import com.plantcare.server.dto.request.VerifyFeedbackRequest;
import com.plantcare.server.dto.response.AIFeedbackResponse;
import com.plantcare.server.service.interfaces.AIFeedbackService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/admin/ai-feedback")
@CrossOrigin
@RequiredArgsConstructor
@Tag(name = "Admin AI Management", description = "Quản trị viên thẩm định phản hồi AI và xuất tập dữ liệu huấn luyện")
public class AdminAIFeedbackController {

    private final AIFeedbackService feedbackService;

    @GetMapping("/pending")
    @Operation(summary = "Xem danh sách phản hồi chờ thẩm định", description = "Lấy các ca chẩn đoán bị người dùng báo sai hoặc chờ thẩm định lại (phân trang).")
    public ResponseEntity<Page<AIFeedbackResponse>> getPendingFeedback(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(feedbackService.getPendingFeedback(pageable));
    }

    @PutMapping("/{id}/verify")
    @Operation(summary = "Thẩm định và sửa nhãn bệnh chuẩn", description = "Admin hoặc chuyên gia nông nghiệp chọn nhãn bệnh chính xác và ghi chú chuyên môn.")
    @AuditLog(actionType = "UPDATE", targetEntity = "AIModelFeedback", description = "Thẩm định nhãn bệnh cho phản hồi AI")
    public ResponseEntity<AIFeedbackResponse> verifyFeedback(
            @PathVariable Integer id,
            @Valid @RequestBody VerifyFeedbackRequest request) {
        AIFeedbackResponse response = feedbackService.verifyFeedback(id, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping(value = "/export-dataset", produces = "application/zip")
    @Operation(summary = "Xuất tập dữ liệu huấn luyện (Dataset Export)", description = "Đóng gói toàn bộ ảnh gốc và nhãn đã thẩm định thành file ZIP kèm file annotations.json để tải về phục vụ retrain.")
    @AuditLog(actionType = "EXPORT", targetEntity = "AIModelFeedback", description = "Xuất file ZIP tập dữ liệu AI để huấn luyện lại")
    public ResponseEntity<byte[]> exportDataset() {
        byte[] zipBytes = feedbackService.exportDatasetZip();
        String filename = "plantcare_dataset_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")) + ".zip";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("application/zip"))
                .body(zipBytes);
    }
}
