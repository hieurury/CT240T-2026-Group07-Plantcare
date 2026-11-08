package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GuideFootnoteResponse {
    private String text;

    private String icon;

    /** "default" hoặc "danger" */
    private String tone;
}
