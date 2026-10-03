package com.plantcare.server.service.implement;

import com.plantcare.server.dto.response.AdminAuditLogResponse;
import com.plantcare.server.entity.AdminAuditLog;
import com.plantcare.server.mapper.AdminAuditMapper;
import com.plantcare.server.repository.AdminAuditLogRepository;
import com.plantcare.server.service.interfaces.AdminAuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.criteria.Predicate;
@Service
@RequiredArgsConstructor
public class AdminAuditServiceImpl implements AdminAuditLogService {

    private final AdminAuditLogRepository repository;
    private final AdminAuditMapper mapper;

    @Override
    public Page<AdminAuditLogResponse> getAuditLogs(
        String keyword,
        String actionType,
        String targetEntity,
        LocalDateTime startDate,
        LocalDateTime endDate,
        Pageable pageable
    ) {
        Specification<AdminAuditLog> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (keyword != null && !keyword.isEmpty()) {
                if (!keyword.trim().isEmpty()) {
                    String likeKeyword = "%" + keyword.trim().toLowerCase() + "%";
                    Predicate emailLike = cb.like(cb.lower(root.get("adminEmail")), likeKeyword);
                    Predicate descLike = cb.like(cb.lower(root.get("description")), likeKeyword);
                    predicates.add(cb.or(emailLike, descLike));
                }

                if (actionType != null && !actionType.isEmpty()) {
                    predicates.add(cb.equal(root.get("actionType"), actionType));
                }

                if (targetEntity != null && !targetEntity.isEmpty()) {
                    predicates.add(cb.equal(root.get("targetEntity"), targetEntity));
                }

                if (startDate != null) {
                    predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), startDate));
                }

                if (endDate != null) {
                    predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), endDate));
                }

                return cb.and(predicates.toArray(new Predicate[0]));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };



        return repository.findAll(spec, pageable).map(mapper::toResponse);

    }
}
