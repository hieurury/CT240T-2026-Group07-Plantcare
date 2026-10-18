package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.UserPlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.dto.response.UserPlantResponse;
import com.plantcare.server.enums.PlantHealthStatus;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.User;
import com.plantcare.server.entity.UserPlant;
import com.plantcare.server.entity.UserPlantId;
import com.plantcare.server.enums.Role;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.PlantMapper;
import com.plantcare.server.mapper.UserPlantMapper;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.UserPlantRepository;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.UserPlantService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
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
    private final PlantMapper plantMapper;

    // lấy thông tin người dùng hiện tại đang thực hiện truy cập dữ liệu
    public User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.EMAIL_NOT_FOUND, "Không tìm thấy người dùng với email: " + email));
    }

    // kiểm tra quyền hạn của họ đối với dữ liệu đang muốn lấy
    // ADMIN thì được tất
    // Chủ cây cũng lấy được
    // không phải 1 trong 2 thì không được
    private void validateOwnerOrAdmin(Integer targetUserId) {
        User currentUser = getCurrentUser();
        if (currentUser.getRole() != Role.ROLE_ADMIN && !currentUser.getId().equals(targetUserId)) {
            throw new BusinessException(
                    ErrorCode.FORBIDDEN, "Bạn không có quyền thao tác trên cây của người dùng khác");
        }
    }

    @Override
    public List<UserPlantResponse> getAll() {
        return userPlantRepository.findAll()
                .stream()
                .map(userPlantMapper::toResponse)
                .toList();
    }

    @Override
    public UserPlantResponse getById(Integer userId, Integer plantId) {
        validateOwnerOrAdmin(userId); // check quyền trước

        UserPlantId userPlantId = new UserPlantId(userId, plantId);
        UserPlant userPlant = userPlantRepository.findById(userPlantId)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.USER_PLANT_NOT_FOUND,
                        "Không tìm thấy liên kết giữa User ID " + userId + " và Plant ID " + plantId));
        return userPlantMapper.toResponse(userPlant);
    }

    @Override
    public List<UserPlantResponse> getAllByUserId(Integer userId) {
        validateOwnerOrAdmin(userId); // check quyền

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
    @Transactional(readOnly = true)
    public List<PlantResponse> getAllPlantByUserId(Integer userId) {
        validateOwnerOrAdmin(userId); // check quyền

        if (!userRepository.existsById(userId)) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với ID: " + userId);
        }
        return userPlantRepository.findByUserId(userId)
                .stream()
                .filter(up -> up.getPlant() != null && !Boolean.TRUE.equals(up.getPlant().getIsDeleted()))
                .map(up -> {
                    PlantResponse res = plantMapper.toResponse(up.getPlant());
                    res.setHealthStatus(up.getHealthStatus());
                    return res;
                })
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PlantResponse> getMyPlants() {
        User currentUser = getCurrentUser();
        return getAllPlantByUserId(currentUser.getId());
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
        validateOwnerOrAdmin(request.getUserId());// check quyền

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

        PlantHealthStatus healthStatus = request.getHealthStatus() != null
                ? request.getHealthStatus()
                : PlantHealthStatus.HEALTHY;

        UserPlant userPlant = UserPlant.builder()
                .userId(user.getId())
                .plantId(plant.getId())
                .healthStatus(healthStatus)
                .user(user)
                .plant(plant)
                .build();

        return userPlantMapper.toResponse(userPlantRepository.save(userPlant));
    }

    @Override
    @Transactional
    public UserPlantResponse update(UserPlantRequest request) {
        validateOwnerOrAdmin(request.getUserId());// check quyền

        UserPlantId userPlantId = new UserPlantId(request.getUserId(), request.getPlantId());
        UserPlant userPlant = userPlantRepository.findById(userPlantId)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.USER_PLANT_NOT_FOUND,
                        "Không tìm thấy liên kết giữa User ID " + request.getUserId() + " và Plant ID "
                                + request.getPlantId()));

        userPlantMapper.update(userPlant, request);

        return userPlantMapper.toResponse(userPlantRepository.save(userPlant));
    }

    @Override
    @Transactional
    public void delete(UserPlantRequest request) {
        validateOwnerOrAdmin(request.getUserId());// check quyền

        UserPlantId userPlantId = new UserPlantId(request.getUserId(), request.getPlantId());
        if (!userPlantRepository.existsById(userPlantId)) {
            throw new BusinessException(
                    ErrorCode.USER_PLANT_NOT_FOUND,
                    "Không tìm thấy liên kết giữa User ID " + request.getUserId() + " và Plant ID "
                            + request.getPlantId());
        }
        userPlantRepository.deleteById(userPlantId);
    }
}
