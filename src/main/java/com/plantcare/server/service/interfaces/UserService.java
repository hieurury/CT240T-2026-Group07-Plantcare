package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.dto.response.UserResponse;

public interface UserService {
    UserResponse getMe();

    UserResponse update(UserRequest request);
}
