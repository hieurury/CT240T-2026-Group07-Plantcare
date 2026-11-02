import { Link } from "react-router-dom";
import {
  Users,
  ScanEye,
  Sprout,
  Target,
  TrendingUp,
  Cpu,
  ArrowRight,
  FileCheck2,
  Download,
} from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1">
            BẢNG ĐIỀU KHIỂN &bull; CẬP NHẬT 13:20 30/09/2026
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Tổng quan hệ thống PlantCare
          </h1>
          <p className="text-sm text-slate-600">
            Theo dõi dữ liệu, người dùng và hiệu suất chẩn đoán AI của
            PlantCare.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white rounded-xl border border-slate-200 p-1 text-xs font-semibold text-slate-600">
            <span className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer">
              7 ngày
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-bold">
              30 ngày
            </span>
            <span className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer">
              Quý này
            </span>
          </div>
          <button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs">
            <Download className="w-3.5 h-3.5" />
            <span>Xuất báo cáo</span>
          </button>
        </div>
      </div>

      {/* 4 TOP KPIS MATCHING FIGMA */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Tổng người dùng
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">1.248</div>
          <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>&uarr; 8,2% so với tháng 8</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Lượt chẩn đoán (30 ngày)
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <ScanEye className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">5.732</div>
          <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>&uarr; 14,6% &bull; ~191 lượt/ngày</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Loại cây trong danh mục
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">86</div>
          <div className="text-xs font-medium text-slate-500">
            72 loại đã hỗ trợ AI
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Độ chính xác mô hình
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-600">94,6%</div>
          <div className="text-xs font-medium text-slate-500">
            &darr; 0,3% so với v2.2
          </div>
        </div>
      </div>

      {/* QUICK HIGHLIGHT CARDS LINKING TO TUONG VY'S TASKS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Task 3.4 Card */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Cpu className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  3.4 Huấn luyện mô hình AI
                </h3>
                <div className="text-xs text-slate-500">
                  Phiên đang chạy: PlantNet-VN v2.4 (EfficientNet-B3)
                </div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Đang chạy
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Tiến độ: Epoch 34 / 50</span>
              <span className="text-purple-600">68%</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-purple-600 h-full rounded-full"
                style={{ width: "68%" }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <span className="text-slate-500 block">Val accuracy</span>
              <span className="font-extrabold text-emerald-600 text-sm">
                95,1%
              </span>
            </div>
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <span className="text-slate-500 block">Val loss</span>
              <span className="font-extrabold text-slate-900 text-sm">
                0,182
              </span>
            </div>
          </div>

          <Link
            to="/admin/ai-training"
            className="w-full py-3 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-purple-200"
          >
            <span>
              Giám sát chi tiết phiên huấn luyện &amp; Quản lý tập dữ liệu
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Task 3.5 Card */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileCheck2 className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  3.5 Kết quả chẩn đoán cần xem xét
                </h3>
                <div className="text-xs text-slate-500">
                  Các ca chẩn đoán có độ tin cậy dưới 70% hoặc bị báo sai
                </div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
              38 ca chờ
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="font-semibold text-slate-800">
                #CD-10492 &bull; Mốc sương (Cà chua)
              </span>
              <span className="text-rose-600 font-bold">58% tin cậy</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="font-semibold text-slate-800">
                #CD-10488 &bull; Thán thư (Xoài)
              </span>
              <span className="text-rose-600 font-bold">64% tin cậy</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="font-semibold text-slate-800">
                #CD-10471 &bull; Khô vằn (Lúa)
              </span>
              <span className="text-rose-600 font-bold">67% tin cậy</span>
            </div>
          </div>

          <Link
            to="/admin/ai-diagnoses"
            className="w-full py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-amber-200"
          >
            <span>Mở hàng đợi xem xét &amp; Gán nhãn hiệu chỉnh</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
