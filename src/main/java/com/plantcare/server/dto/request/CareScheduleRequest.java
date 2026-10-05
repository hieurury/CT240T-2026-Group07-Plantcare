package com.plantcare.server.dto.request;

import java.time.LocalDate;
import com.plantcare.server.entity.Plant;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareScheduleRequest {

    private Integer intervalDay;

    private String reminderTime;

    private String dosageNotes;

    private LocalDate nextDueDate;

    private Boolean isActive;

    private Integer plantId;
}
