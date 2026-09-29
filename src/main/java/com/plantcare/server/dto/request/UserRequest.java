package com.plantcare.server.dto.request;

import com.plantcare.server.enums.Role;
import com.plantcare.server.enums.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserRequest {

    private String fullName;

    private String email;

    private String phone;

    private String avatar_url;

    private Role role;

    private UserStatus userStatus;
}
