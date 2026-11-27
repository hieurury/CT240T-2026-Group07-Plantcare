package com.plantcare.server.repository;

import com.plantcare.server.entity.CareLog;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface CareLogRepository extends JpaRepository<CareLog, Integer> {

    List<CareLog> findAllByCareScheduleId(Integer id);

    List<CareLog> findByCareSchedulePlantIdIn(List<Integer> plantIds);

    /** Xoa moi nhat ky cua mot lich (care_logs.care_schedule_id la khoa ngoai NOT NULL). */
    @Modifying
    @Query("delete from CareLog c where c.careSchedule.id = :careScheduleId")
    void deleteAllByCareScheduleId(@Param("careScheduleId") Integer careScheduleId);

}
