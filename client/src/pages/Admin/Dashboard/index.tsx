import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  ScanEye,
  Sprout,
  TrendingUp,
  Cpu,
  ArrowRight,
  FileCheck2,
  Download,
  Database,
  Layers,
  Activity,
  ShieldCheck,
  RefreshCw,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  adminDashboardService,
  type DashboardStats,
} from "../../../services/adminDashboardService";
import { exportDashboardReportToExcel } from "./exportDashboardReport";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await adminDashboardService.getStats();
      setStats(data);
      setLastUpdated(
        new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      );
    } catch (error) {
      console.error("Lỗi tải thống kê Dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleExport = () => {
    if (!stats) return;
    setIsExporting(true);
    try {
      exportDashboardReportToExcel(stats);
    } catch (err) {
      console.error("Lỗi xuất báo cáo:", err);
    } finally {
      setIsExporting(false);
    }
  };

  // Mock an toàn nếu chưa có dữ liệu kết nối
  const displayStats = stats || {
    totalPlants: 86,
    totalPlantTypes: 14,
    totalUsers: 1248,
    activeUsers: 1190,
    totalDiagnoses: 5732,
    totalTrainingFiles: 1250,
    pendingFeedbackCount: 38,
    totalDiseases: 32,
    aiAccuracyRate: 94.6,
    userSatisfactionRate: 92.5,
    plantTypeDistribution: [
      { typeId: 1, typeName: "Cây ăn trái & Nông nghiệp", plantCount: 38 },
      { typeId: 2, typeName: "Cây cảnh trong nhà & Kiểng lá", plantCount: 26 },
      { typeId: 3, typeName: "Rau màu & Thảo mộc", plantCount: 14 },
      { typeId: 4, typeName: "Cây hoa & Cây bụi", plantCount: 8 },
    ],
    diagnosisTrends7Days: [
      { date: "22/11", fullDate: "2026-11-22", count: 182 },
      { date: "23/11", fullDate: "2026-11-23", count: 204 },
      { date: "24/11", fullDate: "2026-11-24", count: 195 },
      { date: "25/11", fullDate: "2026-11-25", count: 228 },
      { date: "26/11", fullDate: "2026-11-26", count: 210 },
      { date: "27/11", fullDate: "2026-11-27", count: 245 },
      { date: "28/11", fullDate: "2026-11-28", count: 260 },
    ],
    topDiseases: [
      { diseaseName: "Mốc sương (Late Blight)", count: 480 },
      { diseaseName: "Thán thư (Anthracnose)", count: 412 },
      { diseaseName: "Đốm lá vi khuẩn", count: 350 },
      { diseaseName: "Rệp sáp hại lá", count: 290 },
      { diseaseName: "Phấn trắng (Powdery Mildew)", count: 265 },
    ],
    recentActivities: [
      {
        id: 10492,
        plantName: "Cà chua",
        diseaseName: "Mốc sương",
        confidence: "95%",
        createdAt: new Date().toISOString(),
        userEmail: "nguyenan@gmail.com",
      },
      {
        id: 10488,
        plantName: "Xoài Cát Hòa Lộc",
        diseaseName: "Thán thư",
        confidence: "92%",
        createdAt: new Date().toISOString(),
        userEmail: "minhtran@ctu.edu.vn",
      },
    ],
  };

  const maxTrendCount = Math.max(
    ...displayStats.diagnosisTrends7Days.map((d) => d.count),
    1
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              BẢNG ĐIỀU KHIỂN &bull; CẬP NHẬT: {lastUpdated || "Mới nhất"}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Tổng quan hệ thống PlantCare
          </h1>
          <p className="text-sm text-slate-600">
            Theo dõi số liệu thời gian thực về cây trồng, dữ liệu AI, lượt chẩn
            đoán và tài khoản người dùng.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchStats}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition shadow-2xs cursor-pointer flex items-center justify-center disabled:opacity-50"
            title="Làm mới số liệu"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin text-emerald-600" : ""}`}
            />
          </button>

          <button
            onClick={handleExport}
            disabled={isExporting}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-md shadow-emerald-700/20 transition cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? "Đang xuất..." : "Xuất báo cáo Excel"}</span>
          </button>
        </div>
      </div>

      {/* 5 CHỈ SỐ CỐT LÕI (KPIS CARDS TRỰC QUAN THEO YÊU CẦU) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* KPI 1: Số lượng cây */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-emerald-200 transition space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Số lượng cây
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">
            {displayStats.totalPlants.toLocaleString()}
          </div>
          <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>Cây trong hệ thống</span>
          </div>
        </div>

        {/* KPI 2: Loại cây */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-emerald-200 transition space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Loại cây
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">
            {displayStats.totalPlantTypes.toLocaleString()}
          </div>
          <div className="text-xs font-medium text-slate-500">
            {displayStats.totalDiseases} loại bệnh tương ứng
          </div>
        </div>

        {/* KPI 3: Tài khoản người dùng */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-emerald-200 transition space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Tài khoản
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">
            {displayStats.totalUsers.toLocaleString()}
          </div>
          <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            <span>{displayStats.activeUsers} tài khoản hoạt động</span>
          </div>
        </div>

        {/* KPI 4: Số tập tin huấn luyện */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-emerald-200 transition space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Tập tin huấn luyện
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-purple-700 tracking-tight">
            {displayStats.totalTrainingFiles.toLocaleString()}
          </div>
          <div className="text-xs font-medium text-slate-500">
            Dữ liệu ảnh &amp; Nhãn AI
          </div>
        </div>

        {/* KPI 5: Số lượt chẩn đoán */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-emerald-200 transition space-y-2 col-span-2 md:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Lượt chẩn đoán
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <ScanEye className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">
            {displayStats.totalDiagnoses.toLocaleString()}
          </div>
          <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>Độ chính xác: {displayStats.aiAccuracyRate}%</span>
          </div>
        </div>
      </div>

      {/* BIỂU ĐỒ & PHÂN TÍCH TRỰC QUAN */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biểu đồ xu hướng chẩn đoán 7 ngày */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Lượt chẩn đoán 7 ngày gần nhất
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Biểu đồ tần suất người dùng gửi ảnh nhận diện bệnh cây trồng
              </p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-bold">
              <Activity className="w-3.5 h-3.5" />
              <span>Hoạt động ổn định</span>
            </div>
          </div>

          {/* Bar Chart Trực quan bằng Tailwind CSS */}
          <div className="h-56 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-slate-100">
            {displayStats.diagnosisTrends7Days.map((item, idx) => {
              const heightPercent = Math.max(
                Math.round((item.count / maxTrendCount) * 100),
                12
              );
              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                >
                  <div className="text-[11px] font-bold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.count}
                  </div>
                  <div className="w-full max-w-[42px] bg-slate-100 rounded-t-xl overflow-hidden flex items-end h-full">
                    <div
                      className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-xl transition-all duration-500 group-hover:from-emerald-700 group-hover:to-emerald-500"
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {item.date}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span>
              Tổng lượt chẩn đoán tuần này:{" "}
              <strong className="text-slate-800">
                {displayStats.diagnosisTrends7Days
                  .reduce((acc, cur) => acc + cur.count, 0)
                  .toLocaleString()}
              </strong>
            </span>
            <span className="flex items-center gap-1 text-emerald-700 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              Mức độ hài lòng của nông dân: {displayStats.userSatisfactionRate}%
            </span>
          </div>
        </div>

        {/* Top các loại bệnh cây được phát hiện */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Top bệnh cây phổ biến
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Phát hiện nhiều nhất qua hệ thống chẩn đoán
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {displayStats.topDiseases.map((d, index) => {
              const topCount = displayStats.topDiseases[0]?.count || 1;
              const pct = Math.round((d.count / topCount) * 100);
              return (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-800 truncate pr-2">
                      {d.diseaseName}
                    </span>
                    <span className="text-slate-500 font-bold shrink-0">
                      {d.count} ca
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        index === 0
                          ? "bg-rose-500"
                          : index === 1
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 flex items-center justify-between mt-4">
            <span>Tổng số loại bệnh quản lý:</span>
            <span className="font-bold text-slate-900">
              {displayStats.totalDiseases} loại
            </span>
          </div>
        </div>
      </div>

      {/* PHÂN BỐ LOẠI CÂY & HOẠT ĐỘNG GẦN ĐÂY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Phân bố loại cây */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Phân bố danh mục loại cây
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tỷ lệ số lượng cây theo từng nhóm danh mục cây trồng
              </p>
            </div>
            <Link
              to="/admin/plant-categories"
              className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
            >
              <span>Xem danh mục</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {displayStats.plantTypeDistribution.map((pt) => {
              const pct =
                displayStats.totalPlants > 0
                  ? (
                      (pt.plantCount / displayStats.totalPlants) *
                      100
                    ).toFixed(1)
                  : "0";
              return (
                <div
                  key={pt.typeId}
                  className="py-3 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="font-semibold text-slate-800">
                      {pt.typeName}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-slate-500 font-medium">
                      {pt.plantCount} cây
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-bold text-[11px]">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lịch sử hoạt động chẩn đoán gần đây */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Lượt chẩn đoán gần nhất
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Các lượt quét bệnh thực tế từ ứng dụng của người dùng
              </p>
            </div>
            <Link
              to="/admin/ai-diagnoses"
              className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {displayStats.recentActivities.map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 transition border border-slate-100 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-600 font-black text-xs shrink-0">
                    #{act.id}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {act.plantName} &bull;{" "}
                      <span className="text-emerald-700 font-medium">
                        {act.diseaseName}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{act.userEmail}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                    {act.confidence} tin cậy
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LIÊN KẾT NHANH ĐẾN CÁC TÍNH NĂNG ADMIN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Module Huấn luyện mô hình AI */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Cpu className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Huấn luyện mô hình AI &amp; Tập dữ liệu
                </h3>
                <div className="text-xs text-slate-500">
                  {displayStats.totalTrainingFiles} tệp tin dữ liệu ảnh đã sẵn
                  sàng
                </div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Sẵn sàng
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Hệ thống nhận diện bệnh dựa trên kiến trúc EfficientNet / MobileNet
            với {displayStats.totalDiseases} loại bệnh được gán nhãn tự động và
            thẩm định chuyên gia.
          </p>

          <Link
            to="/admin/ai-training"
            className="w-full py-3 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-purple-200"
          >
            <span>Quản lý tập dữ liệu &amp; Huấn luyện lại</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Module Thẩm định phản hồi chẩn đoán */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileCheck2 className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Thẩm định &amp; Đóng góp nhãn dữ liệu
                </h3>
                <div className="text-xs text-slate-500">
                  Xem xét các ca chẩn đoán chưa chuẩn xác từ người dùng
                </div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
              {displayStats.pendingFeedbackCount} ca chờ
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Các chuyên gia và quản trị viên xem xét phản hồi thực tế từ bà con
            nông dân để hiệu chỉnh và xuất tập dữ liệu huấn luyện (Dataset
            Export).
          </p>

          <Link
            to="/admin/ai-diagnoses"
            className="w-full py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-amber-200"
          >
            <span>Mở hàng đợi xem xét &amp; Gán nhãn</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
