package com.plantcare.server.dto.response;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareLogResponse {

    private Integer id;

    private LocalDate performedAt;

    private String healthNote;

    private String logImageUrl;

    private LocalDate createdAt;

    private Integer careScheduleId;
}
