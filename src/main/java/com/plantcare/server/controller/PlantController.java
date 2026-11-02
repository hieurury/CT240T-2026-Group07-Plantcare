package com.plantcare.server.controller;

import com.plantcare.server.annotations.AuditLog;
import com.plantcare.server.dto.request.PlantRequest;
import com.plantcare.server.dto.request.PlantTypeRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.enums.PlantHealthStatus;
import com.plantcare.server.service.interfaces.PlantService;

import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({ "/plants" })
@RequiredArgsConstructor
@CrossOrigin
public class PlantController {

    private final PlantService plantService;

    // [GET] /plants
    @GetMapping
    public List<PlantResponse> getAll() {
        return plantService.getAll();
    }

    // [GET] /plants/{id}
    @GetMapping("/{id}")
    public PlantResponse getById(@PathVariable Integer id) {
        return plantService.getById(id);
    }

    // [POST] /plants
    @PostMapping
    @AuditLog(
        actionType = "CREATE_PLANT",
        targetEntity = "Plant",
        description = "Tạo cây mới với tên: {request.name}"
    )
    public PlantResponse create(
        @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(
                mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                schema = @Schema(implementation = PlantRequest.class)
            )
        )
        @ModelAttribute @Valid PlantRequest request,
        @RequestParam(name = "healthStatus", required = false)
        PlantHealthStatus healthStatus) {
        if (healthStatus != null) {
            request.setHealthStatus(healthStatus);
        }
        return plantService.create(request);
    }

    // [PUT] /plants/{id}
    @PutMapping("/{id}")
    public PlantResponse update(@PathVariable Integer id,
                                @io.swagger.v3.oas.annotations.parameters.RequestBody(
                                    content = @Content(
                                        mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                                        schema = @Schema(implementation = PlantTypeRequest.class)
                                    )
                                )
                                @ModelAttribute @Valid PlantRequest request,
                                @RequestParam(name = "healthStatus", required = false)
                                PlantHealthStatus healthStatus) {
        // Nhận tường minh multipart healthStatus để không phụ thuộc vào cơ chế
        // bind enum của @ModelAttribute.
        if (healthStatus != null) {
            request.setHealthStatus(healthStatus);
        }
        return plantService.update(id, request);
    }

    // [DELETE] /plants/{id}
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        plantService.delete(id);
    }
}
