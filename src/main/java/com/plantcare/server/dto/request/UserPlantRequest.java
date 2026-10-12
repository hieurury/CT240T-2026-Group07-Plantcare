package com.plantcare.server.dto.request;

import com.plantcare.server.enums.PlantHealthStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserPlantRequest {

    @NotNull(message = "Mã người dùng không được để trống")
    private Integer userId;

    @NotNull(message = "Mã cây không được để trống")
    private Integer plantId;

    @NotNull(message = "Trạng thái sức khỏe không được để trống")
    private PlantHealthStatus healthStatus;
}
