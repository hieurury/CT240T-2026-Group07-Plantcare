package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserPlantResponse {

    private Integer userId;

    private String userFullName;

    private String userEmail;

    private Integer plantId;

    private String plantName;

    private PlantResponse plant;

    private LocalDate createdAt;
}
