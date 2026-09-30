package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.UserPlantRequest;
import com.plantcare.server.dto.response.UserPlantResponse;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.User;
import com.plantcare.server.entity.UserPlant;
import com.plantcare.server.entity.UserPlantId;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.UserPlantMapper;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.UserPlantRepository;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.UserPlantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserPlantServiceImpl implements UserPlantService {

    private final UserPlantRepository userPlantRepository;
    private final UserRepository userRepository;
    private final PlantRepository plantRepository;
    private final UserPlantMapper userPlantMapper;

    @Override
    public List<UserPlantResponse> getAll() {
        return userPlantRepository.findAll()
                .stream()
                .map(userPlantMapper::toResponse)
                .toList();
    }

    @Override
    public UserPlantResponse getById(Integer userId, Integer plantId) {
        UserPlantId userPlantId = new UserPlantId(userId, plantId);
        UserPlant userPlant = userPlantRepository.findById(userPlantId)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.USER_PLANT_NOT_FOUND, "Không tìm thấy liên kết giữa User ID " + userId + " và Plant ID " + plantId));
        return userPlantMapper.toResponse(userPlant);
    }

    @Override
    public List<UserPlantResponse> getByUserId(Integer userId) {
        if (!userRepository.existsById(userId)) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với ID: " + userId);
        }
        return userPlantRepository.findByUserId(userId)
                .stream()
                .filter(up -> up.getPlant() != null && !Boolean.TRUE.equals(up.getPlant().getIsDeleted()))
                .map(userPlantMapper::toResponse)
                .toList();
    }

    @Override
    public List<UserPlantResponse> getByPlantId(Integer plantId) {
        if (plantRepository.findByIdAndIsDeletedFalse(plantId).isEmpty()) {
            throw new BusinessException(ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + plantId);
        }
        return userPlantRepository.findByPlantId(plantId)
                .stream()
                .map(userPlantMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public UserPlantResponse create(UserPlantRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với ID: " + request.getUserId()));

        Plant plant = plantRepository.findByIdAndIsDeletedFalse(request.getPlantId())
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + request.getPlantId()));

        UserPlantId userPlantId = new UserPlantId(request.getUserId(), request.getPlantId());
        if (userPlantRepository.existsById(userPlantId)) {
            throw new BusinessException(
                    ErrorCode.USER_PLANT_ALREADY_EXISTS, "Người dùng đã được gán với cây này");
        }

        UserPlant userPlant = UserPlant.builder()
                .user(user)
                .plant(plant)
                .build();

        return userPlantMapper.toResponse(userPlantRepository.save(userPlant));
    }

    @Override
    @Transactional
    public void delete(Integer userId, Integer plantId) {
        UserPlantId userPlantId = new UserPlantId(userId, plantId);
        if (!userPlantRepository.existsById(userPlantId)) {
            throw new BusinessException(
                    ErrorCode.USER_PLANT_NOT_FOUND, "Không tìm thấy liên kết giữa User ID " + userId + " và Plant ID " + plantId);
        }
        userPlantRepository.deleteById(userPlantId);
    }
}
