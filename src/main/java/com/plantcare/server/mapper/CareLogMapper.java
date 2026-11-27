package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.CareLogRequest;
import com.plantcare.server.dto.response.CareLogResponse;
import com.plantcare.server.entity.CareLog;
import com.plantcare.server.entity.CareSchedule;

import org.springframework.stereotype.Component;

@Component
public class CareLogMapper {

    public CareLog toEntity(CareLogRequest request, CareSchedule careSchedule) {
        CareLog entity = new CareLog();

        entity.setPerformedAt(request.getPerformedAt());
        entity.setHealthNote(request.getHealthNote());
        entity.setLogImageUrl(request.getLogImageUrl());
        entity.setCareSchedule(careSchedule);

        return entity;
    }

    public CareLogResponse toResponse(CareLog entity) {
        return CareLogResponse.builder()
                .id(entity.getId())
                .performedAt(entity.getPerformedAt())
                .healthNote(entity.getHealthNote())
                .logImageUrl(entity.getLogImageUrl())
                .createdAt(entity.getCreatedAt())
                .careScheduleId(entity.getCareSchedule() != null ? entity.getCareSchedule().getId() : null)
                .build();
    }

    public void update(CareLog entity, CareLogRequest request, CareSchedule careSchedule) {
        entity.setPerformedAt(request.getPerformedAt());
        entity.setHealthNote(request.getHealthNote());
        entity.setLogImageUrl(request.getLogImageUrl());
        entity.setCareSchedule(careSchedule);
    }
}
