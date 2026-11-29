package com.plantcare.server.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsResponse {

    // 1. Thống kê số lượng cốt lõi
    private long totalPlants;               // Số lượng cây (cây trong hệ thống hoặc cây người dùng)
    private long totalPlantTypes;           // Số lượng loại cây
    private long totalUsers;                // Số lượng tài khoản người dùng
    private long activeUsers;               // Tài khoản đang hoạt động
    private long totalDiagnoses;            // Tổng số lượt chẩn đoán AI
    private long totalTrainingFiles;        // Số tập tin huấn luyện / ảnh dữ liệu AI
    private long pendingFeedbackCount;      // Số ca phản hồi AI chờ thẩm định
    private long totalDiseases;             // Tổng số loại bệnh cây

    // 2. Tỷ lệ & Độ chính xác AI
    private double aiAccuracyRate;          // Độ chính xác ước tính (%)
    private double userSatisfactionRate;    // Tỷ lệ đánh giá hài lòng (%)

    // 3. Phân bố loại cây theo nhóm / số cây
    private List<Map<String, Object>> plantTypeDistribution;

    // 4. Lịch sử lượt chẩn đoán 7 ngày gần nhất
    private List<Map<String, Object>> diagnosisTrends7Days;

    // 5. Top các bệnh được phát hiện nhiều nhất
    private List<Map<String, Object>> topDiseases;

    // 6. Hoạt động gần đây của hệ thống
    private List<Map<String, Object>> recentActivities;
}
