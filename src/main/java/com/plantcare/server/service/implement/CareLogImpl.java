package com.plantcare.server.service.implement;

import java.util.List;

import org.springframework.stereotype.Service;

import com.plantcare.server.dto.request.CareLogRequest;
import com.plantcare.server.dto.response.CareLogResponse;
import com.plantcare.server.entity.CareLog;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.CareLogMapper;
import com.plantcare.server.repository.CareLogRepository;
import com.plantcare.server.service.interfaces.CareLogService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CareLogImpl implements CareLogService {

    private final CareLogRepository repository;
    private final CareLogMapper mapper;

    @Override
    public List<CareLogResponse> getAll() {
        return repository.findAll()
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    public List<CareLogResponse> getAllByCareScheduleId(Integer careScheduleId) {
        return repository.findAllByCareScheduleId(careScheduleId)
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    public CareLogResponse create(CareLogRequest request) {
        CareLog entity = mapper.toEntity(request);

        return mapper.toResponse(repository.save(entity));
    }

    @Override
    public CareLogResponse update(Integer id, CareLogRequest request) {
        CareLog entity = repository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_LOG_NOT_FOUND));
        mapper.update(entity, request);
        return mapper.toResponse(repository.save(entity));
    }

    @Override
    public CareLogResponse getById(Integer id) {
        return repository.findById(id)
                .map(mapper::toResponse)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_LOG_NOT_FOUND));
    }

}
