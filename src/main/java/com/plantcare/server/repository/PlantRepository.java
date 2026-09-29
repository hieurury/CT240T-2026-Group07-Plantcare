package com.plantcare.server.repository;

import com.plantcare.server.entity.Plant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlantRepository extends JpaRepository<Plant, Integer> {

    @Query("SELECT p FROM Plant p WHERE p.is_deleted = false")
    List<Plant> findByIsDeletedFalse();

    @Query("SELECT p FROM Plant p WHERE p.id = :id AND p.is_deleted = false")
    Optional<Plant> findByIdAndIsDeletedFalse(@Param("id") Integer id);

    @Query("SELECT p FROM Plant p JOIN p.users u WHERE u.id = :userId AND p.is_deleted = false")
    List<Plant> findByUserIdAndIsDeletedFalse(@Param("userId") Integer userId);

    @Query("SELECT p FROM Plant p WHERE p.plant_type_id = :plantTypeId AND p.is_deleted = false")
    List<Plant> findByPlantTypeIdAndIsDeletedFalse(@Param("plantTypeId") Integer plantTypeId);
}
