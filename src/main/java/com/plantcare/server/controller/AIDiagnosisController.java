package com.plantcare.server.controller;

import com.plantcare.server.dto.response.AIDiagnosisHistoryResponse;
import com.plantcare.server.dto.response.DiagnosisResponse;
import com.plantcare.server.service.interfaces.AIDiagnosisService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/ai")
@CrossOrigin
@RequiredArgsConstructor
@Tag(name = "AI Diagnosis", description = "Chẩn đoán bệnh cây trồng thông minh qua hình ảnh và quản lý lịch sử")
public class AIDiagnosisController {

    private final AIDiagnosisService aiDiagnosisService;

    @PostMapping(value = "/diagnose", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Chẩn đoán bệnh cây trồng qua ảnh", description = "Tải 1 ảnh hoặc 2–3 góc cận lá của cùng một cây. Đối chiếu xác suất gốc từng ảnh trước hợp nhất; từ chối khi có bằng chứng khác loài, không khớp cây đã chọn hoặc chưa đủ chắc chắn. Mô hình chỉ phân loại ảnh, không đếm cây hay xác minh các ảnh là cùng một cá thể.")
    public ResponseEntity<DiagnosisResponse> diagnose(
            @RequestParam(value = "imageFile", required = false) MultipartFile imageFile,
            @RequestParam(value = "imageFiles", required = false) java.util.List<MultipartFile> imageFiles,
            @RequestParam(value = "plantId", required = false) Integer plantId,
            @RequestParam(value = "saveToProfile", required = false, defaultValue = "false") Boolean saveToProfile) {
        java.util.List<MultipartFile> files = new java.util.ArrayList<>();
        if (imageFiles != null) {
            for (MultipartFile f : imageFiles) {
                if (f != null && !f.isEmpty()) {
                    files.add(f);
                }
            }
        }
        if (files.isEmpty() && imageFile != null && !imageFile.isEmpty()) {
            files.add(imageFile);
        }
        DiagnosisResponse response = aiDiagnosisService.diagnose(files, plantId, saveToProfile);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    @Operation(summary = "Lấy lịch sử chẩn đoán của người dùng", description = "Trả về danh sách các lần quét bệnh trước đó (phân trang, mới nhất lên đầu).")
    public ResponseEntity<Page<AIDiagnosisHistoryResponse>> getUserHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(aiDiagnosisService.getUserHistory(pageable));
    }

    @GetMapping("/history/{id}")
    @Operation(summary = "Xem chi tiết một lần chẩn đoán", description = "Trả về đầy đủ thông tin bệnh, phác đồ điều trị và tư vấn chuyên sâu của lần chẩn đoán theo ID.")
    public ResponseEntity<DiagnosisResponse> getHistoryDetail(@PathVariable Integer id) {
        return ResponseEntity.ok(aiDiagnosisService.getHistoryDetail(id));
    }

    @PostMapping("/history/{id}/consult-gemini")
    @Operation(summary = "Tư vấn chuyên sâu từ bác sĩ AI", description = "Gọi Bác sĩ AI (Groq) để nhận lời khuyên chăm sóc riêng cho ca bệnh này.")
    public ResponseEntity<DiagnosisResponse> consultGemini(@PathVariable Integer id) {
        return ResponseEntity.ok(aiDiagnosisService.consultGemini(id));
    }

    @PutMapping("/history/{id}/link-plant")
    @Operation(summary = "Liên kết ca chẩn đoán với cây trong vườn", description = "Gán cây trồng trong vườn vào ca chẩn đoán và đồng bộ trạng thái sức khỏe của cây.")
    public ResponseEntity<DiagnosisResponse> linkPlantToHistory(
            @PathVariable Integer id,
            @RequestParam("plantId") Integer plantId) {
        return ResponseEntity.ok(aiDiagnosisService.linkPlantToHistory(id, plantId));
    }

    @PutMapping("/history/{id}/save")
    @Operation(summary = "Lưu kết quả chẩn đoán vào hồ sơ cá nhân", description = "Lưu chính thức ca chẩn đoán vào lịch sử của người dùng và gán vào cây trồng trong vườn.")
    public ResponseEntity<DiagnosisResponse> saveHistoryToProfile(
            @PathVariable Integer id,
            @RequestParam(value = "plantId", required = false) Integer plantId) {
        return ResponseEntity.ok(aiDiagnosisService.saveHistoryToProfile(id, plantId));
    }
}
