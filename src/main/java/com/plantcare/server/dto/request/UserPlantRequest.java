package com.plantcare.server.dto.request;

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

    @NotNull(message = "userId không được để trống")
    private Integer userId;

    @NotNull(message = "plantId không được để trống")
    private Integer plantId;
}
