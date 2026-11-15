package com.plantcare.server.controller;

import com.plantcare.server.dto.request.*;
import com.plantcare.server.dto.response.AuthResponse;
import com.plantcare.server.service.interfaces.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // Dang ky tai khoan
    // [POST] /auth/register
    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    // Dang nhap tai khoan
    // [POST] /auth/login
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    // Lam moi Access Token bang Refresh Token
    // [POST] /auth/refresh-token
    @PostMapping("/refresh-token")
    public AuthResponse refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        return authService.refreshToken(request);
    }

    // Dang xuat
    // [POST] /auth/logout
    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        authService.logout(email);
        return ResponseEntity.ok(Map.of("message", "Đăng xuất thành công"));
    }

    // Dang nhap bang Google OAuth
    // [POST] /auth/google
    @PostMapping("/google")
    public AuthResponse googleLogin(@Valid @RequestBody GoogleAuthRequest request) {
        return authService.loginWithGoogle(request);
    }

    // Quen mat khau - Gui OTP qua Gmail
    // [POST] /auth/forgot-password
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        return ResponseEntity.ok(Map.of("message", "Mã xác nhận OTP đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư."));
    }

    // Xac nhan ma OTP
    // [POST] /auth/verify-otp
    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        boolean verified = authService.verifyOtp(request);
        return ResponseEntity.ok(Map.of("valid", verified, "message", "Mã xác nhận hợp lệ"));
    }

    // Dat lai mat khau moi
    // [POST] /auth/reset-password
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(Map.of("message", "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới."));
    }
}
