package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.dto.response.UserResponse;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.UserStatus;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.UserMapper;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.AdminService;
import com.plantcare.server.service.interfaces.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository repository;
    private final UserMapper mapper;
    private final SupabaseStorageService storage;

    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;



    @Override
    public List<UserResponse> getAll() {
        return repository.findAll()
            .stream()
            .map(mapper::toResponse)
            .toList();
    }

    @Override
    @Transactional
    public UserResponse update(String email, UserRequest request) {
        User existingUser = repository.findByEmail(email)
            .orElseThrow(() -> new BusinessException(ErrorCode.EMAIL_NOT_FOUND));

        String oldUrl = existingUser.getAvatar_url();
        String imageUrl = oldUrl;

        MultipartFile newFile = request.getAvatar_url();
        if (newFile != null) {
            if (newFile.isEmpty()) {
                // Frontend gửi part rỗng: xóa ảnh
                storage.delete(oldUrl);
                imageUrl = null;
            } else {
                // Có ảnh mới: upload trước, xóa ảnh cũ sau khi thành công
                imageUrl = storage.upload(newFile);
                storage.delete(oldUrl);
            }
        }

        mapper.update(existingUser, request, imageUrl);
        return mapper.toResponse(repository.save(existingUser));
    }

    @Override
    public Integer lockUserAccountByEmail(String email) {
        User user = repository.findByEmail(email)
            .orElseThrow(() -> new BusinessException(ErrorCode.EMAIL_NOT_FOUND));

        user.setUserStatus(UserStatus.LOCKED);
        repository.save(user);

        return 200; // Return 200 to indicate success
    }

    @Override
    public UserResponse create(UserRequest request) {
        // Kiem tra email tai khoan ton tai hay chua
        if (repository.existsByEmail(request.getEmail())) {
            throw new BusinessException(ErrorCode.EMAIL_ALREADY_EXISTS, "Email đã tồn tại: " + request.getEmail());
        }

        // Tao user moi
        User user = User.builder()
            .fullName(request.getFullName())
            .email(request.getEmail())
            .password_hash(passwordEncoder.encode(request.getPassword())) // MẬT KHẨU ĐƯỢC MÃ HÓA BCRYPT
            .phone(request.getPhone())
            .role(request.getRole())
            .userStatus(request.getUserStatus())
            .build();

        String imageUrl = null;
        MultipartFile file = request.getAvatar_url();
        if (file != null && !file.isEmpty()) {
            imageUrl = storage.upload(file);
        }

        user.setAvatar_url(imageUrl);

        // Save User
        repository.save(user);

        return mapper.toResponse(user);
    }
}
