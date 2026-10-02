package com.plantcare.server.repository;

import com.plantcare.server.entity.UserPlant;
import com.plantcare.server.entity.UserPlantId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPlantRepository extends JpaRepository<UserPlant, UserPlantId> {

    List<UserPlant> findByUserId(Integer userId);

    List<UserPlant> findByPlantId(Integer plantId);

    Optional<UserPlant> findByUserIdAndPlantId(Integer userId, Integer plantId);

    void deleteByUserId(Integer userId);

    void deleteByUserIdAndPlantId(Integer userId, Integer plantId);
}
