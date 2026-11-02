package com.plantcare.server.controller;

import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.dto.response.UserResponse;
import com.plantcare.server.service.interfaces.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@CrossOrigin
public class UserController {
    private final UserService service;

    // [GET] /users/me
    @GetMapping("/me")
    public UserResponse getMe() {
        return service.getMe();
    }

    // [PUT] /users/me
    @PutMapping("/me/update")
    public UserResponse update(@ModelAttribute @Valid UserRequest request) {
        return service.update(request);
    }
}
