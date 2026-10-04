package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class AdminAuditLogResponse {

    private Integer id;

    private Integer adminUserId;

    private String adminUserEmail;

    private String actionType;

    private String targetEntity;

    private Integer targetUserId;

    private String ipAddress;

    private String reason;

    private String userAgent;

    private String httpMethods;

    private String requestUri;

    private Integer statusCode;

    private LocalDateTime createdAt;
}
