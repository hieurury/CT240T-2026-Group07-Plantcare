import React, { useState } from 'react';
import {
  CheckCircle2,
  TrendingDown,
  Droplets,
  Sprout,
  HeartPulse,
  Award,
  ChevronLeft,
  X,
  Radio,
  Sun,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { mockReEvaluationData } from '../../../data/mockReEvaluation';
import { gardenApiService, type PlantDTO } from '../../../services/gardenService';

export interface ReEvaluationProps {
  initialData?: typeof mockReEvaluationData;
  plants?: PlantDTO[];
  selectedPlantId?: number | string;
  onSelectPlantId?: (id: number | string) => void;
  onStatusUpdate?: () => void;
  onNavigateToDiagnose?: () => void;
  className?: string;
}

export const ReEvaluation: React.FC<ReEvaluationProps> = ({
  initialData = mockReEvaluationData,
  plants = [],
  selectedPlantId,
  onSelectPlantId,
  onStatusUpdate,
  onNavigateToDiagnose,
  className = '',
}) => {
  const [data] = useState(initialData);
  const [statusUpdated, setStatusUpdated] = useState(false);

  const activePlant = plants.find((p) => String(p.id) === String(selectedPlantId)) || null;

  const handleUpdateStatus = async () => {
    if (selectedPlantId && Number(selectedPlantId) > 0) {
      try {
        await gardenApiService.updateUserPlantHealth(Number(selectedPlantId), 'HEALTHY');
      } catch (err) {
        console.warn('Lỗi khi cập nhật trạng thái cây:', err);
      }
    }
    setStatusUpdated(true);
    if (onStatusUpdate) {
      onStatusUpdate();
    }
    setTimeout(() => setStatusUpdated(false), 4500);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Toast Alert */}
      {statusUpdated && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0e3a2f] text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border border-emerald-400/40 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <div className="text-xs sm:text-sm font-bold">Cập nhật trạng thái cây thành công!</div>
            <div className="text-[11px] text-emerald-200">
              Cây đã được chuyển sang trạng thái{' '}
              <span className="font-bold uppercase text-white">Khỏe mạnh (HEALTHY)</span>.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusUpdated(false)}
            className="ml-2 text-white/70 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 1. Header with Title & Engine status badge */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Thẩm định tiến độ phục hồi bằng AI
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Đối chiếu hình thái lá cây trước và sau điều trị kết hợp dữ liệu chăm sóc thực tế để
            đánh giá mức độ hồi phục.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Engine status badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-[#f0f9ff] border border-[#bae6fd] px-3.5 py-1 text-xs font-semibold text-[#0284c7] shadow-2xs shrink-0">
            <Radio size={13} className="text-[#0284c7] animate-pulse" />
            <span>AI Health Engine sẵn sàng</span>
          </div>

          {onNavigateToDiagnose && (
            <button
              type="button"
              onClick={onNavigateToDiagnose}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              <ChevronLeft size={13} className="text-slate-500" />
              <span>Quay lại chẩn đoán</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Main Two-Column Layout (Cohesive with AiDiagnosisView) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Before vs After Image Comparison (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-200/80 space-y-4">
            {/* Box Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Layers size={16} className="text-[#00b074]" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  Đối chiếu hình thái lá cây
                </h3>
              </div>
              <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-2.5 py-0.5 text-[11px] font-bold">
                Vết bệnh giảm {data.lesionAreaReductionPct}%
              </span>
            </div>

            {/* Side-by-side Before vs After Cards */}
            <div className="space-y-3">
              {/* BEFORE: Initial Diagnosis */}
              <div className="rounded-xl border border-rose-200/70 bg-rose-50/30 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-rose-700 text-[11px]">
                    <span className="size-2 rounded-full bg-rose-500" />
                    <span>Trước điều trị (30/09)</span>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-rose-800 bg-rose-100 px-1.5 py-0.5 rounded">
                    #CD-10492
                  </span>
                </div>

                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-slate-900 border border-rose-200">
                  <img
                    src={data.initialDiagnosis.imageUrl}
                    alt="Trước điều trị"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-2 text-white text-[11px] flex items-center justify-between">
                    <span className="font-semibold text-rose-200">
                      Phát hiện: Mốc sương (Late Blight)
                    </span>
                    <span className="text-amber-300 font-bold">58% tin cậy</span>
                  </div>
                </div>
                <p className="text-[11px] text-rose-900/80 leading-snug">
                  Triệu chứng: Phiến lá mép ngoài bị cháy xám, úng nước, bào tử nấm mốc trắng phát
                  tán mặt dưới.
                </p>
              </div>

              {/* AFTER: Re-Evaluation Today */}
              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/30 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-emerald-700 text-[11px]">
                    <span className="size-2 rounded-full bg-emerald-500" />
                    <span>Sau điều trị (Hôm nay)</span>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                    Sau 11 ngày
                  </span>
                </div>

                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-slate-900 border border-emerald-200">
                  <img
                    src={data.newImageUrl}
                    alt="Sau điều trị"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-2 text-white text-[11px] flex items-center justify-between">
                    <span className="font-semibold text-emerald-200">
                      Kết quả: Vết nấm đã khô sừng hóa
                    </span>
                    <span className="text-emerald-300 font-bold">94.6% khỏe mạnh</span>
                  </div>
                </div>
                <p className="text-[11px] text-emerald-900/80 leading-snug">
                  Đánh giá AI: Không phát hiện bào tử nấm mới. Đọt non mới sinh trưởng xanh mướt,
                  không có dấu hiệu nhiễm chéo.
                </p>
              </div>
            </div>

            {/* Plant Selection & Information Summary */}
            <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 space-y-3 text-xs">
              {plants && plants.length > 0 && onSelectPlantId && (
                <div className="space-y-1">
                  <label htmlFor="select-plant-reeval" className="text-[11px] font-bold text-slate-700">
                    Chọn cây trong vườn để thẩm định lại:
                  </label>
                  <select
                    id="select-plant-reeval"
                    value={selectedPlantId || ''}
                    onChange={(e) => onSelectPlantId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00b074]/30"
                  >
                    {plants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.plantName} {p.location ? `(${p.location})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-200/60">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-9 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
                    <Sprout size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">
                      {activePlant ? activePlant.plantName : data.plantName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {activePlant
                        ? (activePlant.location ? `Vị trí: ${activePlant.location}` : 'Cây trong vườn')
                        : data.plantTypeName}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    statusUpdated || activePlant?.healthStatus === 'HEALTHY'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : activePlant?.healthStatus === 'NEED_CARE'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-rose-50 border border-rose-200 text-rose-700'
                  }`}>
                    {statusUpdated
                      ? 'Khỏe mạnh (HEALTHY)'
                      : activePlant?.healthStatus === 'HEALTHY'
                      ? 'Khỏe mạnh (HEALTHY)'
                      : activePlant?.healthStatus === 'NEED_CARE'
                      ? 'Cần chú ý (NEED_CARE)'
                      : 'Nhiễm bệnh (DISEASED)'}
                  </span>
                  <div className="text-[10px] text-slate-400 mt-0.5">Tiến độ phục hồi</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Recovery Verification Report (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-xs border border-slate-200/80 space-y-5">
            {/* Report Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-emerald-600 mb-0.5">
                  <Sun size={15} className="stroke-[2.5]" />
                  <span className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                    MÃ THẨM ĐỊNH #TD-8839-VN
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  BÁO CÁO THẨM ĐỊNH PHỤC HỒI
                </h3>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 shrink-0">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span>Đang hồi phục tốt</span>
              </span>
            </div>

            {/* Health Score Bar (Styled like Confidence Bar in AiDiagnosisView) */}
            <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <HeartPulse size={16} className="text-[#00b074]" />
                  <span>Chỉ số phục hồi sức khỏe</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 text-[11px]">Hồi phục xuất sắc</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {data.overallHealthScore}/100
                  </span>
                </div>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#00b074] h-full rounded-full transition-all duration-500"
                  style={{ width: `${data.overallHealthScore}%` }}
                />
              </div>
            </div>

            {/* 3 Metric Cards Grid (Same 3-col format as AiDiagnosisView) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <TrendingDown size={13} className="text-emerald-600" />
                  <span>Thu hẹp vết bệnh</span>
                </div>
                <div className="text-xs font-bold text-emerald-600">
                  -{data.lesionAreaReductionPct}% diện tích
                </div>
                <div className="text-[10px] text-slate-500">Mầm nấm đã bị khống chế</div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Droplets size={13} className="text-teal-600" />
                  <span>Tuân thủ phác đồ</span>
                </div>
                <div className="text-xs font-bold text-slate-900">
                  {data.careLogCorrelation.complianceScore}% (Rất tốt)
                </div>
                <div className="text-[10px] text-slate-500">
                  Tưới {data.careLogCorrelation.wateringDaysCount}/
                  {data.careLogCorrelation.targetWateringDays} lần &bull; Phun{' '}
                  {data.careLogCorrelation.organicSpraysCount} lần
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck size={13} className="text-[#00b074]" />
                  <span>Tình trạng mô lá</span>
                </div>
                <div className="text-xs font-bold text-emerald-600">Đã sừng hóa</div>
                <div className="text-[10px] text-slate-500">Tạo màng sáp bảo vệ</div>
              </div>
            </div>

            {/* AI Conclusion Box */}
            <div className="rounded-xl border border-emerald-200/80 bg-[#f4faf8] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                <Award size={15} />
                <span>Kết luận từ Hệ chuyên gia AI</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-700">{data.aiConclusion}</p>
              <div className="pt-2 border-t border-emerald-200/60 text-xs text-slate-600">
                <strong className="text-slate-800">Khuyến nghị chăm sóc tiếp theo:</strong>{' '}
                {data.recommendedAction}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                Xác nhận để cập nhật trạng thái cây về hồ sơ vườn.
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {onNavigateToDiagnose && (
                  <button
                    type="button"
                    onClick={onNavigateToDiagnose}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition cursor-pointer"
                  >
                    <span>Quay lại chẩn đoán</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleUpdateStatus}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e3a2f] hover:bg-[#134e3f] active:scale-98 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition cursor-pointer"
                >
                  <CheckCircle2 size={15} />
                  <span>Xác nhận cây đã Khỏe mạnh (HEALTHY)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReEvaluation;
