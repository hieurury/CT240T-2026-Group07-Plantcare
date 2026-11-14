package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {

    private Integer id;

    private String email;

    private String fullName;

    private String role;

    private String token;

    private String refreshToken;

    private Long expiresIn;
}
