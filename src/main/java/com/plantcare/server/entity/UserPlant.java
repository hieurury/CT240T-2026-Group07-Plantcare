package com.plantcare.server.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import com.plantcare.server.enums.PlantHealthStatus;

import java.time.LocalDate;

@Entity
@Table(name = "user_plants")
@IdClass(UserPlantId.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserPlant {

    @Id
    @Column(name = "user_id")
    private Integer userId;

    @Id
    @Column(name = "plant_id")
    private Integer plantId;

    @Enumerated(EnumType.STRING)
    @Column(name = "health_status")
    private PlantHealthStatus healthStatus;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "plant_id", insertable = false, updatable = false)
    private Plant plant;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDate createdAt;

}
