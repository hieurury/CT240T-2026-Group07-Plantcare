package com.plantcare.server.service.interfaces;


import com.plantcare.server.entity.User;

public interface JwtService {

    String extractUsername(String token);

    String generateToken(User user);

    boolean isTokenValid(String token, User user);

    long getJwtExpiration();
}
