package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.CareLogRequest;
import com.plantcare.server.dto.response.CareLogResponse;
import com.plantcare.server.entity.CareLog;
import org.springframework.stereotype.Component;

@Component
public class CareLogMapper {

    public CareLog toEntity(CareLogRequest request) {
        CareLog entity = new CareLog();

        entity.setPerformedAt(request.getPerformedAt());
        entity.setHealthNote(request.getHealthNote());
        entity.setLogImageUrl(request.getLogImageUrl());
        entity.setCareScheduleId(request.getCareScheduleId());

        return entity;
    }

    public CareLogResponse toResponse(CareLog entity) {
        return new CareLogResponse(
                entity.getId(),
                entity.getPerformedAt(),
                entity.getHealthNote(),
                entity.getLogImageUrl(),
                entity.getCreatedAt());
    }

    public void update(CareLog entity, CareLogRequest request) {
        entity.setPerformedAt(request.getPerformedAt());
        entity.setHealthNote(request.getHealthNote());
        entity.setLogImageUrl(request.getLogImageUrl());
        entity.setCareScheduleId(request.getCareScheduleId());
    }
}
