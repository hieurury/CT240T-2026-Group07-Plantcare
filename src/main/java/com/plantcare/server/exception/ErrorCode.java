package com.plantcare.server.exception;

public enum ErrorCode {
    // ======== USER ========
    USER_NOT_FOUND(404, "User not found"),
    EMAIL_ALREADY_EXISTS(409, "Email already exists"),
    EMAIL_NOT_FOUND(404, "Email not found"),
    INVALID_CREDENTIALS(400, "Invalid credentials"),
    INVALID_EMAIL(400, "Invalid email"),
    FORBIDDEN(403, "Access denied"),

    // ======== PLANT TYPE ========
    PLANT_TYPE_NOT_FOUND(404, "Plant type not found"),
    PLANT_TYPE_ALREADY_EXISTS(409, "Plant type already exists"),

    // ======== PLANT ========
    PLANT_NOT_FOUND(404, "Plant not found"),

    // ======== DISEASE ========
    DISEASE_NOT_FOUND(404, "Disease not found"),

    // ======== USER PLANT ========
    USER_PLANT_NOT_FOUND(404, "User-plant relationship not found"),
    USER_PLANT_ALREADY_EXISTS(409, "User is already assigned to this plant"),

    // ======== CARE SCHEDULE ========
    CARE_SCHEDULE_NOT_FOUND(404, "Care schedule not found"),
    CARE_SCHEDULE_ALREADY_EXISTS(409, "Care schedule already exists"),

    // ======== CARE LOG ========
    CARE_LOG_NOT_FOUND(404, "Care log not found");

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
