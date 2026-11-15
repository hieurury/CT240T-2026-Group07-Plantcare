package com.plantcare.server.service.interfaces;

public interface MailService {
    void sendOtpEmail(String toEmail, String otp);
}

