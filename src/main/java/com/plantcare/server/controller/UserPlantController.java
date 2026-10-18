package com.plantcare.server.controller;

import com.plantcare.server.dto.request.UserPlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.dto.response.UserPlantResponse;
import com.plantcare.server.service.interfaces.UserPlantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({ "/user-plants" })
@RequiredArgsConstructor
@CrossOrigin
public class UserPlantController {

    private final UserPlantService userPlantService;

    // [GET] /user-plants
    @GetMapping
    public List<UserPlantResponse> getAll() {
        return userPlantService.getAll();
    }

    // [GET] /user-plants?userId=1&plantId=2 hoặc
    // /user-plants/detail?userId=1&plantId=2
    @GetMapping(value = { "", "/detail" }, params = { "userId", "plantId" })
    public UserPlantResponse getById(
            @RequestParam Integer userId,
            @RequestParam Integer plantId) {
        return userPlantService.getById(userId, plantId);
    }

    // [GET] /user-plants/user/{userId}
    @GetMapping("/user/{userId}")
    public List<UserPlantResponse> getByUserId(@PathVariable Integer userId) {
        return userPlantService.getAllByUserId(userId);
    }

    // [GET] /user-plants/my-plants (danh sách cây của chính user đang đăng nhập)
    @GetMapping("/my-plants")
    public List<PlantResponse> getMyPlants() {
        return userPlantService.getMyPlants();
    }

    // [GET] /user-plants/user/{userId}/plants
    @GetMapping("/user/{userId}/plants")
    public List<PlantResponse> getAllPlantByUserId(@PathVariable Integer userId) {
        return userPlantService.getAllPlantByUserId(userId);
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

    // [PUT] /user-plants?userId=1&plantId=2
    @PutMapping
    public UserPlantResponse update(
            @RequestParam Integer userId,
            @RequestParam Integer plantId,
            @Valid @RequestBody UserPlantRequest request) {
        return userPlantService.update(request);
    }

    // [PUT] /user-plants/{userId}/{plantId}
    @PutMapping("/{userId}/{plantId}")
    public UserPlantResponse updateByPath(
            @PathVariable Integer userId,
            @PathVariable Integer plantId,
            @Valid @RequestBody UserPlantRequest request) {
        return userPlantService.update(request);
    }

    // [DELETE] /user-plants?userId=1&plantId=2
    @DeleteMapping
    public void delete(@RequestBody UserPlantRequest request) {
        userPlantService.delete(request);
    }

    // [DELETE] /user-plants/{userId}/{plantId}
    @DeleteMapping("/{userId}/{plantId}")
    public void deleteByPath(@RequestBody UserPlantRequest request) {
        userPlantService.delete(request);
    }
}
