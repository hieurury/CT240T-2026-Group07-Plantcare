package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.CareScheduleRequest;
import com.plantcare.server.dto.response.CareScheduleResponse;
import com.plantcare.server.entity.CareSchedule;
import com.plantcare.server.entity.Plant;

import org.springframework.stereotype.Component;

@Component
public class CareScheduleMapper {

    public CareSchedule toEntity(CareScheduleRequest request, Plant plant) {
        CareSchedule entity = new CareSchedule();

        entity.setPlant(plant);
        entity.setIntervalDay(request.getIntervalDay());
        entity.setReminderTime(request.getReminderTime());
        entity.setDosageNotes(request.getDosageNotes());
        entity.setNextDueDate(request.getNextDueDate());
        entity.setIsActive(request.getIsActive());

        return entity;
    }

    public CareScheduleResponse toResponse(CareSchedule entity) {
        return new CareScheduleResponse(
                entity.getId(),
                entity.getPlant().getId(),
                entity.getIntervalDay(),
                entity.getReminderTime(),
                entity.getDosageNotes(),
                entity.getNextDueDate(),
                entity.getIsActive(),
                entity.getCreatedAt());
    }

    public void update(CareSchedule entity, CareScheduleRequest request, Plant plant) {
        entity.setPlant(plant);
        entity.setIntervalDay(request.getIntervalDay());
        entity.setReminderTime(request.getReminderTime());
        entity.setDosageNotes(request.getDosageNotes());
        entity.setNextDueDate(request.getNextDueDate());
        entity.setIsActive(request.getIsActive());
    }
}
