package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.RegisterRequest;
import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.dto.response.UserResponse;

import java.util.List;

public interface AdminService {

    List<UserResponse> getAll();

    UserResponse update(String email, UserRequest request);

    Integer lockUserAccountByEmail(String email);

    UserResponse create(UserRequest request);
}
