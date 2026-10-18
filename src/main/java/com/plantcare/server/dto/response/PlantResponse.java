package com.plantcare.server.dto.response;

import com.plantcare.server.enums.PlantHealthStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlantResponse {

    private Integer id;

    private String plantName;

    private LocalDate plantingDate;

    private String location;

    private String imageUrl;

    private String notes;

    private Boolean isDeleted;

    private Integer plantTypeId;

    private PlantHealthStatus healthStatus;

    private LocalDate createdAt;

    private LocalDate updatedAt;
}
