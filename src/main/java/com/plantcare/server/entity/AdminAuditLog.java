package com.plantcare.server.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "admin_audit_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminAuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "admin_user_id", referencedColumnName = "id")
    private User adminUser;

    @Column(name = "action_type")
    private String actionType;

    @Column(name = "target_entity")
    private String targetEntity;

    @ManyToOne
    @JoinColumn(name = "target_user_id", referencedColumnName = "id")
    private User targetUser;

    @Column(name = "ip_address")
    private String ipAddress;

    @Column(name = "reason")
    private String reason;

    @Column(name = "user_agent")
    private String userAgent;

    @Column(name = "http_methods")
    private String httpMethods;

    @Column(name = "request_uri")
    private String requestUri;

    @Column(name = "status_code")
    private Integer statusCode;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
