package com.plantcare.server.entity;

import com.plantcare.server.enums.SeverityLevel;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;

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

    @Column(name = "sample_image_url", length = 1000)
    private String sampleImageUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "severity_level")
    private SeverityLevel severityLevel;

    @CreationTimestamp
    @Column(name = "created_at")
    private LocalDate createdAt;

}
