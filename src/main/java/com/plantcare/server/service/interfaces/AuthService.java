package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.LoginRequest;
import com.plantcare.server.dto.request.RegisterRequest;
import com.plantcare.server.dto.response.AuthResponse;

public interface AuthService {

    // Chuc nang Dang ky tai khoan nguoi dung
    AuthResponse register(RegisterRequest request);

    // Chuc nang Dang nhap tai khoan nguoi dung
    AuthResponse login(LoginRequest request);
}
