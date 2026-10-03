package com.plantcare.server.controller;

import com.plantcare.server.dto.request.CareActionTypeRequest;
import com.plantcare.server.dto.response.CareActionTypeResponse;
import com.plantcare.server.service.interfaces.CareActionTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/care-action-type")
@CrossOrigin
@RequiredArgsConstructor
public class CareActionTypeController {

    private final CareActionTypeService service;

    @GetMapping
    // [GET] /care-action-type
    public List<CareActionTypeResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{careActionCode}")
    // [GET] /care-action-type/{careActionCode}
    public CareActionTypeResponse getByCareActionCode(@PathVariable String careActionCode) {
        return service.getByCareActionCode(careActionCode);
    }

    @PostMapping
    // [POST] /care-action-type
    public CareActionTypeResponse create(@RequestBody CareActionTypeRequest request) {
        return service.create(request);
    }

    @PutMapping("/{careActionCode}")
    // [PUT] /care-action-type/{careActionCode}
    public CareActionTypeResponse update(
            @PathVariable String careActionCode,
            @RequestBody CareActionTypeRequest request) {
        return service.update(careActionCode, request);
    }

    @DeleteMapping("/{id}")
    // [DELETE] /care-action-type/{id}
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
