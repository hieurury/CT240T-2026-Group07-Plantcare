package com.plantcare.server.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareActionTypeRequest {

    private String careActionCode;

    private String careActionName;

    private String careActionIcon;

    private String description;
}
