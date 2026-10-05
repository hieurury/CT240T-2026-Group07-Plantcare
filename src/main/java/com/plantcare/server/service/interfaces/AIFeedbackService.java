package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.AIFeedbackRequest;
import com.plantcare.server.dto.request.VerifyFeedbackRequest;
import com.plantcare.server.dto.response.AIFeedbackResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AIFeedbackService {

    AIFeedbackResponse submitFeedback(AIFeedbackRequest request);

    Page<AIFeedbackResponse> getPendingFeedback(Pageable pageable);

    AIFeedbackResponse verifyFeedback(Integer feedbackId, VerifyFeedbackRequest request);

    byte[] exportDatasetZip();
}
