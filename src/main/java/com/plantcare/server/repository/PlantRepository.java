package com.plantcare.server.repository;

import com.plantcare.server.entity.Plant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlantRepository extends JpaRepository<Plant, Integer> {

    List<Plant> findAllByIsDeletedFalse();

    Optional<Plant> findByIdAndIsDeletedFalse(Integer id);
}
