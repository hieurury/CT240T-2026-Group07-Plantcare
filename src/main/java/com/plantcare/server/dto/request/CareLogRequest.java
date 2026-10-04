package com.plantcare.server.dto.request;

import java.time.LocalDate;

import com.plantcare.server.entity.CareSchedule;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareLogRequest {

    private LocalDate performedAt;

    private String healthNote;

    private String logImageUrl;

    private CareSchedule careScheduleId;
}
