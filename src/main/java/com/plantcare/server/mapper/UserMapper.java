package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.dto.response.UserResponse;
import com.plantcare.server.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserResponse toResponse(User user) {
        return new UserResponse(
                user.getCreatedAt(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getAvatar_url(),
                user.getRole().name(),
                user.getUserStatus().name());
    }

    public User toEntity(UserRequest request, String imageUrl) {
        User entity = new User();

        entity.setFullName(request.getFullName());
        entity.setEmail(request.getEmail());
        entity.setPhone(request.getPhone());
        entity.setAvatar_url(imageUrl);
        entity.setRole(request.getRole());
        entity.setUserStatus(request.getUserStatus());

        return entity;
    }

    public void update(User entity, UserRequest request) {
        if (request.getFullName() != null) {
            String name = request.getFullName().trim();
            if (name.isEmpty()) throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, "Họ tên không được để trống");
            entity.setFullName(name);
        }
        if (request.getPhone() != null) entity.setPhone(request.getPhone().trim());
    }

    public void update(User entity, UserRequest request, String imageUrl) {
        update(entity, request);
        if (imageUrl != null) entity.setAvatar_url(imageUrl);
        if (request.getRole() != null) entity.setRole(request.getRole());
        if (request.getUserStatus() != null) entity.setUserStatus(request.getUserStatus());
    }
}
