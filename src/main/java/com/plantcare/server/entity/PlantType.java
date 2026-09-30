package com.plantcare.server.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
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

    @NotBlank(message = "Tên thông thường không được để trống")
    @Size(max = 100, message = "Tên thông thường tối đa 100 ký tự")
    @Column(name = "common_name", nullable = false, unique = true, length = 100)
    private String commonName;

    @Size(max = 150, message = "Tên khoa học tối đa 150 ký tự")
    @Column(name = "scienific_name", length = 150)
    private String scienificName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Size(max = 100, message = "Yêu cầu ánh sáng tối đa 100 ký tự")
    @Column(name = "light_requirement", length = 100)
    private String lightRequirement;

    @Column(name = "watering_interval_day")
    private Integer wateringIntervalDay;

    @Size(max = 100, message = "Loại đất tối đa 100 ký tự")
    @Column(name = "soil_type", length = 100)
    private String soilType;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDate createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDate updatedAt;

    @Size(max = 500, message = "Đường dẫn ảnh mặc định tối đa 500 ký tự")
    @Column(name = "default_image_url", length = 500)
    private String defaultImageUrl;

}
