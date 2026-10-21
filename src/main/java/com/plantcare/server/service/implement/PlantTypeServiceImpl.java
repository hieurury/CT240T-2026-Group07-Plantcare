package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.PlantTypeRequest;
import com.plantcare.server.dto.response.PlantTypeResponse;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.PlantTypeMapper;
import com.plantcare.server.repository.PlantTypeRepository;
import com.plantcare.server.service.interfaces.PlantTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlantTypeServiceImpl implements PlantTypeService {

    private final PlantTypeRepository repository;
    private final PlantTypeMapper mapper;

    private final SupabaseStorageService storage;

    @Override
    public List<PlantTypeResponse> getAll() {
        return repository.findAll()
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    public PlantTypeResponse getById(Integer id) {
        PlantType plantType = repository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + id));
        return mapper.toResponse(plantType);
    }

    @Override
    public PlantTypeResponse create(PlantTypeRequest request) {
        if (request.getCommonName() != null && repository.existsByCommonName(request.getCommonName())) {
            throw new BusinessException(
                    ErrorCode.PLANT_TYPE_ALREADY_EXISTS,
                    "Loại cây với tên '" + request.getCommonName() + "' đã tồn tại");
        }

        String defaultImageUrl = null;
        if (request.getDefaultImageUrl() != null && !request.getDefaultImageUrl().isEmpty()) {
            defaultImageUrl = storage.upload(request.getDefaultImageUrl());
        }

        PlantType plantType = mapper.toEntity(request, defaultImageUrl);
        return mapper.toResponse(repository.save(plantType));
    }

    @Override
    public PlantTypeResponse update(Integer id, PlantTypeRequest request) {
        PlantType plantType = repository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + id));

        // Giữ lại ảnh mặc định nếu không có ảnh mới được gửi lên
        String defaultImageUrl = plantType.getDefaultImageUrl();

        if (request.getDefaultImageUrl() != null && !request.getDefaultImageUrl().isEmpty()) {
            defaultImageUrl = storage.upload(request.getDefaultImageUrl());
        }

        mapper.update(plantType, request, defaultImageUrl);
        return mapper.toResponse(repository.save(plantType));
    }

    @Override
    public void delete(Integer id) {
        if (!repository.existsById(id)) {
            throw new BusinessException(
                    ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + id);
        }
        repository.deleteById(id);
    }
}
