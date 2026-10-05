package com.plantcare.server.dto.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PredictionItem {
    private String diseaseCode;
    private String commonName;
    private Float confidenceScore;
}
