package com.plantcare.server.service.implement;

import java.time.LocalDate;
import java.util.List;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.plantcare.server.dto.request.CareLogRequest;
import com.plantcare.server.dto.response.CareLogResponse;
import com.plantcare.server.entity.CareLog;
import com.plantcare.server.entity.CareSchedule;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.Role;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.CareLogMapper;
import com.plantcare.server.repository.CareLogRepository;
import com.plantcare.server.repository.CareScheduleRepository;
import com.plantcare.server.repository.UserPlantRepository;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.interfaces.CareLogService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CareLogImpl implements CareLogService {

    private final CareLogRepository repository;
    private final CareScheduleRepository careScheduleRepository;
    private final CareLogMapper mapper;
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

    // Kiểm tra quyền sở hữu cây thông qua lịch chăm sóc (ADMIN được tất cả)
    private void validateScheduleAccess(CareSchedule careSchedule) {
        User currentUser = getCurrentUserOrNull();
        if (currentUser == null || currentUser.getRole() == Role.ROLE_ADMIN || userPlantRepository == null) {
            return;
        }
        if (careSchedule == null || careSchedule.getPlant() == null) {
            return;
        }
        boolean isOwner = userPlantRepository
                .findByUserIdAndPlantId(currentUser.getId(), careSchedule.getPlant().getId())
                .isPresent();
        if (!isOwner) {
            throw new BusinessException(
                    ErrorCode.FORBIDDEN,
                    "Bạn không có quyền thao tác trên nhật ký chăm sóc của người dùng khác");
        }
    }

    // Không cho phép ghi nhận nhật ký chăm sóc cho ngày trong tương lai
    private void validatePerformedAtNotFuture(LocalDate performedAt) {
        if (performedAt != null && performedAt.isAfter(LocalDate.now())) {
            throw new BusinessException(
                    ErrorCode.INVALID_REQUEST,
                    "Không thể ghi nhận chăm sóc cho ngày trong tương lai");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<CareLogResponse> getAll() {
        User currentUser = getCurrentUserOrNull();
        if (currentUser != null && currentUser.getRole() != Role.ROLE_ADMIN) {
            List<Integer> ownedPlantIds = getOwnedPlantIds(currentUser);
            if (ownedPlantIds.isEmpty()) {
                return List.of();
            }
            return repository.findByCareSchedulePlantIdIn(ownedPlantIds)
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
    @Transactional(readOnly = true)
    public List<CareLogResponse> getAllByCareScheduleId(Integer careScheduleId) {
        User currentUser = getCurrentUserOrNull();
        if (currentUser != null && currentUser.getRole() != Role.ROLE_ADMIN) {
            CareSchedule careSchedule = careScheduleRepository.findById(careScheduleId)
                    .orElseThrow(() -> new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND));
            validateScheduleAccess(careSchedule);
        }
        return repository.findAllByCareScheduleId(careScheduleId)
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public CareLogResponse create(CareLogRequest request) {
        CareSchedule careSchedule = careScheduleRepository.findById(request.getCareScheduleId())
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND));
        validateScheduleAccess(careSchedule);
        validatePerformedAtNotFuture(request.getPerformedAt());
        CareLog entity = mapper.toEntity(request, careSchedule);

        return mapper.toResponse(repository.save(entity));
    }

    @Override
    @Transactional
    public CareLogResponse update(Integer id, CareLogRequest request) {
        CareSchedule careSchedule = careScheduleRepository.findById(request.getCareScheduleId())
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND));
        CareLog entity = repository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_LOG_NOT_FOUND));
        validateScheduleAccess(entity.getCareSchedule());
        validateScheduleAccess(careSchedule);
        validatePerformedAtNotFuture(request.getPerformedAt());
        mapper.update(entity, request, careSchedule);
        return mapper.toResponse(repository.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public CareLogResponse getById(Integer id) {
        CareLog entity = repository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_LOG_NOT_FOUND));
        validateScheduleAccess(entity.getCareSchedule());
        return mapper.toResponse(entity);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        CareLog entity = repository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.CARE_LOG_NOT_FOUND));
        validateScheduleAccess(entity.getCareSchedule());
        repository.delete(entity);
    }

}
