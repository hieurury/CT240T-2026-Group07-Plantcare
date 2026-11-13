package com.plantcare.server.entity;

import com.plantcare.server.enums.SeverityLevel;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.util.Map;

@Entity
@Table(name = "diseases")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Disease {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "disease_code")
    @NotBlank(message = "Disease code cannot be blank")
    private String diseaseCode;

    @Column(name = "common_name")
    private String commonName;

    @Column(name = "scientific_name")
    private String scientificName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String symptoms;

    @Column(name = "pathogen_type")
    private String pathogenType;

    @Column(name = "treatment_protocol", columnDefinition = "TEXT")
    private String treatmentProtocol;

    @Column(name = "sample_image_url")
    private String sampleImageUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "severity_level")
    private SeverityLevel severityLevel;

    // false: dòng do pipeline chẩn đoán AI tự tạo (khỏe mạnh, theo từng cây...), không liệt kê ở trang Cẩm nang.
    // Mặc định true ở cả DB lẫn entity để dòng có sẵn và dòng tạo qua POST /disease vẫn hiển thị.
    @Builder.Default
    @Column(name = "show_in_guide", nullable = false, columnDefinition = "boolean not null default true")
    private Boolean showInGuide = true;

    // Nội dung chi tiết cho trang Cẩm nang (dấu hiệu, nguyên nhân, phòng ngừa, cây bị ảnh hưởng...); null với dòng do AI tự tạo.
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "detail", columnDefinition = "jsonb")
    private Map<String, Object> detail;

    @CreationTimestamp
    @Column(name = "created_at")
    private LocalDate createdAt;

}
