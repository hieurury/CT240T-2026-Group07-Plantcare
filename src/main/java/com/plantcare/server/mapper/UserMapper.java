package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.dto.response.UserResponse;
import com.plantcare.server.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserResponse toResponse(User user) {
        return new UserResponse(
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getAvatar_url(),
                user.getRole().name(),
                user.getUserStatus().name());
    }

    public void update(User entity, UserRequest request) {
        entity.setFullName(request.getFullName());
        entity.setPhone(request.getPhone());
        entity.setAvatar_url(request.getAvatar_url());
        entity.setRole(request.getRole());
        entity.setUserStatus(request.getUserStatus());
    }
}
