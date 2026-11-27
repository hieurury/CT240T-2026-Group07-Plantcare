package com.plantcare.server.controller;

import com.plantcare.server.dto.request.CareLogRequest;
import com.plantcare.server.dto.response.CareLogResponse;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.service.interfaces.CareLogService;
import com.plantcare.server.service.interfaces.CareScheduleService;
import com.plantcare.server.service.interfaces.StorageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/care-logs")
@CrossOrigin
@RequiredArgsConstructor
public class CareLogController {

    private static final long MAX_IMAGE_BYTES = 10L * 1024 * 1024;
    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final CareLogService careLogService;
    private final CareScheduleService careScheduleService;
    private final StorageService storageService;

    @GetMapping
    public ResponseEntity<List<CareLogResponse>> getAllCareLogs() {
        return ResponseEntity.ok(careLogService.getAll());
    }

    // param: careScheduleId
    @GetMapping("/schedule")
    public ResponseEntity<List<CareLogResponse>> getCareLogsByCareSchedule(
            @RequestParam Integer careScheduleId) {
        return ResponseEntity.ok(careLogService.getAllByCareScheduleId(careScheduleId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CareLogResponse> getCareLogById(@PathVariable Integer id) {
        return ResponseEntity.ok(careLogService.getById(id));
    }

    @PostMapping
    public ResponseEntity<CareLogResponse> createCareLog(@Valid @RequestBody CareLogRequest request) {
        return ResponseEntity.ok(careLogService.create(request));
    }

    // Tao nhat ky kem anh (multipart). Mapping JSON o tren giu nguyen contract cu.
    // Anh duoc luu bang StorageService (Supabase hoac uploads/ai/) va gan vao logImageUrl.
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CareLogResponse> createCareLogWithImage(
            @RequestParam("careScheduleId") Integer careScheduleId,
            @RequestParam(value = "performedAt", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate performedAt,
            @RequestParam(value = "healthNote", required = false) String healthNote,
            @RequestParam(value = "imageFile", required = false) MultipartFile imageFile) {

        boolean hasImage = imageFile != null && !imageFile.isEmpty();
        if (hasImage) {
            validateImage(imageFile);
        }

        // Kiem tra lich ton tai truoc khi upload de tranh de lai anh mo coi.
        careScheduleService.getById(careScheduleId);

        CareLogRequest request = CareLogRequest.builder()
                .performedAt(performedAt)
                .healthNote(healthNote)
                .careScheduleId(careScheduleId)
                .logImageUrl(hasImage ? storageService.uploadImage(imageFile) : null)
                .build();
        return ResponseEntity.ok(careLogService.create(request));
    }

    private void validateImage(MultipartFile file) {
        if (file.getContentType() == null || !ALLOWED_IMAGE_TYPES.contains(file.getContentType())) {
            throw new BusinessException(ErrorCode.IMAGE_INVALID_FORMAT);
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new BusinessException(ErrorCode.IMAGE_TOO_LARGE);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<CareLogResponse> updateCareLog(
            @PathVariable Integer id,
            @Valid @RequestBody CareLogRequest request) {
        return ResponseEntity.ok(careLogService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCareLog(@PathVariable Integer id) {
        careLogService.delete(id);
        return ResponseEntity.ok().build();
    }
}
