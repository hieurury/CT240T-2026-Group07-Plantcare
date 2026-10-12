package com.plantcare.server.controller;

import com.plantcare.server.dto.response.AdminAuditLogResponse;
import com.plantcare.server.service.interfaces.AdminAuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/admin/audit-logs")
@RequiredArgsConstructor
@CrossOrigin
public class AdminAuditController {

    private final AdminAuditLogService service;

    // [GET] /admin/audit-logs
    @GetMapping
    public ResponseEntity<Page<AdminAuditLogResponse>> getAuditLogs(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) String actionType,
        @RequestParam(required = false) String targetEntity,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDirection
    ) {
        Sort sort = sortDirection.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<AdminAuditLogResponse> logs = service.getAuditLogs(
            keyword,
            actionType,
            targetEntity,
            startDate,
            endDate,
            pageable
        );
        return ResponseEntity.ok(logs);
    }
}
