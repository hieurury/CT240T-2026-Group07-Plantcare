package com.plantcare.server.service.implement;

import com.plantcare.server.dto.response.UserResponse;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.UserStatus;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.UserMapper;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository repository;
    private final UserMapper mapper;

    @Override
    public List<UserResponse> getAll() {
        return repository.findAll()
            .stream()
            .map(mapper::toResponse)
            .toList();
    }

    @Override
    public Integer lockUserAccountByEmail(String email) {
        User user = repository.findByEmail(email)
            .orElseThrow(() -> new BusinessException(ErrorCode.EMAIL_NOT_FOUND));

        user.setUserStatus(UserStatus.LOCKED);
        repository.save(user);

        return 200; // Return 200 to indicate success
    }
}
