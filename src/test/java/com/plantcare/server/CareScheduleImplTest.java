package com.plantcare.server;

import com.plantcare.server.entity.CareSchedule;
import com.plantcare.server.mapper.CareScheduleMapper;
import com.plantcare.server.repository.CareLogRepository;
import com.plantcare.server.repository.CareScheduleRepository;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.service.implement.CareScheduleImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Xoa lich cham soc phai xoa nhat ky (care_logs) cua lich truoc, vi care_logs
 * co khoa ngoai NOT NULL toi care_schedules; neu khong DELETE se loi rang buoc.
 * Dung Mockito nen khong can ket noi CSDL.
 */
@ExtendWith(MockitoExtension.class)
class CareScheduleImplTest {

    @Mock
    private CareScheduleRepository repository;

    @Mock
    private PlantRepository plantRepository;

    @Mock
    private CareScheduleMapper mapper;

    @Mock
    private CareLogRepository careLogRepository;

    @InjectMocks
    private CareScheduleImpl service;

    @Test
    void delete_removesCareLogsBeforeTheSchedule() {
        CareSchedule schedule = mock(CareSchedule.class);
        when(repository.findById(5)).thenReturn(Optional.of(schedule));

        service.delete(5);

        InOrder order = inOrder(careLogRepository, repository);
        order.verify(careLogRepository).deleteAllByCareScheduleId(5);
        order.verify(repository).delete(schedule);
    }

    @Test
    void delete_missingSchedule_doesNothing() {
        when(repository.findById(9)).thenReturn(Optional.empty());

        service.delete(9);

        verify(careLogRepository, never()).deleteAllByCareScheduleId(anyInt());
        verify(repository, never()).delete(any(CareSchedule.class));
    }
}
