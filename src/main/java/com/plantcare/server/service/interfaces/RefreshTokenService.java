package com.plantcare.server.service.interfaces;

import com.plantcare.server.entity.RefreshToken;
import com.plantcare.server.entity.User;

public interface RefreshTokenService {
    RefreshToken createRefreshToken(User user);
    RefreshToken verifyExpiration(RefreshToken token);
    RefreshToken findByToken(String token);
    void revokeToken(User user);
}

