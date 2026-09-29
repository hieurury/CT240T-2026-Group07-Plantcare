package com.plantcare.server.entity;

import com.plantcare.server.enums.Role;
import com.plantcare.server.enums.UserStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.Pattern;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;

@Entity
@Table(name = "plant_types")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlantType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "common_name")
    private String common_name;

    @Column(name = "scienific_name")
    private String scienific_name;

    @Column(name = "description")
    private String description;

    @Column(name = "light_requirement")
    private String light_requirement;

    @Column(name = "watering_interval_day")
    private Integer watering_interval_day;

    @Column(name = "soil_type")
    private String soil_type;

    @CreationTimestamp
    @Column(name = "created_at")
    private LocalDate created_at;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDate updated_at;

    @Column(name = "default_image_url")
    private String default_image_url;

}
