package com.plantcare.server.controller;

import com.plantcare.server.annotations.AuditLog;
import com.plantcare.server.service.interfaces.AdminAuditLogService;
import com.plantcare.server.service.interfaces.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin")
public class AdminController {

    private final AdminAuditLogService auditLogService;
    private final AdminService adminService;

    // [PUT] /admin/lock-user?email={email}
    @PutMapping("/lock-user")
    @AuditLog(
        actionType = "LOCK_USER",
        targetEntity = "User",
        description = "Khóa tài khoản người dùng có email: {email}"
    )
    public Integer lockUser(@RequestParam(name = "email") String email) {
        return adminService.lockUserAccountByEmail(email);
    }
}
