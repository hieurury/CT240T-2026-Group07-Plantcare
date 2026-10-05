package com.plantcare.server.entity;

import com.plantcare.server.enums.DiagnosisStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "ai_diagnosis_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIDiagnosisHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "original_image_url", nullable = false, length = 500)
    private String originalImageUrl;

    @Column(name = "thumbnail_url", length = 500)
    private String thumbnailUrl;

    @Column(name = "confidence_score", nullable = false)
    private Float confidenceScore;

    @Column(name = "leaf_detected", nullable = false)
    private Boolean leafDetected;

    @Column(name = "user_feedback")
    private Boolean userFeedback; // true: dung, false: bao sai, null: chua danh gia

    @Enumerated(EnumType.STRING)
    @Column(name = "diagnosis_status", nullable = false, length = 50)
    private DiagnosisStatus diagnosisStatus;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disease_id")
    private Disease disease;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "plant_id")
    private Plant plant;
}
