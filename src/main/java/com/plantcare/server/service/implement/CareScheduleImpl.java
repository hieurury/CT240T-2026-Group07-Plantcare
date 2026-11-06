package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.CareScheduleRequest;
import com.plantcare.server.dto.response.CareScheduleResponse;
import com.plantcare.server.entity.CareSchedule;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.CareScheduleMapper;
import com.plantcare.server.repository.CareLogRepository;
import com.plantcare.server.repository.CareScheduleRepository;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.service.interfaces.CareScheduleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CareScheduleImpl implements CareScheduleService {

    private final CareScheduleRepository repository;
    private final CareLogRepository careLogRepository;
    private final PlantRepository plantRepository;
    private final CareScheduleMapper mapper;

    @Override
    public List<CareScheduleResponse> getAll() {
        return repository.findAll()
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    public CareScheduleResponse create(CareScheduleRequest request) {
        Plant plant = plantRepository.findById(request.getPlantId())
                .orElseThrow(() -> new BusinessException(ErrorCode.PLANT_NOT_FOUND));
        CareSchedule entity = mapper.toEntity(request, plant);

        return mapper.toResponse(repository.save(entity));
    }

    @Override
    public CareScheduleResponse getById(Integer id) {
        return repository.findById(id)
                .map(mapper::toResponse)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND));
    }

    @Override
    public CareScheduleResponse update(Integer id, CareScheduleRequest request) {
        Plant plant = plantRepository.findById(request.getPlantId())
                .orElseThrow(() -> new BusinessException(ErrorCode.PLANT_NOT_FOUND));
        CareSchedule entity = repository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND));

        mapper.update(entity, request, plant);

        return mapper.toResponse(repository.save(entity));
    }

    // Xoa nhat ky cua lich truoc roi moi xoa lich: care_logs co khoa ngoai NOT NULL
    // toi care_schedules nen xoa truc tiep lich da co nhat ky se bi loi rang buoc.
    @Override
    @Transactional
    public void delete(Integer id) {
        repository.findById(id).ifPresent(schedule -> {
            careLogRepository.deleteAllByCareScheduleId(id);
            repository.delete(schedule);
        });
    }

    @Override
    public List<CareScheduleResponse> getAllByPlantId(Integer plantId) {
        return repository.findByPlantId(plantId)
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

}
