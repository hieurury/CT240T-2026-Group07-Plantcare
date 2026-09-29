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
public class PlantResponse {

    private Integer id;

    private String plantName;

    private LocalDate plantingDate;

    private String location;

    private String imageUrl;

    private String notes;

    private Boolean isDeleted;

    private Integer plantTypeId;

    private Integer userId;

    private java.util.List<Integer> userIds;

    private LocalDate createdAt;

    private LocalDate updatedAt;
}
