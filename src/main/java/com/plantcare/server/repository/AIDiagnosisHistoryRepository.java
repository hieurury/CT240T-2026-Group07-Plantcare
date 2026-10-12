package com.plantcare.server.repository;

import com.plantcare.server.entity.AIDiagnosisHistory;
import com.plantcare.server.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AIDiagnosisHistoryRepository extends JpaRepository<AIDiagnosisHistory, Integer> {

    Page<AIDiagnosisHistory> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);

    Optional<AIDiagnosisHistory> findByIdAndUser(Integer id, User user);

    Page<AIDiagnosisHistory> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
