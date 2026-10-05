package com.plantcare.server.dto.response;

import com.plantcare.server.enums.PlantHealthStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserPlantResponse {

    private Integer userId;

    private Integer plantId;

    private String plantName;

    private PlantHealthStatus healthStatus;
}
