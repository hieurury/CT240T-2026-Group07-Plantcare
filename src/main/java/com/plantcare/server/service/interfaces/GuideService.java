package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.response.GuideDetailResponse;
import com.plantcare.server.dto.response.GuideSummaryResponse;

import java.util.List;

public interface GuideService {

    /** Toàn bộ thẻ cẩm nang, mới nhất trước, không kèm detail. */
    List<GuideSummaryResponse> getAll();

    /** Một bài kèm detail; không có id thì ném BusinessException(GUIDE_NOT_FOUND). */
    GuideDetailResponse getById(String id);
}
