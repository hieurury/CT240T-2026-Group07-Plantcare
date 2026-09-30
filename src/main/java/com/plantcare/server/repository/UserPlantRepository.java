package com.plantcare.server.repository;

import com.plantcare.server.entity.UserPlant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserPlantRepository extends JpaRepository<UserPlant, Integer> {

    List<UserPlant> findByUserId(Integer userId);

    List<UserPlant> findByPlantId(Integer plantId);

    void deleteByPlantId(Integer plantId);

    void deleteByUserIdAndPlantId(Integer userId, Integer plantId);

    boolean existsByUserIdAndPlantId(Integer userId, Integer plantId);
}
