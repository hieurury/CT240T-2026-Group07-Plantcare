package com.plantcare.server.controller;

import com.plantcare.server.dto.request.CareScheduleRequest;
import com.plantcare.server.dto.request.CareScheduleRequest;
import com.plantcare.server.dto.response.CareScheduleResponse;
import com.plantcare.server.service.interfaces.CareScheduleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/care-schedule")
@CrossOrigin
@RequiredArgsConstructor
public class CareScheduleController {

    private final CareScheduleService service;

    @GetMapping
    // [GET] /care-schedule
    public List<CareScheduleResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    // [GET/care-schedule/{id}
    public CareScheduleResponse getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping(params = "plantId")
    // [GET] /care-schedule?plantId={plantId}
    public List<CareScheduleResponse> getAllByPlantId(@RequestParam Integer plantId) {
        return service.getAllByPlantId(plantId);
    }

    @PostMapping
    // [POST] /care-schedule
    public CareScheduleResponse create(@RequestBody CareScheduleRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    // [PUT] /care-schedule/{id}
    public CareScheduleResponse update(
            @PathVariable Integer id,
            @RequestBody CareScheduleRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    // [DELETE] /care-schedule/{id}
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
