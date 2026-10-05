package com.plantcare.server.repository;

import com.plantcare.server.entity.CareActionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CareActionTypeRepository extends JpaRepository<CareActionType, Integer> {

    Optional<CareActionType> findByCareActionCode(String careActionCode);

    Boolean existsByCareActionCode(String careActionCode);
}
