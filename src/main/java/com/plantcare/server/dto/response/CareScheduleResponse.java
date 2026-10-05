package com.plantcare.server.dto.response;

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
public class CareScheduleResponse {
    private Integer id;

    private Integer plantId;

    private Integer intervalDay;

    private String reminderTime;

    private String dosageNotes;

    private LocalDate nextDueDate;

    private Boolean isActive;

    private LocalDate createdAt;
}
