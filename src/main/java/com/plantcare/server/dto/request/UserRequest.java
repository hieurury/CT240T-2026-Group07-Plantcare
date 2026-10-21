package com.plantcare.server.dto.request;

import com.plantcare.server.enums.Role;
import com.plantcare.server.enums.UserStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserRequest {

    private String fullName;

    private String email;

    private String phone;

    private String password;

    @Schema(type = "string", format = "binary", description = "Ảnh đại diện")
    private MultipartFile avatar_url;

    private Role role;

    private UserStatus userStatus;
}
