package com.plantcare.server.controller;

import com.plantcare.server.dto.request.PlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.service.interfaces.PlantService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/plants", "/plant"})
@RequiredArgsConstructor
@CrossOrigin
public class PlantController {

    private final PlantService plantService;

    // [GET] /plants
    @GetMapping
    public List<PlantResponse> getAll(
        @RequestParam(required = false) Integer userId,
        @RequestParam(required = false) Integer plantTypeId
    ) {
        if (userId != null) {
            return plantService.getByUserId(userId);
        }
        if (plantTypeId != null) {
            return plantService.getByPlantTypeId(plantTypeId);
        }
        return plantService.getAll();
    }

    // [GET] /plants/{id}
    @GetMapping("/{id}")
    public PlantResponse getById(@PathVariable Integer id) {
        return plantService.getById(id);
    }

    // [POST] /plants
    @PostMapping
    public PlantResponse create(@RequestBody PlantRequest request) {
        return plantService.create(request);
    }

    // [PUT] /plants/{id}
    @PutMapping("/{id}")
    public PlantResponse update(@PathVariable Integer id, @RequestBody PlantRequest request) {
        return plantService.update(id, request);
    }

    // [DELETE] /plants/{id}
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        plantService.delete(id);
    }
}
