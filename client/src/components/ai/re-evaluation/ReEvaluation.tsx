import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  TrendingDown,
  Droplets,
  Sprout,
  Sparkles,
  Layers,
  HeartPulse,
  Award,
  ChevronLeft,
} from 'lucide-react';
import { mockReEvaluationData } from '../../../data/mockReEvaluation';

export interface ReEvaluationProps {
  initialData?: typeof mockReEvaluationData;
  onStatusUpdate?: () => void;
  onNavigateToDiagnose?: () => void;
  className?: string;
}

export default function ReEvaluation({
  initialData = mockReEvaluationData,
  onStatusUpdate,
  onNavigateToDiagnose,
  className = '',
}: ReEvaluationProps) {
  const [data] = useState(initialData);
  const [statusUpdated, setStatusUpdated] = useState(false);

  const handleUpdateStatus = () => {
    setStatusUpdated(true);
    if (onStatusUpdate) {
      onStatusUpdate();
    }
    setTimeout(() => setStatusUpdated(false), 4000);
  };

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Toast Alert */}
      {statusUpdated && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border border-emerald-500/40 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <div className="text-sm font-semibold">Cập nhật trạng thái cây thành công!</div>
            <div className="text-xs text-slate-300">
              Cây đã được chuyển sang trạng thái{' '}
              <span className="text-emerald-400 font-bold uppercase">Khỏe mạnh (HEALTHY)</span>.
            </div>
          </div>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-50 rounded-full blur-3xl -z-10 opacity-70" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>UC-USER-15 &bull; AI Health Assessment &bull; Đánh giá phục hồi sau điều trị</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              2.1.7.3 Thẩm định lại bằng AI &bull; Đánh giá tiến độ phục hồi
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Đối chiếu song song ảnh chẩn đoán ban đầu và ảnh chụp mới sau thời gian điều trị.
              Hệ thống AI phân tích mức độ suy giảm vết bệnh, kết hợp nhật ký chăm sóc 14 ngày để
              kết luận tình trạng phục hồi của cây.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onNavigateToDiagnose ? (
              <button
                onClick={onNavigateToDiagnose}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
                <span>Quay lại 2.1.6 Chẩn đoán AI</span>
              </button>
            ) : (
              <Link
                to="/diagnose"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
                <span>Quay lại 2.1.6 Chẩn đoán AI</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* PLANT INFORMATION CARD */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800">
            <Sprout className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-600">Đối tượng thẩm định:</div>
            <div className="text-lg font-bold text-slate-900">{data.plantName}</div>
            <div className="text-xs text-slate-600">{data.plantTypeName}</div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-xs font-semibold text-slate-600">Trạng thái hiện tại:</div>
            <span className="inline-block mt-0.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
              Nhiễm bệnh (DISEASED)
            </span>
          </div>

          <div className="text-right pl-6 border-l border-slate-100">
            <div className="text-xs font-semibold text-slate-600">Thời gian điều trị:</div>
            <div className="text-sm font-bold text-slate-800">11 ngày qua</div>
          </div>
        </div>
      </div>

      {/* BEFORE VS AFTER PHOTO COMPARISON */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600" />
              <span>Đối chiếu hình thái lá cây (Before vs After)</span>
            </h2>
            <p className="text-xs text-slate-600">
              So sánh tổn thương ban đầu lúc phát hiện bệnh và tình trạng thực tế hôm nay
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            Vết bệnh giảm {data.lesionAreaReductionPct}%
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* BEFORE: INITIAL DIAGNOSIS */}
          <div className="space-y-3 bg-rose-50/40 rounded-2xl p-5 border border-rose-200/60">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>Lần 1: Chẩn đoán ban đầu (30/09/2026)</span>
              </div>
              <span className="text-xs font-mono font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded">
                #CD-10492
              </span>
            </div>

            <div className="aspect-4/3 rounded-xl overflow-hidden border border-rose-200 relative bg-black/5">
              <img
                src={data.initialDiagnosis.imageUrl}
                alt="Trước điều trị"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 left-2 right-2 bg-black/70 backdrop-blur-md text-white p-2.5 rounded-lg text-xs space-y-0.5">
                <div className="font-bold flex items-center justify-between">
                  <span>Phát hiện: Mốc sương (Late Blight)</span>
                  <span className="text-amber-400">58% tin cậy</span>
                </div>
                <div className="text-[11px] text-slate-300">
                  {data.previousSeverity}
                </div>
              </div>
            </div>

            <div className="text-xs text-rose-900/90 leading-relaxed bg-white/70 p-3 rounded-xl border border-rose-100">
              Triệu chứng: Phiến lá mép ngoài bị cháy xám, úng nước, bào tử nấm mốc trắng phát tán
              mặt dưới.
            </div>
          </div>

          {/* AFTER: RE-EVALUATION TODAY */}
          <div className="space-y-3 bg-emerald-50/40 rounded-2xl p-5 border border-emerald-200/60">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Lần 2: Thẩm định lại hôm nay (11/10/2026)</span>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                Sau 11 ngày điều trị
              </span>
            </div>

            <div className="aspect-4/3 rounded-xl overflow-hidden border border-emerald-200 relative bg-black/5">
              <img
                src="https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&w=800&q=80"
                alt="Sau điều trị"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 left-2 right-2 bg-emerald-950/80 backdrop-blur-md text-white p-2.5 rounded-lg text-xs space-y-0.5">
                <div className="font-bold flex items-center justify-between">
                  <span>Kết quả: Vết nấm đã khô sừng hóa</span>
                  <span className="text-emerald-300 font-extrabold">94.6% khỏe mạnh</span>
                </div>
                <div className="text-[11px] text-emerald-100">
                  {data.currentSeverity}
                </div>
              </div>
            </div>

            <div className="text-xs text-emerald-900/90 leading-relaxed bg-white/70 p-3 rounded-xl border border-emerald-100">
              Đánh giá AI: Không phát hiện bào tử nấm mới. Đọt non mới sinh trưởng xanh mướt,
              chồi non không có dấu hiệu nhiễm chéo.
            </div>
          </div>
        </div>
      </div>

      {/* CROSS-ANALYSIS: METRICS & CARE LOG COMPLIANCE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Metric 1: Health Recovery Score */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase">Chỉ số phục hồi</span>
            <HeartPulse className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-emerald-600 tracking-tight">
              {data.overallHealthScore}
            </span>
            <span className="text-sm font-bold text-slate-600">/ 100</span>
          </div>
          <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl inline-block">
            Hồi phục xuất sắc (Excellent Recovery)
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Mô hình đánh giá nơ-ron xác nhận cây đã vượt qua ngưỡng nguy hiểm.
          </p>
        </div>

        {/* Metric 2: Care Log Compliance */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase">Độ tuân thủ phác đồ</span>
            <Droplets className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-900 tracking-tight">
              {data.careLogCorrelation.complianceScore}%
            </span>
            <span className="text-sm font-semibold text-emerald-600">Rất tốt</span>
          </div>
          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Tưới nước đúng cữ:</span>
              <span className="font-semibold text-slate-900">
                {data.careLogCorrelation.wateringDaysCount}/{data.careLogCorrelation.targetWateringDays} lần
              </span>
            </div>
            <div className="flex justify-between">
              <span>Phun sinh học (Baking soda/Neem):</span>
              <span className="font-semibold text-slate-900">
                {data.careLogCorrelation.organicSpraysCount} lần
              </span>
            </div>
          </div>
        </div>

        {/* Metric 3: Lesion Reduction */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase">Độ co rút vết bệnh</span>
            <TrendingDown className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-emerald-600 tracking-tight">
              -{data.lesionAreaReductionPct}%
            </span>
            <span className="text-sm font-semibold text-slate-600">diện tích</span>
          </div>
          <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl inline-block">
            Mầm nấm đã bị tiêu diệt
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Các tế bào thực vật xung quanh đã tạo hàng rào sáp ngăn nấm xâm nhiễm.
          </p>
        </div>
      </div>

      {/* FINAL CONCLUSION & RECOMMENDATION */}
      <div className="bg-emerald-900 text-white rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-700/80 flex items-center justify-center">
            <Award className="w-6 h-6 text-emerald-300" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              Kết luận thẩm định AI &bull; Đề xuất cập nhật trạng thái cây
            </h3>
            <div className="text-xs text-emerald-300">
              Tổng hợp bởi Hệ chuyên gia Tri thức AI PlantCare
            </div>
          </div>
        </div>

        <div className="bg-white/10 rounded-2xl p-5 backdrop-blur-xs space-y-3 border border-white/10 text-sm leading-relaxed">
          <p className="text-emerald-100">{data.aiConclusion}</p>
          <div className="pt-2 border-t border-white/10 text-xs text-emerald-200 font-medium">
            <strong className="text-white">Khuyến nghị chăm sóc tiếp theo:</strong>{' '}
            {data.recommendedAction}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            onClick={handleUpdateStatus}
            className="px-6 py-3.5 rounded-2xl font-bold text-xs bg-emerald-400 hover:bg-emerald-300 text-emerald-950 transition-colors shadow-lg shadow-emerald-950/20 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 stroke-[2.4]" />
            <span>Xác nhận chuyển trạng thái sang Khỏe mạnh (HEALTHY)</span>
          </button>

          {onNavigateToDiagnose ? (
            <button
              onClick={onNavigateToDiagnose}
              className="px-5 py-3.5 rounded-2xl font-semibold text-xs bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/20"
            >
              Quét kiểm tra cây khác
            </button>
          ) : (
            <Link
              to="/diagnose"
              className="px-5 py-3.5 rounded-2xl font-semibold text-xs bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/20"
            >
              Quét kiểm tra cây khác
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
