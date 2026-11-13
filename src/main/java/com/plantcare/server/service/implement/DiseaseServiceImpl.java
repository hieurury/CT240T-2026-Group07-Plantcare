package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.DiseaseRequest;
import com.plantcare.server.dto.response.DiseaseResponse;
import com.plantcare.server.entity.Disease;
import com.plantcare.server.enums.SeverityLevel;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.DiseaseMapper;
import com.plantcare.server.repository.DiseaseRepository;
import com.plantcare.server.service.interfaces.DiseaseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DiseaseServiceImpl implements DiseaseService {

    private final DiseaseRepository repository;
    private final DiseaseMapper mapper;

    @Override
    public List<DiseaseResponse> getAll() {
         // Danh sách công khai chỉ gồm bệnh được bật hiển thị; tra theo mã (getByDiseaseCode) không lọc
         // vì chẩn đoán AI vẫn cần đọc các dòng ẩn.
         return repository.findAllByShowInGuideTrue()
             .stream()
             .map(mapper::toResponse)
             .toList();
    }

    @Override
    public DiseaseResponse getByDiseaseCode(String diseaseCode) {
        return repository.findByDiseaseCode(diseaseCode)
            .map(mapper::toResponse)
            .orElseThrow(() -> new BusinessException(ErrorCode.DISEASE_NOT_FOUND));
    }

    @Override
    public DiseaseResponse create(DiseaseRequest request) {
        Disease entity = mapper.toEntity(request);

        return mapper.toResponse(repository.save(entity));
    }

    @Override
    public List<DiseaseResponse> getAllBySeverityLevel(SeverityLevel severityLevel) {
        return repository.findAllBySeverityLevelAndShowInGuideTrue(severityLevel)
            .stream()
            .map(mapper::toResponse)
            .toList();
    }

    @Override
    public DiseaseResponse update(
        String diseaseCode,
        DiseaseRequest request
    ) {
        Disease entity = repository.findByDiseaseCode(diseaseCode)
            .orElseThrow(() -> new BusinessException(ErrorCode.DISEASE_NOT_FOUND));

        mapper.update(entity, request);

        return mapper.toResponse(repository.save(entity));
    }
}
