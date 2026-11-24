package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiConsultAdvice {
    private String summary;
    private List<String> actions;
    private String watering;
    private String light;
    private String fertilizer;
    private String caution;
}
