package com.plantcare.server;

import com.plantcare.server.dto.request.UserRequest;
import com.plantcare.server.entity.User;
import com.plantcare.server.enums.Role;
import com.plantcare.server.enums.UserStatus;
import com.plantcare.server.mapper.UserMapper;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class UserMapperTest {
    private final UserMapper mapper = new UserMapper();

    @Test
    void profileUpdatePreservesIdentityAndPrivileges() {
        User user = User.builder().fullName("Old").email("user@example.com")
                .role(Role.values()[0]).userStatus(UserStatus.values()[0]).avatar_url("existing.png").build();
        var originalRole = user.getRole();
        var originalStatus = user.getUserStatus();
        mapper.update(user, UserRequest.builder().fullName(" New Name ").phone(" 0123456789 ")
                .role(Role.values()[Role.values().length - 1])
                .userStatus(UserStatus.LOCKED).email("other@example.com").build());
        assertEquals("New Name", user.getFullName());
        assertEquals("0123456789", user.getPhone());
        assertEquals("user@example.com", user.getEmail());
        assertEquals("existing.png", user.getAvatar_url());
        assertEquals(originalRole, user.getRole());
        assertEquals(originalStatus, user.getUserStatus());
    }

    @Test
    void avatarUpdateDoesNotEraseProfile() {
        User user = User.builder().fullName("Name").phone("0123456789").build();
        mapper.update(user, UserRequest.builder().build());
        user.setAvatar_url("new.png");
        assertEquals("Name", user.getFullName());
        assertEquals("0123456789", user.getPhone());
        assertEquals("new.png", user.getAvatar_url());
    }

    @Test
    void rejectsBlankName() {
        assertThrows(org.springframework.web.server.ResponseStatusException.class,
                () -> mapper.update(new User(), UserRequest.builder().fullName("  ").build()));
    }
}
