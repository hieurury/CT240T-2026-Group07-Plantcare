package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.CareActionTypeRequest;
import com.plantcare.server.dto.response.CareActionTypeResponse;
import com.plantcare.server.entity.CareActionType;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.CareActionTypeMapper;
import com.plantcare.server.repository.CareActionTypeRepository;
import com.plantcare.server.service.interfaces.CareActionTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CareActionTypeImpl implements CareActionTypeService {

    private final CareActionTypeRepository repository;
    private final CareActionTypeMapper mapper;

    @Override
    public List<CareActionTypeResponse> getAll() {
        return repository.findAll()
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    public CareActionTypeResponse create(CareActionTypeRequest request) {
        CareActionType entity = mapper.toEntity(request);

        return mapper.toResponse(repository.save(entity));
    }

    @Override
    public CareActionTypeResponse getByCareActionCode(String careActionCode) {
        return repository.findByCareActionCode(careActionCode)
                .map(mapper::toResponse)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND));
    }

    @Override
    public CareActionTypeResponse update(String careActionCode, CareActionTypeRequest request) {
        CareActionType entity = repository.findByCareActionCode(careActionCode)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND));

        mapper.update(entity, request);

        return mapper.toResponse(repository.save(entity));
    }

    @Override
    public void delete(Integer id) {
        repository.findById(id)
                .ifPresent(repository::delete);
    }

}
