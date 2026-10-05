package com.plantcare.server.mapper;

import com.plantcare.server.dto.request.CareActionTypeRequest;
import com.plantcare.server.dto.response.CareActionTypeResponse;
import com.plantcare.server.entity.CareActionType;
import org.springframework.stereotype.Component;

@Component
public class CareActionTypeMapper {

    public CareActionType toEntity(CareActionTypeRequest request) {
        CareActionType entity = new CareActionType();

        entity.setCareActionCode(request.getCareActionCode());
        entity.setCareActionName(request.getCareActionName());
        entity.setCareActionIcon(request.getCareActionIcon());
        entity.setDescription(request.getDescription());

        return entity;
    }

    public CareActionTypeResponse toResponse(CareActionType entity) {
        return new CareActionTypeResponse(
                entity.getId(),
                entity.getCareActionCode(),
                entity.getCareActionName(),
                entity.getCareActionIcon(),
                entity.getDescription());
    }

    public void update(CareActionType entity, CareActionTypeRequest request) {

        entity.setCareActionName(request.getCareActionName());
        entity.setCareActionIcon(request.getCareActionIcon());
        entity.setDescription(request.getDescription());

    }
}
