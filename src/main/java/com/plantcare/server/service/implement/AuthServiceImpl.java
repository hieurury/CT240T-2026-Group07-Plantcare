package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.LoginRequest;
import com.plantcare.server.dto.request.RegisterRequest;
import com.plantcare.server.dto.response.AuthResponse;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.Role;
import com.plantcare.server.enums.UserStatus;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.AuthService;
import com.plantcare.server.service.interfaces.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (repository.existsByEmail(request.getEmail())) {
            throw new BusinessException(ErrorCode.EMAIL_ALREADY_EXISTS, "Email đã tồn tại: " + request.getEmail());
        }

        // Tao User moi tu request va luu vao database
        User user = User.builder()
            .fullName(request.getFullName())
            .email(request.getEmail())
            .password_hash(passwordEncoder.encode(request.getPassword())) // MẬT KHẨU ĐƯỢC MÃ HÓA BCRYPT
            .phone(request.getPhone())
            .role(Role.ROLE_USER) // Mặc định là ROLE_USER
            .userStatus(UserStatus.ACTIVE) // Mặc định là ACTIVE
            .build();

        // Save User
        repository.save(user);

        // Tạo JWT Token cho User mới
        String jwtToken = jwtService.generateToken(user);

        return AuthResponse.builder()
            .id(user.getId())
            .email(user.getEmail())
            .fullName(user.getFullName())
            .role(user.getRole().name())
            .token(jwtToken)
            .build();
    }

    // Dang Nhap
    @Override
    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    request.getEmail(),
                    request.getPassword()
                )
            );
        } catch (BadCredentialsException e) {
            throw new BusinessException(
                ErrorCode.INVALID_CREDENTIALS,
                "Email hoặc mật khẩu không đúng"
            );
        }

        User existingUser = repository.findByEmail(request.getEmail())
            .orElseThrow(() -> new BusinessException(
                ErrorCode.EMAIL_NOT_FOUND,
                "Không tìm thấy người dùng với email: " + request.getEmail()
            ));

        if (existingUser.getUserStatus() == UserStatus.LOCKED) {
            throw new BusinessException(
                ErrorCode.USER_LOCKED,
                "Tài khoản người dùng bị khóa: " + request.getEmail()
            );
        }
        // Tao JWT Token cho User
        String jwtToken = jwtService.generateToken(existingUser);

        return AuthResponse.builder()
            .id(existingUser.getId())
            .email(existingUser.getEmail())
            .fullName(existingUser.getFullName())
            .role(existingUser.getRole().name())
            .token(jwtToken)
            .build();
    }
}
