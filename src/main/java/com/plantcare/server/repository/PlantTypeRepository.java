package com.plantcare.server.repository;

import com.plantcare.server.entity.PlantType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PlantTypeRepository extends JpaRepository<PlantType, Integer> {

    Optional<PlantType> findBycommon_name(String common_name);

    Optional<PlantType> findByscienific_name(String scienific_name);

    Boolean existsBycommon_name(String common_name);

    Boolean existsByscienific_name(String scienific_name);
}
