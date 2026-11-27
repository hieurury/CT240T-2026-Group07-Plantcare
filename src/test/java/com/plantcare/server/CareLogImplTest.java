package com.plantcare.server;

import com.plantcare.server.dto.request.CareLogRequest;
import com.plantcare.server.dto.response.CareLogResponse;
import com.plantcare.server.entity.CareLog;
import com.plantcare.server.entity.CareSchedule;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.Role;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.CareLogMapper;
import com.plantcare.server.repository.CareLogRepository;
import com.plantcare.server.repository.CareScheduleRepository;
import com.plantcare.server.repository.UserPlantRepository;
import com.plantcare.server.repository.UserRepository;
import com.plantcare.server.service.implement.CareLogImpl;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Kiểm thử nghiệp vụ CareLogImpl: chặn ngày tương lai và hỗ trợ xóa nhật ký (hoàn tác) kèm kiểm tra quyền sở hữu.
 * Dùng Mockito nên không cần kết nối CSDL.
 */
@ExtendWith(MockitoExtension.class)
class CareLogImplTest {

    @Mock
    private CareLogRepository repository;

    @Mock
    private CareScheduleRepository careScheduleRepository;

    @Mock
    private CareLogMapper mapper;

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserPlantRepository userPlantRepository;

    @InjectMocks
    private CareLogImpl service;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    private CareSchedule sampleSchedule(int scheduleId, int plantId) {
        Plant plant = Plant.builder().id(plantId).plantName("Ớt hiểm kiểng").build();
        return CareSchedule.builder().id(scheduleId).plant(plant).intervalDay(2).isActive(true).build();
    }

    @Test
    void create_futurePerformedAt_throwsInvalidRequest() {
        CareSchedule schedule = sampleSchedule(3, 10);
        when(careScheduleRepository.findById(3)).thenReturn(Optional.of(schedule));

        CareLogRequest request = CareLogRequest.builder()
                .careScheduleId(3)
                .performedAt(LocalDate.now().plusDays(1))
                .healthNote("Ghi nhận trước")
                .build();

        BusinessException ex = assertThrows(BusinessException.class, () -> service.create(request));
        assertEquals(ErrorCode.INVALID_REQUEST, ex.getErrorCode());
        verify(repository, never()).save(any());
    }

    @Test
    void create_todayPerformedAt_succeeds() {
        CareSchedule schedule = sampleSchedule(3, 10);
        LocalDate today = LocalDate.now();
        CareLogRequest request = CareLogRequest.builder()
                .careScheduleId(3)
                .performedAt(today)
                .healthNote("Hoàn tất chăm sóc")
                .build();
        CareLog entity = CareLog.builder().id(11).careSchedule(schedule).performedAt(today).build();
        CareLogResponse expected = CareLogResponse.builder().id(11).careScheduleId(3).performedAt(today).build();

        when(careScheduleRepository.findById(3)).thenReturn(Optional.of(schedule));
        when(mapper.toEntity(request, schedule)).thenReturn(entity);
        when(repository.save(entity)).thenReturn(entity);
        when(mapper.toResponse(entity)).thenReturn(expected);

        CareLogResponse actual = service.create(request);
        assertEquals(11, actual.getId());
        verify(repository).save(entity);
    }

    @Test
    void update_futurePerformedAt_throwsInvalidRequest() {
        CareSchedule schedule = sampleSchedule(3, 10);
        CareLog existing = CareLog.builder().id(12).careSchedule(schedule).performedAt(LocalDate.now()).build();
        when(careScheduleRepository.findById(3)).thenReturn(Optional.of(schedule));
        when(repository.findById(12)).thenReturn(Optional.of(existing));

        CareLogRequest request = CareLogRequest.builder()
                .careScheduleId(3)
                .performedAt(LocalDate.now().plusDays(2))
                .build();

        BusinessException ex = assertThrows(BusinessException.class, () -> service.update(12, request));
        assertEquals(ErrorCode.INVALID_REQUEST, ex.getErrorCode());
        verify(repository, never()).save(any());
    }

    @Test
    void delete_existingLog_deletesEntity() {
        CareSchedule schedule = sampleSchedule(3, 10);
        CareLog existing = CareLog.builder().id(21).careSchedule(schedule).build();
        when(repository.findById(21)).thenReturn(Optional.of(existing));

        service.delete(21);

        verify(repository).delete(existing);
    }

    @Test
    void delete_missingLog_throwsCareLogNotFound() {
        when(repository.findById(99)).thenReturn(Optional.empty());

        BusinessException ex = assertThrows(BusinessException.class, () -> service.delete(99));
        assertEquals(ErrorCode.CARE_LOG_NOT_FOUND, ex.getErrorCode());
        verify(repository, never()).delete(any());
    }

    @Test
    void delete_otherUsersLog_throwsForbidden() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("userA@gmail.com", "pw", List.of()));
        User userA = User.builder().id(1).email("userA@gmail.com").role(Role.ROLE_USER).build();
        CareSchedule otherSchedule = sampleSchedule(5, 77);
        CareLog existing = CareLog.builder().id(33).careSchedule(otherSchedule).build();

        when(repository.findById(33)).thenReturn(Optional.of(existing));
        when(userRepository.findByEmail("userA@gmail.com")).thenReturn(Optional.of(userA));
        when(userPlantRepository.findByUserIdAndPlantId(1, 77)).thenReturn(Optional.empty());

        BusinessException ex = assertThrows(BusinessException.class, () -> service.delete(33));
        assertEquals(ErrorCode.FORBIDDEN, ex.getErrorCode());
        verify(repository, never()).delete(any());
    }
}
