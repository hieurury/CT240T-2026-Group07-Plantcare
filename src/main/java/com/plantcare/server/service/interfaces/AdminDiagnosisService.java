package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.response.AdminDiagnosisResponse;
import com.plantcare.server.enums.DiagnosisStatus;
import org.springframework.data.domain.Page;

import java.time.LocalDate;

public interface AdminDiagnosisService {

    /**
     * Liet ke chan doan cua moi nguoi dung (moi nhat truoc), phan trang va loc tuy chon.
     *
     * @param from   ngay bat dau (bao gom), null = khong gioi han
     * @param to     ngay ket thuc (bao gom ca ngay do), null = khong gioi han
     * @param status trang thai chan doan, null = tat ca
     * @param size   bi chan trong khoang [1, 200]
     */
    Page<AdminDiagnosisResponse> search(LocalDate from, LocalDate to, DiagnosisStatus status, int page, int size);
}
