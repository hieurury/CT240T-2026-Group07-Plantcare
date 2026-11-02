package com.plantcare.server.service.implement;

import com.plantcare.server.dto.response.AdminDiagnosisResponse;
import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.mapper.AdminDiagnosisMapper;
import com.plantcare.server.repository.AIDiagnosisHistoryRepository;
import com.plantcare.server.service.interfaces.AdminDiagnosisService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminDiagnosisServiceImpl implements AdminDiagnosisService {

    static final int MAX_PAGE_SIZE = 200;
    static final int DEFAULT_PAGE_SIZE = 20;

    // Moc thoi gian thay cho "khong gioi han" (tranh tham so null trong truy van)
    private static final LocalDateTime MIN_TIME = LocalDateTime.of(1970, 1, 1, 0, 0);
    private static final LocalDateTime MAX_TIME = LocalDateTime.of(9999, 1, 1, 0, 0);

    private final AIDiagnosisHistoryRepository historyRepository;
    private final AdminDiagnosisMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminDiagnosisResponse> search(LocalDate from, LocalDate to, DiagnosisStatus status, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = size < 1 ? DEFAULT_PAGE_SIZE : Math.min(size, MAX_PAGE_SIZE);

        LocalDateTime fromTime = from != null ? from.atStartOfDay() : MIN_TIME;
        LocalDateTime toTimeExclusive = to != null ? to.plusDays(1).atStartOfDay() : MAX_TIME;
        List<DiagnosisStatus> statuses = status != null ? List.of(status) : List.of(DiagnosisStatus.values());

        Page<AIDiagnosisHistory> result = historyRepository.searchForAdmin(
                fromTime, toTimeExclusive, statuses, PageRequest.of(safePage, safeSize));
        return result.map(mapper::toResponse);
    }
}
