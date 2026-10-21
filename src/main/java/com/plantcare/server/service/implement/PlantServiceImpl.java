package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.PlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.entity.User;
import com.plantcare.server.entity.UserPlant;
import com.plantcare.server.enums.PlantHealthStatus;
import com.plantcare.server.enums.Role;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.PlantMapper;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.PlantTypeRepository;
import com.plantcare.server.repository.UserPlantRepository;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.PlantService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PlantServiceImpl implements PlantService {

    private final PlantRepository plantRepository;
    private final PlantTypeRepository plantTypeRepository;
    private final UserRepository userRepository;
    private final UserPlantRepository userPlantRepository;
    private final PlantMapper plantMapper;

    private final SupabaseStorageService storageService;

    private User getCurrentUserOrNull() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            return userRepository.findByEmail(auth.getName()).orElse(null);
        }
        return null;
    }

    private User resolveOwnerUser(Integer requestedUserId) {
        User currentUser = getCurrentUserOrNull();
        if (currentUser != null) {
            if (requestedUserId != null && !requestedUserId.equals(currentUser.getId())) {
                if (currentUser.getRole() == Role.ROLE_ADMIN) {
                    return userRepository.findById(requestedUserId)
                        .orElseThrow(() -> new BusinessException(
                            ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với ID: " + requestedUserId));
                } else {
                    throw new BusinessException(
                        ErrorCode.FORBIDDEN, "Bạn không có quyền tạo cây cho người dùng khác");
                }
            }
            return currentUser;
        }

        if (requestedUserId != null) {
            return userRepository.findById(requestedUserId)
                .orElseThrow(() -> new BusinessException(
                    ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với ID: " + requestedUserId));
        }

        return null;
    }

    @Override
    public List<PlantResponse> getAll() {
        User currentUser = getCurrentUserOrNull();
        return plantRepository.findAllByIsDeletedFalse()
            .stream()
            .map(plant -> {
                PlantResponse response = plantMapper.toResponse(plant);
                if (currentUser != null) {
                    UserPlant userPlant = userPlantRepository
                        .findByUserIdAndPlantId(currentUser.getId(), plant.getId())
                        .orElseGet(() -> userPlantRepository.findByPlantId(plant.getId())
                            .stream()
                            .findFirst()
                            .orElse(null));
                    if (userPlant != null) {
                        response.setHealthStatus(userPlant.getHealthStatus());
                    }
                }
                return response;
            })
            .toList();
    }

    @Override
    public PlantResponse getById(Integer id) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
            .orElseThrow(() -> new BusinessException(
                ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));

        PlantResponse response = plantMapper.toResponse(plant);

        // Bổ sung lấy healthStatus khi GET theo ID
        User currentUser = getCurrentUserOrNull();
        if (currentUser != null) {
            userPlantRepository.findByUserIdAndPlantId(currentUser.getId(), id)
                .ifPresent(up -> response.setHealthStatus(up.getHealthStatus()));
        }

        return response;
    }

    @Override
    @Transactional
    public PlantResponse create(PlantRequest request) {
        User owner = resolveOwnerUser(request.getUserId());
        if (owner == null) {
            throw new BusinessException(
                ErrorCode.USER_NOT_FOUND, "Không xác định được chủ sở hữu của cây. Vui lòng đăng nhập.");
        }

        PlantType plantType = null;
        if (request.getPlantTypeId() != null) {
            plantType = plantTypeRepository.findById(request.getPlantTypeId())
                .orElseThrow(() -> new BusinessException(
                    ErrorCode.PLANT_TYPE_NOT_FOUND,
                    "Không tìm thấy loại cây với ID: " + request.getPlantTypeId()));
        }

        // Lưu ảnh và lấy link
        String defaultImageUrl = null;
        if (request.getImage() != null && !request.getImage().isEmpty()) {
            defaultImageUrl = storageService.upload(request.getImage());
        }

        Plant plant = plantMapper.toEntity(request, plantType, defaultImageUrl);
        Plant savedPlant = plantRepository.save(plant);

        // Tạo liên kết UserPlant
        PlantHealthStatus health = request.getHealthStatus() != null
            ? request.getHealthStatus()
            : PlantHealthStatus.HEALTHY;

        UserPlant userPlant = UserPlant.builder()
            .userId(owner.getId())
            .plantId(savedPlant.getId())
            .healthStatus(health)
            .user(owner)
            .plant(savedPlant)
            .build();
        userPlantRepository.save(userPlant);

        PlantResponse response = plantMapper.toResponse(savedPlant);
        response.setHealthStatus(health);
        return response;
    }

    @Override
    @Transactional
    public PlantResponse update(Integer id, PlantRequest request) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
            .orElseThrow(() -> new BusinessException(
                ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));

        // 1. Kiểm tra đăng nhập
        User currentUser = getCurrentUserOrNull();
        if (currentUser == null) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND, "Người dùng chưa đăng nhập");
        }

        // 2. Tìm liên kết UserPlant của User hiện tại
        Optional<UserPlant> userPlantOpt = userPlantRepository.findByUserIdAndPlantId(currentUser.getId(), id);

        // Phân quyền: Nếu không phải Admin thì phải là chủ sở hữu cây
        if (currentUser.getRole() != Role.ROLE_ADMIN && userPlantOpt.isEmpty()) {
            throw new BusinessException(
                ErrorCode.FORBIDDEN, "Bạn không có quyền cập nhật cây này");
        }

        // 3. Tìm UserPlant thích hợp để update healthStatus
        UserPlant targetUserPlant = userPlantOpt.orElseGet(() -> {
            // Nếu là Admin và không sở hữu cây này, lấy UserPlant của chủ sở hữu cây
            List<UserPlant> userPlants = userPlantRepository.findByPlantId(id);
            return userPlants.isEmpty() ? null : userPlants.get(0);
        });

        if (request.getHealthStatus() != null && targetUserPlant == null) {
            throw new BusinessException(
                ErrorCode.USER_PLANT_NOT_FOUND,
                "Không tìm thấy liên kết chủ sở hữu của cây để cập nhật trạng thái sức khỏe");
        }

        // 4. Cập nhật PlantType nếu có
        PlantType plantType = null;
        if (request.getPlantTypeId() != null) {
            plantType = plantTypeRepository.findById(request.getPlantTypeId())
                .orElseThrow(() -> new BusinessException(
                    ErrorCode.PLANT_TYPE_NOT_FOUND,
                    "Không tìm thấy loại cây với ID: " + request.getPlantTypeId()));
        }

        // 5. Cập nhật ảnh nếu có upload mới
        String defaultImageUrl = plant.getImageUrl();
        if (request.getImage() != null && !request.getImage().isEmpty()) {
            defaultImageUrl = storageService.upload(request.getImage());
        }

        plantMapper.update(plant, request, plantType, defaultImageUrl);
        Plant savedPlant = plantRepository.save(plant);

        // 6. Cập nhật HealthStatus
        PlantHealthStatus currentHealth = null;
        if (targetUserPlant != null) {
            if (request.getHealthStatus() != null) {
                targetUserPlant.setHealthStatus(request.getHealthStatus());
                userPlantRepository.save(targetUserPlant);
            }
            currentHealth = targetUserPlant.getHealthStatus();
        }

        PlantResponse response = plantMapper.toResponse(savedPlant);
        response.setHealthStatus(currentHealth);
        return response;
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
            .orElseThrow(() -> new BusinessException(
                ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));

        User currentUser = getCurrentUserOrNull();
        if (currentUser == null) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND, "Người dùng chưa đăng nhập");
        }

        if (currentUser.getRole() != Role.ROLE_ADMIN) {
            boolean isOwner = userPlantRepository.findByUserIdAndPlantId(currentUser.getId(), id).isPresent();
            if (!isOwner) {
                throw new BusinessException(
                    ErrorCode.FORBIDDEN, "Bạn không có quyền xóa cây này");
            }
        }

        // Soft delete
        plant.setIsDeleted(true);
        plantRepository.save(plant);
    }
}