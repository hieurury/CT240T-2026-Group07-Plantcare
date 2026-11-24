package com.plantcare.server.repository;

import com.plantcare.server.entity.AIModelFeedback;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AIModelFeedbackRepository extends JpaRepository<AIModelFeedback, Integer> {

    Optional<AIModelFeedback> findByAiDiagnosisHistoryId(Integer historyId);

    Page<AIModelFeedback> findByCorrectedDiseaseIsNull(Pageable pageable);

    List<AIModelFeedback> findByIsExportedFalseAndCorrectedDiseaseIsNotNull();

    @EntityGraph(attributePaths = {"aiDiagnosisHistory", "aiDiagnosisHistory.disease", "correctedDisease"})
    List<AIModelFeedback> findByCorrectedDiseaseIsNotNull();
}
