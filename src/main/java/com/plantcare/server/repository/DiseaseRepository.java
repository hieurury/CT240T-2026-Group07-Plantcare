package com.plantcare.server.repository;

import com.plantcare.server.entity.Disease;
import com.plantcare.server.enums.SeverityLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DiseaseRepository extends JpaRepository<Disease, Integer> {

    Optional<Disease> findByDiseaseCode(String diseaseCode);

    List<Disease> findAllBySeverityLevel(SeverityLevel severityLevel);

    /** Các bệnh được hiển thị ở trang Cẩm nang (show_in_guide = true). */
    List<Disease> findAllByShowInGuideTrue();

    List<Disease> findAllBySeverityLevelAndShowInGuideTrue(SeverityLevel severityLevel);
}
