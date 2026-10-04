package com.plantcare.server.repository;

import com.plantcare.server.entity.CareLog;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CareLogRepository extends JpaRepository<CareLog, Integer> {

    List<CareLog> findAllByCareScheduleId(Integer id);

}
