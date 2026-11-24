package com.plantcare.server.repository;

import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.DiagnosisStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface AIDiagnosisHistoryRepository extends JpaRepository<AIDiagnosisHistory, Integer> {

    Page<AIDiagnosisHistory> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);

    Optional<AIDiagnosisHistory> findByIdAndUser(Integer id, User user);

    Page<AIDiagnosisHistory> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @EntityGraph(attributePaths = {"disease"})
    List<AIDiagnosisHistory> findByDiagnosisStatusAndDiseaseIsNotNull(DiagnosisStatus status);

    /**
     * Danh sach chan doan cho quan tri vien (moi nhat truoc), nap san user/disease/plant.
     * Khoang thoi gian la [fromTime, toTimeExclusive); loc trang thai bang danh sach.
     * Khong dung tham so null de tranh loi kieu tham so null cua PostgreSQL.
     */
    @EntityGraph(attributePaths = {"user", "disease", "plant"})
    @Query("""
            select h from AIDiagnosisHistory h
            where h.createdAt >= :fromTime
              and h.createdAt < :toTimeExclusive
              and h.diagnosisStatus in :statuses
            order by h.createdAt desc, h.id desc
            """)
    Page<AIDiagnosisHistory> searchForAdmin(
            @Param("fromTime") LocalDateTime fromTime,
            @Param("toTimeExclusive") LocalDateTime toTimeExclusive,
            @Param("statuses") Collection<DiagnosisStatus> statuses,
            Pageable pageable);
}
