package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.PlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.User;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.PlantMapper;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.PlantTypeRepository;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.PlantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PlantServiceImpl implements PlantService {

    private final PlantRepository plantRepository;
    private final PlantTypeRepository plantTypeRepository;
    private final UserRepository userRepository;
    private final PlantMapper plantMapper;

    @Override
    public List<PlantResponse> getAll() {
        return plantRepository.findByIsDeletedFalse()
                .stream()
                .map(plantMapper::toResponse)
                .toList();
    }

    @Override
    public List<PlantResponse> getByUserId(Integer userId) {
        return plantRepository.findByUserIdAndIsDeletedFalse(userId)
                .stream()
                .map(plantMapper::toResponse)
                .toList();
    }

    @Override
    public List<PlantResponse> getByPlantTypeId(Integer plantTypeId) {
        return plantRepository.findByPlantTypeIdAndIsDeletedFalse(plantTypeId)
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
        if (request.getPlantTypeId() != null && !plantTypeRepository.existsById(request.getPlantTypeId())) {
            throw new BusinessException(
                    ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + request.getPlantTypeId());
        }

        Plant plant = plantMapper.toEntity(request);

        List<Integer> userIds = request.getAllUserIds();
        if (!userIds.isEmpty()) {
            List<User> users = userRepository.findAllById(userIds);
            plant.setUsers(new HashSet<>(users));
        }

        return plantMapper.toResponse(plantRepository.save(plant));
    }

    @Override
    public PlantResponse update(Integer id, PlantRequest request) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));

        if (request.getPlantTypeId() != null && !plantTypeRepository.existsById(request.getPlantTypeId())) {
            throw new BusinessException(
                    ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + request.getPlantTypeId());
        }

        plantMapper.update(plant, request);

        if (request.getUserIds() != null || request.getUserId() != null) {
            List<Integer> userIds = request.getAllUserIds();
            List<User> users = userRepository.findAllById(userIds);
            plant.setUsers(new HashSet<>(users));
        }

        return plantMapper.toResponse(plantRepository.save(plant));
    }

    @Override
    public void delete(Integer id) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));

        // Soft delete theo field is_deleted
        plant.setIs_deleted(true);
        plantRepository.save(plant);
    }
}
