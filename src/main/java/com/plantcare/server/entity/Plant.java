package com.plantcare.server.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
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

    @NotBlank(message = "Tên cây không được để trống")
    @Size(max = 100, message = "Tên cây tối đa 100 ký tự")
    @Column(name = "plant_name", nullable = false, length = 100)
    private String plantName;

    @Column(name = "planting_date")
    private LocalDate plantingDate;

    @Size(max = 100, message = "Vị trí tối đa 100 ký tự")
    @Column(name = "location", length = 100)
    private String location;

    @Size(max = 500, message = "Đường dẫn ảnh tối đa 500 ký tự")
    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Builder.Default
    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDate createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDate updatedAt;

    // khoa ngoai
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "plant_type_id")
    private PlantType plantType;

}
