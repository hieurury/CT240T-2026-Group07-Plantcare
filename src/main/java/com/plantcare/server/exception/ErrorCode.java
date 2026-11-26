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
    LEAF_NOT_DETECTED(400, "Không nhận diện được vùng lá cây trong ảnh. Nên chụp cận một phiến lá để kết quả tốt hơn."),
    IMAGE_OUT_OF_DISTRIBUTION(400, "Ảnh nằm ngoài phạm vi mô hình. Nên chụp cận một phiến lá, nền đơn giản."),
    AI_INFERENCE_FAILED(500, "Lỗi xảy ra trong quá trình mô hình AI xử lý hình ảnh"),
    AI_DIAGNOSIS_NOT_FOUND(404, "Không tìm thấy lịch sử chẩn đoán AI"),
    AI_FEEDBACK_ALREADY_EXISTS(409, "Ca chẩn đoán này đã được gửi phản hồi trước đó"),
    AI_FEEDBACK_NOT_FOUND(404, "Không tìm thấy bản ghi phản hồi AI"),
    TOO_MANY_DIAGNOSIS_IMAGES(400, "Chỉ được gửi tối đa 3 góc ảnh cận lá của cùng một cây"),
    MIXED_HOST_CROPS(400, "Bộ ảnh có bằng chứng thuộc nhiều loài cây. Vui lòng chỉ gửi các góc lá của cùng một cây."),
    HOST_CROP_MISMATCH(400, "Ảnh không khớp loài cây đã chọn trong vườn. Vui lòng chọn đúng cây hoặc chụp lại lá của cây đó."),
    UNSUPPORTED_CROP(400, "Loại cây đã chọn chưa được mô hình hỗ trợ; không thể xác nhận bệnh hay trạng thái khỏe mạnh cho cây này."),
    DIAGNOSIS_UNCERTAIN(400, "Mô hình chưa đủ chắc chắn để kết luận bệnh hoặc cây khỏe mạnh; điều này không nhất thiết do ảnh bị mờ. Hãy thử chụp cận một lá có triệu chứng, nền đơn giản. Nếu gửi nhiều ảnh, hãy kiểm tra các ảnh đều thuộc cùng một cây."),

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
