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
@Table(name = "plants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Plant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "plant_name")
    private String plant_name;

    @Column(name = "planting_date")
    private LocalDate planting_date;

    @Column(name = "location")
    private String location;

    @Column(name = "image_url")
    private String image_url;

    @Column(name = "notes")
    private String notes;

    @Column(name = "is_deleted")
    private Boolean is_deleted;

    @CreationTimestamp
    @Column(name = "created_at")
    private LocalDate created_at;

    // khoa ngoai
    @Column(name = "plant_type_id")
    private Integer plant_type_id;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "user_plants",
        joinColumns = @JoinColumn(name = "plant_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    @Builder.Default
    private java.util.Set<User> users = new java.util.HashSet<>();

}
