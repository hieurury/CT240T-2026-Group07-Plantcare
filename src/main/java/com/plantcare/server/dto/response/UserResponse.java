package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse {
    private java.time.LocalDate createdAt;
    private String fullName;

    private String email;

    private String phone;

    private String avatar_url;

    private String role;

    private String userStatus;
}
