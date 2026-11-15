package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlantTypeResponse {

    private Integer id;

    private String cropCode;

    private String commonName;

    private String scienificName;

    private String description;

    private String lightRequirement;

    private Integer wateringIntervalDay;

    private String soilType;

    private String defaultImageUrl;

    private Map<String, Object> payload;

    private LocalDate createdAt;

    private LocalDate updatedAt;
}
