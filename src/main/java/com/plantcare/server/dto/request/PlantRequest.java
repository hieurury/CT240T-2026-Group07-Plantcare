package com.plantcare.server.dto.request;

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

    private String plantName;

    private LocalDate plantingDate;

    private String location;

    private String imageUrl;

    private String notes;

    private Integer plantTypeId;

    private Integer userId;

    private java.util.List<Integer> userIds;

    public java.util.List<Integer> getAllUserIds() {
        if (userIds != null && !userIds.isEmpty()) {
            return userIds;
        }
        if (userId != null) {
            return java.util.List.of(userId);
        }
        return java.util.Collections.emptyList();
    }
}
