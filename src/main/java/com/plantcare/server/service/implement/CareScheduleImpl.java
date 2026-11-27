package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.CareScheduleRequest;
import com.plantcare.server.dto.response.CareScheduleResponse;
import com.plantcare.server.entity.CareSchedule;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.Role;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.CareScheduleMapper;
import com.plantcare.server.repository.CareLogRepository;
import com.plantcare.server.repository.CareScheduleRepository;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.UserPlantRepository;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.CareScheduleService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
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
    private final UserRepository userRepository;
    private final UserPlantRepository userPlantRepository;

    // Lấy thông tin người dùng hiện tại nếu đã xác thực (giữ tương thích khi test không có SecurityContext)
    private User getCurrentUserOrNull() {
        if (userRepository == null) {
            return null;
        }
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            return userRepository.findByEmail(auth.getName()).orElse(null);
        }
        return null;
    }

    // Lấy danh sách plantId thuộc sở hữu của người dùng và chưa bị xóa mềm
    private List<Integer> getOwnedPlantIds(User currentUser) {
        if (userPlantRepository == null) {
            return List.of();
        }
        return userPlantRepository.findByUserId(currentUser.getId())
                .stream()
                .filter(up -> up.getPlant() != null && !Boolean.TRUE.equals(up.getPlant().getIsDeleted()))
                .map(up -> up.getPlant().getId())
                .toList();
    }

    // Kiểm tra quyền sở hữu cây trước khi đọc/thao tác lịch chăm sóc (ADMIN được tất cả)
    private void validatePlantAccess(Integer plantId) {
        User currentUser = getCurrentUserOrNull();
        if (currentUser == null || currentUser.getRole() == Role.ROLE_ADMIN || userPlantRepository == null) {
            return;
        }
        boolean isOwner = userPlantRepository.findByUserIdAndPlantId(currentUser.getId(), plantId).isPresent();
        if (!isOwner) {
            throw new BusinessException(
                    ErrorCode.FORBIDDEN,
                    "Bạn không có quyền thao tác trên lịch chăm sóc của người dùng khác");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<CareScheduleResponse> getAll() {
        User currentUser = getCurrentUserOrNull();
        if (currentUser != null && currentUser.getRole() != Role.ROLE_ADMIN) {
            List<Integer> ownedPlantIds = getOwnedPlantIds(currentUser);
            if (ownedPlantIds.isEmpty()) {
                return List.of();
            }
            return repository.findByPlantIdIn(ownedPlantIds)
                    .stream()
                    .map(mapper::toResponse)
                    .toList();
        }
        return repository.findAll()
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public CareScheduleResponse create(CareScheduleRequest request) {
        Plant plant = plantRepository.findById(request.getPlantId())
                .orElseThrow(() -> new BusinessException(ErrorCode.PLANT_NOT_FOUND));
        validatePlantAccess(plant.getId());
        CareSchedule entity = mapper.toEntity(request, plant);

        return mapper.toResponse(repository.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public CareScheduleResponse getById(Integer id) {
        CareSchedule entity = repository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND));
        if (entity.getPlant() != null) {
            validatePlantAccess(entity.getPlant().getId());
        }
        return mapper.toResponse(entity);
    }

    @Override
    @Transactional
    public CareScheduleResponse update(Integer id, CareScheduleRequest request) {
        Plant plant = plantRepository.findById(request.getPlantId())
                .orElseThrow(() -> new BusinessException(ErrorCode.PLANT_NOT_FOUND));
        CareSchedule entity = repository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND));
        if (entity.getPlant() != null) {
            validatePlantAccess(entity.getPlant().getId());
        }
        validatePlantAccess(plant.getId());

        mapper.update(entity, request, plant);

        return mapper.toResponse(repository.save(entity));
    }

    // Xoa nhat ky cua lich truoc roi moi xoa lich: care_logs co khoa ngoai NOT NULL
    // toi care_schedules nen xoa truc tiep lich da co nhat ky se bi loi rang buoc.
    @Override
    @Transactional
    public void delete(Integer id) {
        repository.findById(id).ifPresent(schedule -> {
            if (schedule.getPlant() != null) {
                validatePlantAccess(schedule.getPlant().getId());
            }
            careLogRepository.deleteAllByCareScheduleId(id);
            repository.delete(schedule);
        });
    }

    @Override
    @Transactional(readOnly = true)
    public List<CareScheduleResponse> getAllByPlantId(Integer plantId) {
        validatePlantAccess(plantId);
        return repository.findByPlantId(plantId)
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

}
