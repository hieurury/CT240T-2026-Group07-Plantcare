package com.plantcare.server.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;

@Entity
@Table(name = "care_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "performed_at")
    private LocalDate performedAt;

    @Column(name = "health_note", columnDefinition = "TEXT")
    private String healthNote;

    @Column(name = "log_image_url")
    private String logImageUrl;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDate createdAt;

    // khoa ngoai
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "care_schedule_id", nullable = false)
    private CareSchedule careScheduleId;

}
