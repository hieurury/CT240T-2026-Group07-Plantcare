package com.plantcare.server.controller;

import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.dto.response.UserResponse;
import com.plantcare.server.service.interfaces.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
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

    @PostMapping(value = "/me/avatar", consumes = "multipart/form-data")
    public UserResponse uploadAvatar(@RequestParam("image") MultipartFile image) {
        service.getMe();
        if (image.isEmpty() || image.getSize() > 5 * 1024 * 1024
                || !java.util.Set.of("image/jpeg", "image/png", "image/webp").contains(
                        image.getContentType() == null ? "" : image.getContentType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ nhận ảnh JPG, PNG, WebP tối đa 5 MB");
        }
        return service.update(UserRequest.builder().avatar_url(image).build());
    }
}
