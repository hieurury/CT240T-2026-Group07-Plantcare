package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.PlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.PlantMapper;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.PlantTypeRepository;
import com.plantcare.server.service.interfaces.PlantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlantServiceImpl implements PlantService {

    private final PlantRepository plantRepository;
    private final PlantTypeRepository plantTypeRepository;
    private final PlantMapper plantMapper;

    @Override
    public List<PlantResponse> getAll() {
        return plantRepository.findAllByIsDeletedFalse()
                .stream()
                .map(plantMapper::toResponse)
                .toList();
    }

    @Override
    public PlantResponse getById(Integer id) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));
        return plantMapper.toResponse(plant);
    }

    @Override
    public PlantResponse create(PlantRequest request) {
        PlantType plantType = null;
        if (request.getPlantTypeId() != null) {
            plantType = plantTypeRepository.findById(request.getPlantTypeId())
                    .orElseThrow(() -> new BusinessException(
                            ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + request.getPlantTypeId()));
        }

        Plant plant = plantMapper.toEntity(request, plantType);

        return plantMapper.toResponse(plantRepository.save(plant));
    }

    @Override
    public PlantResponse update(Integer id, PlantRequest request) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));

        PlantType plantType = null;
        if (request.getPlantTypeId() != null) {
            plantType = plantTypeRepository.findById(request.getPlantTypeId())
                    .orElseThrow(() -> new BusinessException(
                            ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + request.getPlantTypeId()));
        }

        plantMapper.update(plant, request, plantType);

        return plantMapper.toResponse(plantRepository.save(plant));
    }

    @Override
    public void delete(Integer id) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));

        // Soft delete theo field isDeleted
        plant.setIsDeleted(true);
        plantRepository.save(plant);
    }
}
