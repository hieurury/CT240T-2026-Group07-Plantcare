package com.plantcare.server.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "care_action_types")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareActionType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank(message = "Mã hành động chăm sóc không được để trống")
    @Column(name = "care_action_code", nullable = false, unique = true)
    private String careActionCode;

    @NotBlank(message = "Tên hành động chăm sóc không được để trống")
    @Column(name = "care_action_name", nullable = false)
    private String careActionName;

    @Column(name = "care_action_icon")
    private String careActionIcon;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

}
