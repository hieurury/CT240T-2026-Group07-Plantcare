package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareActionTypeResponse {
    private Integer id;

    private String careActionCode;

    private String careActionName;

    private String careActionIcon;

    private String description;
}
