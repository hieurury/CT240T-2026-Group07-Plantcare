package com.plantcare.server.exception;

public enum ErrorCode {
    // ======== USER ========
    USER_NOT_FOUND(404, "User not found"),
    USER_LOCKED(403, "User account is locked"),

    EMAIL_ALREADY_EXISTS(409, "Email already exists"),
    EMAIL_NOT_FOUND(404, "Email not found"),
    INVALID_CREDENTIALS(400, "Invalid credentials"),
    INVALID_EMAIL(400, "Invalid email"),
    INVALID_REQUEST(400, "Invalid request"),
    UNAUTHORIZED(401, "Unauthorized access"),
    FORBIDDEN(403, "Access denied"),

    // ======== PLANT TYPE ========
    PLANT_TYPE_NOT_FOUND(404, "Plant type not found"),
    PLANT_TYPE_ALREADY_EXISTS(409, "Plant type already exists"),

    // ======== PLANT ========
    PLANT_NOT_FOUND(404, "Plant not found"),

    // ======== DISEASE ========
    DISEASE_NOT_FOUND(404, "Disease not found"),

    // ======== GUIDE ========
    GUIDE_NOT_FOUND(404, "Guide not found"),

    // ======== USER PLANT ========
    USER_PLANT_NOT_FOUND(404, "User-plant relationship not found"),
    USER_PLANT_ALREADY_EXISTS(409, "User is already assigned to this plant"),

    // ======== AI & IMAGE VALIDATION ========
    IMAGE_EMPTY(400, "Tệp hình ảnh không được để trống"),
    IMAGE_INVALID_FORMAT(400, "Định dạng hình ảnh không hợp lệ (chỉ hỗ trợ JPG, JPEG, PNG, WEBP)"),
    IMAGE_TOO_LARGE(400, "Dung lượng ảnh vượt quá giới hạn cho phép (tối đa 10MB)"),
    IMAGE_RESOLUTION_TOO_LOW(400, "Độ phân giải ảnh quá thấp (tối thiểu 224x224 pixels)"),
    IMAGE_TOO_BLURRY(400, "Ảnh quá mờ, không đảm bảo độ sắc nét để nhận diện (độ mờ Laplacian không đạt)"),
    IMAGE_TOO_DARK(400, "Ảnh quá tối hoặc thiếu sáng, vui lòng chụp lại dưới ánh sáng rõ hơn"),
    LEAF_NOT_DETECTED(400, "Không nhận diện được vùng lá cây trong ảnh"),
    AI_INFERENCE_FAILED(500, "Lỗi xảy ra trong quá trình mô hình AI xử lý hình ảnh"),
    AI_DIAGNOSIS_NOT_FOUND(404, "Không tìm thấy lịch sử chẩn đoán AI"),
    AI_FEEDBACK_ALREADY_EXISTS(409, "Ca chẩn đoán này đã được gửi phản hồi trước đó"),
    AI_FEEDBACK_NOT_FOUND(404, "Không tìm thấy bản ghi phản hồi AI"),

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
