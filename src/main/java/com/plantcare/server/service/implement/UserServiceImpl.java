package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.dto.response.UserResponse;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.UserStatus;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.UserMapper;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository repository;
    private final UserMapper mapper;

    // Them anh
    private String saveImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        try {
            String uploadDir = "uploads/";
            java.io.File dir = new java.io.File(uploadDir);
            if (!dir.exists()) {
                dir.mkdirs();
            }

            // Tạo tên file duy nhất tránh trùng lặp
            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            java.nio.file.Path path = java.nio.file.Paths.get(uploadDir + fileName);
            java.nio.file.Files.copy(file.getInputStream(), path, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

            // đường dẫn trả về sau khi lưu
            return "/uploads/" + fileName;
        } catch (Exception e) {
            throw new RuntimeException("Không thể lưu file ảnh: " + e.getMessage());
        }
    }

    public User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();

        User user = repository.findByEmail(email)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.EMAIL_NOT_FOUND, "Không tìm thấy người dùng với email: " + email));

        if (user.getUserStatus() == UserStatus.LOCKED) {
             throw new BusinessException(ErrorCode.USER_LOCKED, "Tài khoản người dùng bị khóa: " + email);
        }

        return user;
    }

    public UserResponse getMe() {
        User user = getCurrentUser();

        return new UserResponse(
                user.getCreatedAt(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getAvatar_url(),
                user.getRole().name(),
                user.getUserStatus().name());
    }

    public UserResponse update(UserRequest request) {
        User user = getCurrentUser();

        String imageUrl = saveImage(request.getAvatar_url());

        // Self-service profile updates cannot change account privileges.
        request.setRole(null);
        request.setUserStatus(null);
        mapper.update(user, request, imageUrl);

        return mapper.toResponse(repository.save(user));
    }
}
