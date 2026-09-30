package com.plantcare.server.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlantRequest {

    @NotBlank(message = "Tên cây không được để trống")
    @Size(max = 100, message = "Tên cây tối đa 100 ký tự")
    private String plantName;

    private LocalDate plantingDate;

    @Size(max = 100, message = "Vị trí tối đa 100 ký tự")
    private String location;

    @Size(max = 500, message = "Đường dẫn ảnh tối đa 500 ký tự")
    private String imageUrl;

    private String notes;

    private Integer plantTypeId;
}
