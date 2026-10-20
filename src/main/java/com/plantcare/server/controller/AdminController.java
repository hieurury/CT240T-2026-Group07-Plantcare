package com.plantcare.server.controller;

import com.plantcare.server.annotations.AuditLog;
import com.plantcare.server.dto.response.UserResponse;
import com.plantcare.server.service.interfaces.AdminAuditLogService;
import com.plantcare.server.service.interfaces.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin")
@CrossOrigin
public class AdminController {

    private final AdminAuditLogService auditLogService;
    private final AdminService adminService;

    // [GET] /admin/users
    @GetMapping("/users")
    public List<UserResponse> getAll() {
        return adminService.getAll();
    }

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
