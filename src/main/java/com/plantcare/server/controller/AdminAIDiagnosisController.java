package com.plantcare.server.controller;

import com.plantcare.server.dto.response.AdminDiagnosisResponse;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.service.interfaces.AdminDiagnosisService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/admin/ai-diagnoses")
@CrossOrigin
@RequiredArgsConstructor
@Tag(name = "Admin AI Management", description = "Quản trị viên xem danh sách chẩn đoán AI của mọi người dùng")
public class AdminAIDiagnosisController {

    private final AdminDiagnosisService adminDiagnosisService;

    // [GET] /admin/ai-diagnoses?page=&size=&from=&to=&status=  (chỉ ROLE_ADMIN qua /admin/**)
    @GetMapping
    @Operation(summary = "Danh sách chẩn đoán của tất cả người dùng", description = "Phân trang (size tối đa 200), mới nhất lên đầu. Lọc tùy chọn theo ngày (from, to: yyyy-MM-dd) và trạng thái chẩn đoán.")
    public ResponseEntity<Page<AdminDiagnosisResponse>> getDiagnoses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) DiagnosisStatus status) {
        return ResponseEntity.ok(adminDiagnosisService.search(from, to, status, page, size));
    }
}
