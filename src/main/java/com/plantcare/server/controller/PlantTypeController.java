package com.plantcare.server.controller;

import com.plantcare.server.dto.request.PlantTypeRequest;
import com.plantcare.server.dto.response.PlantTypeResponse;
import com.plantcare.server.service.interfaces.PlantTypeService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({ "/plant-types" })
@RequiredArgsConstructor
@CrossOrigin
public class PlantTypeController {

    private final PlantTypeService plantTypeService;

    // [GET] /plant-types
    @GetMapping
    public List<PlantTypeResponse> getAll() {
        return plantTypeService.getAll();
    }

    // [GET] /plant-types/{id}
    @GetMapping("/{id}")
    public PlantTypeResponse getById(@PathVariable Integer id) {
        return plantTypeService.getById(id);
    }

    // [POST] /plant-types
    @PostMapping
    public PlantTypeResponse create(@ModelAttribute @Valid PlantTypeRequest request) {
        return plantTypeService.create(request);
    }

    // [PUT] /plant-types/{id}
    @PutMapping("/{id}")
    public PlantTypeResponse update(@PathVariable Integer id, @ModelAttribute @Valid PlantTypeRequest request) {
        return plantTypeService.update(id, request);
    }

    // [DELETE] /plant-types/{id}
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        plantTypeService.delete(id);
    }
}
