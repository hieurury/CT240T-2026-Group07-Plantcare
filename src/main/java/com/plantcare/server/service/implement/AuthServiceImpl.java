package com.plantcare.server.service.implement;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.plantcare.server.dto.request.*;
import com.plantcare.server.dto.response.AuthResponse;
import com.plantcare.server.entity.PasswordResetOtp;
import com.plantcare.server.entity.RefreshToken;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.Role;
import com.plantcare.server.enums.UserStatus;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.repository.PasswordResetOtpRepository;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.AuthService;
import com.plantcare.server.service.interfaces.JwtService;
import com.plantcare.server.service.interfaces.MailService;
import com.plantcare.server.service.interfaces.RefreshTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Collections;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final RefreshTokenService refreshTokenService;
    private final PasswordResetOtpRepository otpRepository;
    private final MailService mailService;

    @Value("${google.client-id:}")
    private String googleClientId;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (repository.existsByEmail(request.getEmail())) {
            throw new BusinessException(ErrorCode.EMAIL_ALREADY_EXISTS, "Email đã tồn tại: " + request.getEmail());
        }

        // Tao User moi tu request va luu vao database
        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password_hash(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(Role.ROLE_USER)
                .userStatus(UserStatus.ACTIVE)
                .build();

        repository.save(user);

        return buildAuthResponse(user);
    }

    @Override
    @Transactional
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

        return buildAuthResponse(existingUser);
    }

    @Override
    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken token = refreshTokenService.findByToken(request.getRefreshToken());
        refreshTokenService.verifyExpiration(token);

        User user = token.getUser();
        if (user.getUserStatus() == UserStatus.LOCKED) {
            throw new BusinessException(ErrorCode.USER_LOCKED, "Tài khoản người dùng đã bị khóa");
        }

        String newAccessToken = jwtService.generateToken(user);
        return AuthResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .token(newAccessToken)
                .refreshToken(token.getToken())
                .expiresIn(jwtService.getJwtExpiration())
                .build();
    }

    @Override
    @Transactional
    public void logout(String email) {
        if (email != null) {
            repository.findByEmail(email).ifPresent(refreshTokenService::revokeToken);
        }
    }

    @Override
    @Transactional
    public AuthResponse loginWithGoogle(GoogleAuthRequest request) {
        String email;
        String name;
        String picture = null;

        try {
            GoogleIdTokenVerifier.Builder verifierBuilder = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(),
                    GsonFactory.getDefaultInstance()
            );

            if (googleClientId != null && !googleClientId.isBlank() && !googleClientId.contains("your-google-client-id")) {
                verifierBuilder.setAudience(Collections.singletonList(googleClientId));
            }

            GoogleIdTokenVerifier verifier = verifierBuilder.build();
            GoogleIdToken idToken = verifier.verify(request.getIdToken());

            if (idToken != null) {
                GoogleIdToken.Payload payload = idToken.getPayload();
                email = payload.getEmail();
                name = (String) payload.get("name");
                picture = (String) payload.get("picture");
            } else {
                throw new BusinessException(ErrorCode.UNAUTHORIZED, "Xác thực Google ID Token thất bại!");
            }
        } catch (BusinessException be) {
            throw be;
        } catch (Exception e) {
            log.error("Google Auth verification failed: {}", e.getMessage());
            throw new BusinessException(ErrorCode.UNAUTHORIZED, "Token Google không hợp lệ: " + e.getMessage());
        }

        User user = repository.findByEmail(email).orElse(null);
        if (user == null) {
            // Tự động đăng ký người dùng mới từ Google
            user = User.builder()
                    .fullName(name != null && !name.isBlank() ? name : email.split("@")[0])
                    .email(email)
                    .password_hash(passwordEncoder.encode(UUID.randomUUID().toString() + "PlantCare@2026"))
                    .avatar_url(picture)
                    .role(Role.ROLE_USER)
                    .userStatus(UserStatus.ACTIVE)
                    .build();
            repository.save(user);
        } else if (user.getUserStatus() == UserStatus.LOCKED) {
            throw new BusinessException(ErrorCode.USER_LOCKED, "Tài khoản người dùng đã bị khóa");
        }

        return buildAuthResponse(user);
    }

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = repository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BusinessException(ErrorCode.EMAIL_NOT_FOUND, "Không tìm thấy tài khoản với email này"));

        if (user.getUserStatus() == UserStatus.LOCKED) {
            throw new BusinessException(ErrorCode.USER_LOCKED, "Tài khoản của bạn đang bị khóa");
        }

        // Tạo mã OTP 6 số ngẫu nhiên
        SecureRandom random = new SecureRandom();
        int num = 100000 + random.nextInt(900000);
        String otp = String.valueOf(num);

        // Lưu vào DB với thời hạn 5 phút (300 giây)
        PasswordResetOtp resetOtp = PasswordResetOtp.builder()
                .email(request.getEmail())
                .otp(otp)
                .expiryDate(Instant.now().plusSeconds(300))
                .verified(false)
                .build();

        otpRepository.save(resetOtp);

        // Gửi email
        mailService.sendOtpEmail(request.getEmail(), otp);
    }

    @Override
    @Transactional
    public boolean verifyOtp(VerifyOtpRequest request) {
        PasswordResetOtp resetOtp = otpRepository.findByEmailAndOtp(request.getEmail(), request.getOtp())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_REQUEST, "Mã OTP không chính xác"));

        if (resetOtp.getExpiryDate().isBefore(Instant.now())) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.");
        }

        resetOtp.setVerified(true);
        otpRepository.save(resetOtp);
        return true;
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetOtp resetOtp = otpRepository.findByEmailAndOtp(request.getEmail(), request.getOtp())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_REQUEST, "Mã OTP không chính xác"));

        if (resetOtp.getExpiryDate().isBefore(Instant.now())) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Mã OTP đã hết hạn. Vui lòng yêu cầu lại.");
        }

        User user = repository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BusinessException(ErrorCode.EMAIL_NOT_FOUND, "Không tìm thấy người dùng"));

        // Cập nhật mật khẩu mới
        user.setPassword_hash(passwordEncoder.encode(request.getNewPassword()));
        repository.save(user);

        // Thu hồi toàn bộ refresh token để buộc đăng nhập lại
        refreshTokenService.revokeToken(user);

        // Xóa hoặc đánh dấu OTP đã dùng
        otpRepository.deleteByEmail(request.getEmail());
    }

    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtService.generateToken(user);
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user);

        return AuthResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .token(accessToken)
                .refreshToken(refreshToken.getToken())
                .expiresIn(jwtService.getJwtExpiration())
                .build();
    }
}
