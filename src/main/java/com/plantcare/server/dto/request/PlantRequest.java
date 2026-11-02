package com.plantcare.server.dto.request;

import com.plantcare.server.enums.PlantHealthStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

import org.springframework.web.multipart.MultipartFile;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlantRequest {

    @NotBlank(message = "Tên cây không được để trống")
    private String plantName;

    private LocalDate plantingDate;

    @Size(max = 100, message = "Vị trí tối đa 100 ký tự")
    private String location;

    @Schema(type = "string", format = "binary", description = "Ảnh của cây (tùy chọn)")
    private MultipartFile image;

    private String notes;

    private Integer plantTypeId;

    private Integer userId;

    private PlantHealthStatus healthStatus;
}
