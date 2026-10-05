package com.plantcare.server.controller;

import com.plantcare.server.dto.request.CareLogRequest;
import com.plantcare.server.dto.response.CareLogResponse;
import com.plantcare.server.service.interfaces.CareLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/care-logs")
@CrossOrigin
@RequiredArgsConstructor
public class CareLogController {

    private final CareLogService careLogService;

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
