package com.plantcare.server.repository;

import com.plantcare.server.entity.CareSchedule;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CareScheduleRepository extends JpaRepository<CareSchedule, Integer> {

    List<CareSchedule> findByPlantId(Integer plantId);

    List<CareSchedule> findByPlantIdIn(List<Integer> plantIds);

}
