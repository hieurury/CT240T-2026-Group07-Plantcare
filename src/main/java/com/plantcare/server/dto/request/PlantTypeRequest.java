package com.plantcare.server.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlantTypeRequest {

    private String commonName;

    private String scienificName;

    private String description;

    private String lightRequirement;

    private Integer wateringIntervalDay;

    private String soilType;

    private String defaultImageUrl;
}
