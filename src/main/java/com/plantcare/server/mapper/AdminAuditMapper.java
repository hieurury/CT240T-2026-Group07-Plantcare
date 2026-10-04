package com.plantcare.server.mapper;

import com.plantcare.server.dto.response.AdminAuditLogResponse;
import com.plantcare.server.entity.AdminAuditLog;
import org.springframework.stereotype.Component;

@Component
public class AdminAuditMapper {

    public AdminAuditLogResponse toResponse(AdminAuditLog entity) {
        return new AdminAuditLogResponse(
            entity.getId(),
            entity.getAdminUser().getId(),
            entity.getAdminUser().getEmail(),
            entity.getActionType(),
            entity.getTargetEntity(),
            entity.getTargetUser().getId(),
            entity.getIpAddress(),
            entity.getReason(),
            entity.getUserAgent(),
            entity.getHttpMethods(),
            entity.getRequestUri(),
            entity.getStatusCode(),
            entity.getCreatedAt()
        );
    }
}
