package com.plantcare.server.aspect;

import com.plantcare.server.annotations.AuditLog;
import com.plantcare.server.entity.AdminAuditLog;
import com.plantcare.server.entity.User;
import com.plantcare.server.repository.AdminAuditLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.lang.reflect.Method;

@Aspect
@Component
@RequiredArgsConstructor
@Slf4j
public class AuditLogAspect {

    private final AdminAuditLogRepository adminAuditLogRepository;

    @Around("@annotation(com.plantcare.server.annotations.AuditLog)")
    public Object logAdminAction(ProceedingJoinPoint joinPoint) throws Throwable {
        HttpServletRequest request = getCurrentHttpRequest();

        Object result = null;
        int statusCode = 200;

        try {
            result = joinPoint.proceed();
        } catch (Throwable ex) {
            statusCode = 500;
            throw ex;
        } finally {
            try {
                saveLog(joinPoint, request, statusCode);
            } catch (Exception e) {
                log.error("Lỗi khi lưu Admin Audit Log: ", e);
            }
        }

        return result;
    }

    private void saveLog(ProceedingJoinPoint joinPoint, HttpServletRequest request, int statusCode) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        // Chỉ lưu log nếu đối tượng thực hiện là Admin đã đăng nhập
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof User)) {
            return;
        }

        User admin = (User) auth.getPrincipal();

        // Đọc Annotation @AuditLog trên method
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        AuditLog auditAnnotation = method.getAnnotation(AuditLog.class);

        if (auditAnnotation != null) {
            AdminAuditLog auditLog = AdminAuditLog.builder()
                    .adminUser(admin)
                    .actionType(auditAnnotation.actionType())
                    .targetEntity(auditAnnotation.targetEntity())
                    .ipAddress(getClientIpAddress(request))
                    .userAgent(request.getHeader("User-Agent"))
                    .httpMethods(request.getMethod())
                    .requestUri(request.getRequestURI())
                    .statusCode(statusCode)
                    .reason(auditAnnotation.description())
                    .build();

            adminAuditLogRepository.save(auditLog);
        }
    }

    private HttpServletRequest getCurrentHttpRequest() {
        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

        return attrs != null ? attrs.getRequest() : null;
    }

    private String getClientIpAddress(HttpServletRequest request) {
        if (request == null) {
            return "UNKNOWN";
        }

        String ipAddress = request.getHeader("X-Forwarded-For");

        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
            ipAddress = request.getHeader("Proxy-Client-IP");
        }

        return ipAddress;
    }
}
