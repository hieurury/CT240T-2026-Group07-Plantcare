package com.plantcare.server.service.implement;

import com.plantcare.server.dto.response.GuideDetailResponse;
import com.plantcare.server.dto.response.GuideSummaryResponse;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.GuideMapper;
import com.plantcare.server.repository.GuideRepository;
import com.plantcare.server.service.interfaces.GuideService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GuideServiceImpl implements GuideService {

    private final GuideRepository repository;
    private final GuideMapper mapper;

    @Override
    public List<GuideSummaryResponse> getAll() {
        return repository.findAllByOrderByPublishedAtDescIdAsc()
            .stream()
            .map(mapper::toSummary)
            .toList();
    }

    @Override
    public GuideDetailResponse getById(String id) {
        return repository.findById(id)
            .map(mapper::toDetail)
            .orElseThrow(() -> new BusinessException(ErrorCode.GUIDE_NOT_FOUND));
    }
}
