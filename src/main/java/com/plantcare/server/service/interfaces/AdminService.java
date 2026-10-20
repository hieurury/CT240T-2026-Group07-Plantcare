package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.response.UserResponse;

import java.util.List;

public interface AdminService {

    List<UserResponse> getAll();

    Integer lockUserAccountByEmail(String email);
}
