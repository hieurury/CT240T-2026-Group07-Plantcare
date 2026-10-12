package com.plantcare.server.controller;

import com.plantcare.server.dto.request.DiseaseRequest;
import com.plantcare.server.dto.response.DiseaseResponse;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.service.interfaces.DiseaseService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/disease")
@CrossOrigin
@RequiredArgsConstructor
public class DiseaseController {

    private final DiseaseService service;

    @GetMapping
    // [GET] /disease
    public List<DiseaseResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{diseaseCode}")
    // [GET/disease/{diseaseCode}
    public DiseaseResponse getByDiseaseCode(@PathVariable String diseaseCode) {
        return service.getByDiseaseCode(diseaseCode);
    }

    @GetMapping(params = "severityLevel")
    // [GET] /disease?severityLevel={severityLevel}
    public List<DiseaseResponse> getAllBySeverityLevel(@RequestParam SeverityLevel severityLevel) {
        return service.getAllBySeverityLevel(severityLevel);
    }

    @PostMapping
    // [POST] /disease
    public DiseaseResponse create(@RequestBody DiseaseRequest request) {
        return service.create(request);
    }

    @PutMapping("/{diseaseCode}")
    // [PUT] /disease/{diseaseCode}
    public DiseaseResponse update(
            @PathVariable String diseaseCode,
            @RequestBody DiseaseRequest request) {
        return service.update(diseaseCode, request);
    }
}
