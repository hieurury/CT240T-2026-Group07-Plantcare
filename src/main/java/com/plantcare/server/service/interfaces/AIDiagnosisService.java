package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.response.AIDiagnosisHistoryResponse;
import com.plantcare.server.dto.response.DiagnosisResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface AIDiagnosisService {

    DiagnosisResponse diagnose(MultipartFile imageFile, Integer plantId);

    DiagnosisResponse diagnose(MultipartFile imageFile, Integer plantId, Boolean saveToProfile);

    DiagnosisResponse diagnose(List<MultipartFile> imageFiles, Integer plantId, Boolean saveToProfile);

    Page<AIDiagnosisHistoryResponse> getUserHistory(Pageable pageable);

    DiagnosisResponse getHistoryDetail(Integer id);

    DiagnosisResponse consultGemini(Integer historyId);

    DiagnosisResponse linkPlantToHistory(Integer historyId, Integer plantId);

    DiagnosisResponse saveHistoryToProfile(Integer historyId, Integer plantId);
}
