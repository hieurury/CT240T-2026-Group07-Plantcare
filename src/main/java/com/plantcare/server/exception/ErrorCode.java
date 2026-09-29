package com.plantcare.server.exception;

public enum ErrorCode {
    // ======== USER ========
    USER_NOT_FOUND(404, "User not found"),
    USER_ALREADY_EXISTS(409, "User already exists"),
    EMAIL_ALREADY_EXISTS(409, "Email already exists"),
    EMAIL_NOT_FOUND(404, "Email not found"),
    INVALID_CREDENTIALS(400, "Invalid credentials"),
    INVALID_EMAIL(400, "Invalid email");

    private final int status;
    private final String message;

    ErrorCode(int status, String message) {
        this.status = status;
        this.message = message;
    }

    public int getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }
}
