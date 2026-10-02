package com.plantcare.server.repository;

import com.plantcare.server.entity.PlantType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PlantTypeRepository extends JpaRepository<PlantType, Integer> {

    Optional<PlantType> findByCommonName(String commonName);

    Optional<PlantType> findByScienificName(String scienificName);

    Boolean existsByCommonName(String commonName);

    Boolean existsByScienificName(String scienificName);
}
