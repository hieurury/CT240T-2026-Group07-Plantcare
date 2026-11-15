package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.*;
import com.plantcare.server.dto.response.AuthResponse;

public interface AuthService {

    // Chuc nang Dang ky tai khoan nguoi dung
    AuthResponse register(RegisterRequest request);

    // Chuc nang Dang nhap tai khoan nguoi dung
    AuthResponse login(LoginRequest request);

    // Làm mới Access Token từ Refresh Token
    AuthResponse refreshToken(RefreshTokenRequest request);

    // Đăng xuất và thu hồi Refresh Token
    void logout(String email);

    // Đăng nhập / Đăng ký bằng tài khoản Google
    AuthResponse loginWithGoogle(GoogleAuthRequest request);

    // Quên mật khẩu - gửi OTP qua Gmail
    void forgotPassword(ForgotPasswordRequest request);

    // Xác nhận mã OTP
    boolean verifyOtp(VerifyOtpRequest request);

    // Đặt lại mật khẩu mới
    void resetPassword(ResetPasswordRequest request);
}
