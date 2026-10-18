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
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlantServiceImpl implements PlantService {

    private final PlantRepository plantRepository;
    private final PlantTypeRepository plantTypeRepository;
    private final UserRepository userRepository;
    private final UserPlantRepository userPlantRepository;
    private final PlantMapper plantMapper;

    // theem anh
    private String saveImage(MultipartFile file) {
        if (file == null || file.isEmpty())
            return null;
        try {
            String uploadDir = "uploads/";
            java.io.File dir = new java.io.File(uploadDir);
            if (!dir.exists())
                dir.mkdirs();

            // Tạo tên file duy nhất tránh trùng lặp
            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            java.nio.file.Path path = java.nio.file.Paths.get(uploadDir + fileName);
            java.nio.file.Files.copy(file.getInputStream(), path, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

            // đường dẫn trả về sau khi lưu
            return "/uploads/" + fileName;
        } catch (Exception e) {
            throw new RuntimeException("Không thể lưu file ảnh: " + e.getMessage());
        }
    }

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
    @Transactional
    public PlantResponse create(PlantRequest request) {
        User owner = resolveOwnerUser(request.getUserId());
        if (owner == null) {
            throw new BusinessException(
                    ErrorCode.FORBIDDEN, "Không xác định được chủ sở hữu của cây. Vui lòng đăng nhập để thực hiện.");
        }

        PlantType plantType = null;
        if (request.getPlantTypeId() != null) {
            plantType = plantTypeRepository.findById(request.getPlantTypeId())
                    .orElseThrow(() -> new BusinessException(
                            ErrorCode.PLANT_TYPE_NOT_FOUND,
                            "Không tìm thấy loại cây với ID: " + request.getPlantTypeId()));
        }

        // luu anh lay link
        String imageUrl = saveImage(request.getImage());

        Plant plant = plantMapper.toEntity(request, plantType, imageUrl);
        Plant savedPlant = plantRepository.save(plant);

        // Tạo liên kết UserPlant để cây có chủ sở hữu ngay lập tức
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

        User currentUser = getCurrentUserOrNull();
        if (currentUser != null && currentUser.getRole() != Role.ROLE_ADMIN) {
            boolean isOwner = userPlantRepository.findByUserIdAndPlantId(currentUser.getId(), id).isPresent();
            if (!isOwner) {
                throw new BusinessException(
                        ErrorCode.FORBIDDEN, "Bạn không có quyền cập nhật cây này");
            }
        }

        PlantType plantType = null;
        if (request.getPlantTypeId() != null) {
            plantType = plantTypeRepository.findById(request.getPlantTypeId())
                    .orElseThrow(() -> new BusinessException(
                            ErrorCode.PLANT_TYPE_NOT_FOUND,
                            "Không tìm thấy loại cây với ID: " + request.getPlantTypeId()));
        }
        // luu anh lay link
        String imageUrl = request.getImage() != null && !request.getImage().isEmpty()
                ? saveImage(request.getImage())
                : plant.getImageUrl();

        plantMapper.update(plant, request, plantType, imageUrl);
        Plant savedPlant = plantRepository.save(plant);

        PlantHealthStatus currentHealth = null;
        if (currentUser != null) {
            var upOpt = userPlantRepository.findByUserIdAndPlantId(currentUser.getId(), id);
            if (upOpt.isPresent()) {
                var up = upOpt.get();
                if (request.getHealthStatus() != null) {
                    up.setHealthStatus(request.getHealthStatus());
                    userPlantRepository.save(up);
                }
                currentHealth = up.getHealthStatus();
            }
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
        if (currentUser != null && currentUser.getRole() != Role.ROLE_ADMIN) {
            boolean isOwner = userPlantRepository.findByUserIdAndPlantId(currentUser.getId(), id).isPresent();
            if (!isOwner) {
                throw new BusinessException(
                        ErrorCode.FORBIDDEN, "Bạn không có quyền xóa cây này");
            }
        }

        // Soft delete theo field isDeleted
        plant.setIsDeleted(true);
        plantRepository.save(plant);
    }
}
