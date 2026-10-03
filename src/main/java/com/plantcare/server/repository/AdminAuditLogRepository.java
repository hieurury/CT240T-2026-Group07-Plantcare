package com.plantcare.server.repository;

import com.plantcare.server.entity.AdminAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface AdminAuditLogRepository extends JpaRepository<AdminAuditLog, Integer>, JpaSpecificationExecutor<AdminAuditLog> {
}
