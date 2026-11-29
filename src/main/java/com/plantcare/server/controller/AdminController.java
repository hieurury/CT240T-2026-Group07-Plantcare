package com.plantcare.server.controller;

import com.plantcare.server.annotations.AuditLog;
import com.plantcare.server.dto.request.RegisterRequest;
import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.dto.response.DashboardStatsResponse;
import com.plantcare.server.dto.response.UserResponse;
import com.plantcare.server.service.interfaces.AdminAuditLogService;
import com.plantcare.server.service.interfaces.AdminDashboardService;
import com.plantcare.server.service.interfaces.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin")
@CrossOrigin
public class AdminController {

    private final AdminAuditLogService auditLogService;
    private final AdminService adminService;
    private final AdminDashboardService dashboardService;

    // [GET] /admin/dashboard/stats
    @GetMapping("/dashboard/stats")
    @Operation(summary = "Lấy dữ liệu thống kê tổng quan hệ thống", description = "Trả về tổng số cây, loại cây, tài khoản, số tập tin huấn luyện, lượt chẩn đoán và biểu đồ phân tích.")
    public DashboardStatsResponse getDashboardStats() {
        return dashboardService.getDashboardStats();
    }

    // [GET] /admin/users
    @GetMapping("/users")
    public List<UserResponse> getAll() {
        return adminService.getAll();
    }

    // [PUT] /admin/users?email={email}
    @PutMapping(value = "/users", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Cập nhật thông tin người dùng", description = "Cập nhật thông tin người dùng dựa trên email. Nếu muốn cập nhật ảnh đại diện, hãy gửi kèm file ảnh trong request.")
    @AuditLog(
        actionType = "UPDATE_USER",
        targetEntity = "User",
        description = "Cập nhật thông tin người dùng có email: {email}"
    )
    public UserResponse updateUser(
        @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(
                mediaType = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE
            )
        )
        @ModelAttribute @Valid UserRequest request
    ) {
        return adminService.update(request.getEmail(), request);
    }

    // [POST] /admin/users
    @PostMapping(value = "/users", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Tạo người dùng mới", description = "Tạo một người dùng mới với thông tin được cung cấp. Nếu muốn thêm ảnh đại diện, hãy gửi kèm file ảnh trong request.")
    @AuditLog(
        actionType = "CREATE_USER",
        targetEntity = "User",
        description = "Tạo người dùng mới với email: {email}"
    )
    public UserResponse createUser(
        @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(
                mediaType = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE
            )
        )
        @ModelAttribute @Valid UserRequest request
    ) {
        return adminService.create(request);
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
