package com.plantcare.server.controller;

import com.plantcare.server.dto.response.GuideDetailResponse;
import com.plantcare.server.dto.response.GuideSummaryResponse;
import com.plantcare.server.service.interfaces.GuideService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/guides")
@CrossOrigin
@RequiredArgsConstructor
public class GuideController {

    private final GuideService service;

    @GetMapping
    // [GET] /guides
    public List<GuideSummaryResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    // [GET] /guides/{id}
    public GuideDetailResponse getById(@PathVariable String id) {
        return service.getById(id);
    }
}
