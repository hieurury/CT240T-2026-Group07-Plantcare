package com.plantcare.server.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlantTypeRequest {

    private String cropCode;

    @NotBlank(message = "Tên thường gọi không được để trống")
    private String commonName;

    @NotBlank(message = "Tên khoa học không được để trống")
    private String scienificName;

    private String description;

    private String lightRequirement;

    private Integer wateringIntervalDay;

    private String soilType;

    private Map<String, Object> payload;

    @Schema(type = "string", format = "binary", description = "Ảnh đại diện mặc định của loại cây")
    private MultipartFile defaultImageUrl;
}
