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
    private final SupabaseStorageService storage;

    // Them anh
    private String saveImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        return storage.upload(file);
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

        mapper.update(user, request);
        if (imageUrl != null)
            user.setAvatar_url(imageUrl);

        return mapper.toResponse(repository.save(user));
    }
}
