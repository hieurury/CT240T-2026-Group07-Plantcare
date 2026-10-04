package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.response.AdminAuditLogResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;

public interface AdminAuditLogService {
    Page<AdminAuditLogResponse> getAuditLogs(
        String keyword,
        String actionType,
        String targetEntity,
        LocalDateTime startDate,
        LocalDateTime endDate,
        Pageable pageable
    );
}
