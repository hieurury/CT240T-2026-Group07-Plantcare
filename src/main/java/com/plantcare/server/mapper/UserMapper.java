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

    public void update(User entity,
                       UserRequest request,
                       String imageUrl) {
        entity.setFullName(request.getFullName());
        entity.setPhone(request.getPhone());
        entity.setAvatar_url(imageUrl);
        entity.setRole(request.getRole());
        entity.setUserStatus(request.getUserStatus());
    }
}
