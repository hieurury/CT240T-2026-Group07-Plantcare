package com.plantcare.server.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "ai_model_feedback")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIModelFeedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "user_comment", columnDefinition = "TEXT")
    private String userComment;

    @Enumerated(EnumType.STRING)
    @Column(name = "feedback_type")
    private com.plantcare.server.enums.FeedbackType feedbackType;

    @Column(name = "admin_note", columnDefinition = "TEXT")
    private String adminNote;

    @Builder.Default
    @Column(name = "is_exported", nullable = false)
    private Boolean isExported = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "exported_at")
    private LocalDateTime exportedAt;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ai_diagnosis_history_id", nullable = false, unique = true)
    private AIDiagnosisHistory aiDiagnosisHistory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "corrected_disease_id")
    private Disease correctedDisease;
}
