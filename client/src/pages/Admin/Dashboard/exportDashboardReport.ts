import * as XLSX from "xlsx";
import type { DashboardStats } from "../../../services/adminDashboardService";

export function exportDashboardReportToExcel(
  stats: DashboardStats,
  fileName = "Bao-cao-tong-quan-PlantCare"
) {
  const wb = XLSX.utils.book_new();
  const nowStr = new Date().toLocaleString("vi-VN");

  // Sheet 1: Chỉ số tổng quan (KPIs)
  const kpiData = [
    { "Chỉ số hệ thống": "Báo cáo tổng quan dự án PlantCare", "Giá trị": "", "Đơn vị": "" },
    { "Chỉ số hệ thống": "Thời gian xuất báo cáo", "Giá trị": nowStr, "Đơn vị": "" },
    { "Chỉ số hệ thống": "-------------------------", "Giá trị": "--------", "Đơn vị": "--------" },
    { "Chỉ số hệ thống": "Tổng số lượng cây trong hệ thống", "Giá trị": stats.totalPlants, "Đơn vị": "Cây" },
    { "Chỉ số hệ thống": "Tổng số danh mục loại cây", "Giá trị": stats.totalPlantTypes, "Đơn vị": "Loại cây" },
    { "Chỉ số hệ thống": "Tổng số tài khoản người dùng", "Giá trị": stats.totalUsers, "Đơn vị": "Tài khoản" },
    { "Chỉ số hệ thống": "Tài khoản đang hoạt động (Active)", "Giá trị": stats.activeUsers, "Đơn vị": "Tài khoản" },
    { "Chỉ số hệ thống": "Tổng số tập tin / dữ liệu ảnh huấn luyện AI", "Giá trị": stats.totalTrainingFiles, "Đơn vị": "Tập tin/Ảnh" },
    { "Chỉ số hệ thống": "Tổng số lượt chẩn đoán bệnh cây", "Giá trị": stats.totalDiagnoses, "Đơn vị": "Lượt chẩn đoán" },
    { "Chỉ số hệ thống": "Tổng số danh mục bệnh cây được nhận diện", "Giá trị": stats.totalDiseases, "Đơn vị": "Loại bệnh" },
    { "Chỉ số hệ thống": "Số ca phản hồi chờ thẩm định nhãn", "Giá trị": stats.pendingFeedbackCount, "Đơn vị": "Ca chờ" },
    { "Chỉ số hệ thống": "Độ chính xác mô hình AI (Trung bình)", "Giá trị": `${stats.aiAccuracyRate}%`, "Đơn vị": "%" },
    { "Chỉ số hệ thống": "Tỷ lệ người dùng đánh giá hài lòng", "Giá trị": `${stats.userSatisfactionRate}%`, "Đơn vị": "%" },
  ];

  const wsKpi = XLSX.utils.json_to_sheet(kpiData);
  wsKpi["!cols"] = [{ wch: 45 }, { wch: 25 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsKpi, "Chỉ số Tổng quan");

  // Sheet 2: Phân bố loại cây & Số lượng cây
  const plantTypeRows = stats.plantTypeDistribution.map((pt, idx) => ({
    STT: idx + 1,
    "Mã loại cây": pt.typeId,
    "Tên loại cây": pt.typeName,
    "Số lượng cây": pt.plantCount,
    "Tỷ lệ (%)": stats.totalPlants > 0 ? `${((pt.plantCount / stats.totalPlants) * 100).toFixed(1)}%` : "0%",
  }));
  const wsPlantTypes = XLSX.utils.json_to_sheet(plantTypeRows);
  wsPlantTypes["!cols"] = [{ wch: 6 }, { wch: 15 }, { wch: 30 }, { wch: 16 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsPlantTypes, "Thống kê Loại cây");

  // Sheet 3: Xu hướng chẩn đoán 7 ngày gần nhất
  const trendRows = stats.diagnosisTrends7Days.map((tr, idx) => ({
    STT: idx + 1,
    "Ngày": tr.date,
    "Thời gian đầy đủ": tr.fullDate,
    "Số lượt chẩn đoán": tr.count,
  }));
  const wsTrends = XLSX.utils.json_to_sheet(trendRows);
  wsTrends["!cols"] = [{ wch: 6 }, { wch: 15 }, { wch: 25 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsTrends, "Lượt chẩn đoán 7 ngày");

  // Sheet 4: Top các loại bệnh cây được phát hiện nhiều nhất
  const diseaseRows = stats.topDiseases.map((d, idx) => ({
    STT: idx + 1,
    "Tên bệnh cây": d.diseaseName,
    "Số ca phát hiện": d.count,
  }));
  const wsDiseases = XLSX.utils.json_to_sheet(diseaseRows);
  wsDiseases["!cols"] = [{ wch: 6 }, { wch: 35 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsDiseases, "Top Bệnh cây");

  // Sheet 5: Hoạt động chẩn đoán gần đây
  const activityRows = stats.recentActivities.map((act, idx) => ({
    STT: idx + 1,
    "Mã ca": act.id,
    "Cây trồng": act.plantName,
    "Bệnh chẩn đoán": act.diseaseName,
    "Độ tin cậy": act.confidence,
    "Người thực hiện": act.userEmail,
    "Thời gian": new Date(act.createdAt).toLocaleString("vi-VN"),
  }));
  const wsActivities = XLSX.utils.json_to_sheet(activityRows);
  wsActivities["!cols"] = [{ wch: 6 }, { wch: 12 }, { wch: 25 }, { wch: 25 }, { wch: 14 }, { wch: 30 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsActivities, "Hoạt động gần đây");

  // Tải file về máy người dùng
  const dateSuffix = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${fileName}_${dateSuffix}.xlsx`);
}
