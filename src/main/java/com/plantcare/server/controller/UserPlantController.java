package com.plantcare.server.controller;

import com.plantcare.server.dto.request.UserPlantRequest;
import com.plantcare.server.dto.response.UserPlantResponse;
import com.plantcare.server.service.interfaces.UserPlantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/user-plants", "/user-plant"})
@RequiredArgsConstructor
@CrossOrigin
public class UserPlantController {

    private final UserPlantService userPlantService;

    // [GET] /user-plants
    @GetMapping
    public List<UserPlantResponse> getAll() {
        return userPlantService.getAll();
    }

    // [GET] /user-plants/user/{userId}/plant/{plantId}
    @GetMapping("/user/{userId}/plant/{plantId}")
    public UserPlantResponse getById(@PathVariable Integer userId, @PathVariable Integer plantId) {
        return userPlantService.getById(userId, plantId);
    }

    // [GET] /user-plants/user/{userId}
    @GetMapping("/user/{userId}")
    public List<UserPlantResponse> getByUserId(@PathVariable Integer userId) {
        return userPlantService.getByUserId(userId);
    }

    // [GET] /user-plants/plant/{plantId}
    @GetMapping("/plant/{plantId}")
    public List<UserPlantResponse> getByPlantId(@PathVariable Integer plantId) {
        return userPlantService.getByPlantId(plantId);
    }

    // [POST] /user-plants
    @PostMapping
    public UserPlantResponse create(@Valid @RequestBody UserPlantRequest request) {
        return userPlantService.create(request);
    }

    // [DELETE] /user-plants/user/{userId}/plant/{plantId}
    @DeleteMapping("/user/{userId}/plant/{plantId}")
    public void delete(@PathVariable Integer userId, @PathVariable Integer plantId) {
        userPlantService.delete(userId, plantId);
    }
}
