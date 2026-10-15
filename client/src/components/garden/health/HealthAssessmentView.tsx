import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Leaf,
  PenSquare,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Thermometer,
} from 'lucide-react';
import roseImg from '../../../assets/plant-guide/climbing-rose.jpg';

export const HealthAssessmentView: React.FC = () => {
  const [scheduleUpdated, setScheduleUpdated] = useState(false);
  const [reEvaluating, setReEvaluating] = useState(false);

  const handleUpdateSchedule = () => {
    setScheduleUpdated(true);
    setTimeout(() => setScheduleUpdated(false), 3000);
  };

  const handleReEvaluate = () => {
    setReEvaluating(true);
    setTimeout(() => setReEvaluating(false), 2000);
  };

  // 14 days chart data
  const daysData = [
    { day: '1', water: 40, moisture: 55, isWarning: false },
    { day: '2', water: 0, moisture: 50, isWarning: false },
    { day: '3', water: 50, moisture: 60, isWarning: false },
    { day: '4', water: 0, moisture: 52, isWarning: false },
    { day: '5', water: 65, moisture: 68, isWarning: false },
    { day: '6', water: 0, moisture: 58, isWarning: false },
    { day: '7', water: 70, moisture: 70, isWarning: false },
    { day: '8', water: 0, moisture: 62, isWarning: false },
    { day: '9', water: 75, moisture: 74, isWarning: false },
    { day: '10', water: 90, moisture: 85, isWarning: true },
    { day: '11', water: 80, moisture: 88, isWarning: true },
    { day: '12', water: 95, moisture: 92, isWarning: true },
    { day: '13', water: 85, moisture: 90, isWarning: true },
    { day: 'Nay', water: 50, moisture: 84, isWarning: false },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Header with Title & Action button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            Đánh giá sức khỏe cây trồng
          </h2>
          <span className="rounded-full bg-[#fef3c7] border border-[#fde68a] px-2.5 py-0.5 text-xs font-bold text-[#b45309]">
            Cần theo dõi
          </span>
        </div>

        <button
          type="button"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-surface-muted bg-surface px-3.5 text-xs font-semibold text-ink shadow-xs transition hover:bg-surface-muted active:scale-98 shrink-0"
        >
          <PenSquare size={14} className="text-ink-muted" />
          <span>Thêm ghi chú nhật ký</span>
        </button>
      </div>

      {/* 2. Overview Hero Card: Rose Profile + Circle Score + Overall AI Assessment */}
      <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-surface-muted/60">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Col 1: Plant info */}
          <div className="md:col-span-5 flex items-start gap-4">
            <div className="relative shrink-0">
              <img
                src={roseImg}
                alt="Hoa hồng leo ban công"
                className="size-20 sm:size-24 rounded-xl object-cover shadow-2xs"
              />
              <span className="absolute -top-1.5 -left-1.5 bg-[#0e3a2f] text-white text-[9px] font-mono font-bold px-1.5 py-0.2 rounded">
                #ROSE-04
              </span>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-bold text-ink truncate">
                  Hoa hồng leo ban công
                </h3>
                <CheckCircle2 size={15} className="text-primary-600 shrink-0" />
              </div>
              <p className="text-xs italic text-ink-faint">
                Rosa sp. (Heritage Climber)
              </p>

              <div className="space-y-0.5 pt-1 text-[11px] text-ink-muted">
                <p className="flex items-center gap-1.5">
                  <Sun size={12} className="text-[#eab308] shrink-0" />
                  <span>Ban công hướng Đông (Nắng 4.5h/ngày)</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Leaf size={12} className="text-primary-600 shrink-0" />
                  <span>Tuổi cây: 6 tháng tuổi (Đang đâm chồi ngọn)</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Sparkles size={12} className="text-ink-faint shrink-0" />
                  <span className="truncate">Giá thể: Đất thịt trộn xơ dừa, perlite & trùn quế</span>
                </p>
              </div>
            </div>
          </div>

          {/* Col 2: Circular Score Meter */}
          <div className="md:col-span-3 flex flex-col items-center justify-center text-center border-y md:border-y-0 md:border-x border-surface-muted py-4 md:py-0 md:px-4">
            <div className="relative flex size-24 items-center justify-center rounded-full border-4 border-primary-500 bg-primary-50/40">
              <div className="text-center">
                <span className="text-3xl font-extrabold text-ink leading-none">
                  72
                </span>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-faint mt-0.5">
                  TRÊN 100
                </p>
              </div>
            </div>

            <p className="mt-2.5 font-bold text-xs text-primary-800">
              Mức trung bình khá
            </p>
            <p className="text-[11px] text-danger font-medium mt-0.5">
              Giảm 4 điểm so với tuần trước
            </p>
          </div>

          {/* Col 3: Overall AI Evaluation */}
          <div className="md:col-span-4 rounded-xl bg-surface-muted/30 border border-surface-muted p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-primary-800">
              <Bot size={15} className="text-primary-600" />
              <span>Đánh giá tổng thể AI</span>
            </div>

            <p className="text-xs leading-relaxed text-ink-muted">
              &ldquo;Cây đang trong giai đoạn sinh trưởng ngọn tốt, tuy nhiên hệ vi sinh vùng rễ có dấu hiệu ngột ngạt và lác đác đốm vàng do ẩm độ kéo dài. Cần điều chỉnh lượng nước tưới ngay tuần này.&rdquo;
            </p>

            <div className="pt-2 border-t border-surface-muted/60 flex items-center justify-between text-[11px]">
              <span className="text-ink-faint">Vừa quét: 2 giờ trước</span>
              <button
                type="button"
                className="font-bold text-primary-700 hover:text-primary-800 inline-flex items-center gap-0.5"
              >
                <span>Xem giải pháp</span>
                <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 5 Growth & Environment Metric Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-ink flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-primary-600" />
          <span>Các chỉ số sinh trưởng & môi trường</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Card 1: Tình trạng lá */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Tình trạng lá</span>
              <Leaf size={14} className="text-primary-600" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-ink">70%</span>
              <span className="rounded bg-[#fef3c7] px-1.5 py-0.2 text-[10px] font-bold text-[#b45309]">
                Theo dõi
              </span>
            </div>
            <p className="text-[11px] text-ink-muted leading-snug">
              Có dấu hiệu đốm vàng ở tán lá tầng dưới, bề mặt lá non vẫn bóng mịn.
            </p>
          </div>

          {/* Card 2: Tần suất tưới */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Tần suất tưới</span>
              <Droplets size={14} className="text-[#0284c7]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-[#b45309]">60%</span>
              <span className="rounded bg-[#ffedd5] px-1.5 py-0.2 text-[10px] font-bold text-[#c2410c]">
                Cảnh báo
              </span>
            </div>
            <p className="text-[11px] text-ink-muted leading-snug">
              Đang tưới quá dày (1.5 ngày/lần), độ ẩm đáy chậu chưa kịp rút hết.
            </p>
          </div>

          {/* Card 3: Dinh dưỡng & Bón */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Dinh dưỡng & Bón</span>
              <FlaskConical size={14} className="text-[#059669]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-primary-700">85%</span>
              <span className="rounded bg-primary-100 px-1.5 py-0.2 text-[10px] font-bold text-primary-800">
                Tốt
              </span>
            </div>
            <p className="text-[11px] text-ink-muted leading-snug">
              Bón phân trùn quế đều đặn 2 tuần/lần, đủ lượng đạm hữu cơ và vi lượng.
            </p>
          </div>

          {/* Card 4: Lịch sử bệnh */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Lịch sử bệnh</span>
              <Activity size={14} className="text-[#0284c7]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-ink">75%</span>
              <span className="rounded bg-[#e0f2fe] px-1.5 py-0.2 text-[10px] font-bold text-[#0369a1]">
                Ổn định
              </span>
            </div>
            <p className="text-[11px] text-ink-muted leading-snug">
              Đã từng bị phấn trắng nhẹ tháng trước, đã kiểm soát hoàn toàn bằng neem oil.
            </p>
          </div>

          {/* Card 5: Tuân thủ lịch */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Tuân thủ lịch</span>
              <CheckCircle2 size={14} className="text-primary-600" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-primary-800">90%</span>
              <span className="rounded bg-primary-100 px-1.5 py-0.2 text-[10px] font-bold text-primary-800">
                Xuất sắc
              </span>
            </div>
            <p className="text-[11px] text-ink-muted leading-snug">
              8/9 tác vụ đã hoàn thành đúng hạn (tưới nước, tỉa chồi điếc, xới đất).
            </p>
          </div>
        </div>
      </div>

      {/* 4. Bottom Two-Column: Chart & Intervention Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Water & Moisture 14-day Chart */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-surface-muted/60 space-y-4">
            <div>
              <h4 className="text-sm sm:text-base font-bold text-ink">
                Biểu đồ đối chiếu nước tưới & hấp thụ đất (14 ngày qua)
              </h4>
              <p className="text-xs text-ink-muted mt-0.5">
                Trực quan hóa diễn biến độ ẩm đất và nguy cơ úng rễ cục bộ
              </p>
            </div>

            {/* Legend & Alert Pill */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-y border-surface-muted py-2.5">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-ink-muted">
                  <span className="size-2 rounded-full bg-primary-500" />
                  <span>Lượng nước tưới (ml)</span>
                </span>
                <span className="flex items-center gap-1.5 text-ink-muted">
                  <span className="size-2 rounded-full bg-[#0284c7]" />
                  <span>Độ ẩm đất trung bình (%)</span>
                </span>
              </div>

              <span className="inline-flex items-center gap-1 rounded bg-[#fff7ed] px-2 py-0.5 text-[10px] font-bold text-[#c2410c] border border-[#ffedd5]">
                <AlertTriangle size={11} />
                <span>Độ ẩm &gt;80% kéo dài 4 ngày</span>
              </span>
            </div>

            {/* Visual Bar Chart (Days 1 to 14) */}
            <div className="relative pt-6 pb-2">
              {/* 80% Threshold reference line */}
              <div className="absolute top-10 left-0 right-0 border-t border-dashed border-[#ea580c]/50 flex justify-end">
                <span className="bg-[#fff7ed] text-[#ea580c] text-[9px] font-bold px-1.5 py-0.2 rounded border border-[#fed7aa] -translate-y-2.5">
                  Ngưỡng báo động 80% ẩm
                </span>
              </div>

              {/* Bar columns */}
              <div className="grid grid-cols-14 gap-1 sm:gap-2 items-end h-44 pt-4">
                {daysData.map((d, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 h-full justify-end">
                    {/* Bars pair */}
                    <div className="w-full flex items-end justify-center gap-0.5 h-32">
                      {/* Water bar */}
                      <div
                        className="w-1.5 sm:w-2 bg-primary-500 rounded-t"
                        style={{ height: `${(d.water / 100) * 100}%` }}
                        title={`Nước tưới: ${d.water}ml`}
                      />
                      {/* Moisture bar */}
                      <div
                        className={`w-1.5 sm:w-2 rounded-t ${
                          d.isWarning ? 'bg-[#ea580c]' : 'bg-[#0284c7]'
                        }`}
                        style={{ height: `${d.moisture}%` }}
                        title={`Độ ẩm: ${d.moisture}%`}
                      />
                    </div>
                    {/* Day label */}
                    <span
                      className={`text-[9px] sm:text-[10px] ${
                        d.isWarning ? 'font-bold text-[#ea580c]' : 'text-ink-faint'
                      }`}
                    >
                      {d.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sub-note */}
            <div className="rounded-lg bg-[#fffdf7] border border-[#fef08a]/60 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
              <p className="text-ink-muted text-[11px] leading-relaxed">
                <strong className="text-ink">Giai đoạn ngày 10 – 13</strong> mưa rào kết hợp tưới dồn dập khiến đất bão hòa nước...
              </p>
              <button type="button" className="font-bold text-primary-700 hover:underline shrink-0 text-xs inline-flex items-center gap-0.5">
                <span>Xem lịch sử chi tiết</span>
                <ArrowRight size={12} />
              </button>
            </div>

            {/* 2 Bottom quick stats */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-lg bg-surface-muted/50 p-3 flex items-center gap-2.5">
                <Droplets size={18} className="text-[#0284c7] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-ink-faint">Độ thoát nước</p>
                  <p className="text-xs font-bold text-ink truncate">Chậm (Đáy chậu bí)</p>
                </div>
              </div>

              <div className="rounded-lg bg-surface-muted/50 p-3 flex items-center gap-2.5">
                <Thermometer size={18} className="text-[#059669] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-ink-faint">Nhiệt độ vùng rễ</p>
                  <p className="text-xs font-bold text-ink truncate">26.8°C (Tối ưu)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Analysis & Actionable Interventions */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-surface-muted/60 space-y-4">
            <div>
              <h4 className="text-sm sm:text-base font-bold text-ink flex items-center gap-2">
                <Sparkles size={16} className="text-primary-600" />
                <span>Phân tích & Đề xuất từ PlantCare</span>
              </h4>
              <p className="text-xs text-ink-muted mt-0.5">
                Kế hoạch can thiệp sinh học trong 72 giờ tới
              </p>
            </div>

            {/* Warning Box */}
            <div className="rounded-xl bg-[#fff7ed] border border-[#fed7aa] p-4 space-y-1.5">
              <h5 className="text-xs font-bold text-[#c2410c] flex items-center gap-1.5">
                <AlertTriangle size={14} />
                <span>Cảnh báo rễ: Nguy cơ thiếu oxy vùng rễ non</span>
              </h5>
              <p className="text-xs leading-relaxed text-[#9a3412]">
                Nguy cơ úng rễ cục bộ do giá thể giữ ẩm cao trong mùa mưa ẩm. Rễ non có nguy cơ thiếu oxy, dẫn tới hiện tượng vàng lá lan rộng từ các tầng phía dưới lên trên.
              </p>
            </div>

            {/* 3 Actionable Recommendations */}
            <div className="space-y-3 pt-1">
              <h5 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                3 ĐỀ XUẤT CAN THIỆP CẦN THỰC HIỆN NGAY
              </h5>

              {/* Step 1 */}
              <div className="rounded-xl border border-surface-muted p-3.5 space-y-1.5 bg-[#fbfdfc]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-ink flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary-500 text-white text-[11px] font-bold">
                      1
                    </span>
                    <span>Giãn cữ tưới sang 3–4 ngày/lần</span>
                  </span>
                  <span className="rounded bg-[#ffedd5] px-2 py-0.5 text-[10px] font-bold text-[#c2410c]">
                    Ưu tiên cao
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted pl-7">
                  Chỉ bổ sung nước khi lớp đất bề mặt sâu 2 đốt ngón tay đã khô hoàn toàn. Hãy để chậu nghỉ ngơi để rễ hô hấp.
                </p>
              </div>

              {/* Step 2 */}
              <div className="rounded-xl border border-surface-muted p-3.5 space-y-1.5 bg-[#fbfdfc]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-ink flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary-500 text-white text-[11px] font-bold">
                      2
                    </span>
                    <span>Xới nhẹ mặt chậu thoát khí</span>
                  </span>
                  <span className="rounded bg-primary-100 px-2 py-0.5 text-[10px] font-bold text-primary-800">
                    Hôm nay
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted pl-7">
                  Dùng cào mini làm tơi 2cm mặt trên, tránh tác động sâu vào gốc làm đứt rễ mao dẫn. Giúp bốc hơi ẩm ứ đọng.
                </p>
              </div>

              {/* Step 3 */}
              <div className="rounded-xl border border-surface-muted p-3.5 space-y-1.5 bg-[#fbfdfc]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-ink flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary-500 text-white text-[11px] font-bold">
                      3
                    </span>
                    <span>Theo dõi tán lá trong 3 ngày tới</span>
                  </span>
                  <span className="rounded bg-[#fef3c7] px-2 py-0.5 text-[10px] font-bold text-[#b45309]">
                    Theo dõi
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted pl-7">
                  Nếu đốm nâu chuyển sang đen kèm rụng lá, bấm chụp lại ảnh để phát hiện nấm Phytophthora hoặc tuyến trùng kịp thời.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleUpdateSchedule}
                className="flex-1 flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-600 active:scale-98"
              >
                {scheduleUpdated ? <Check size={15} /> : <Calendar size={15} />}
                <span>{scheduleUpdated ? 'Đã cập nhật lịch' : 'Cập nhật lịch chăm sóc mới'}</span>
              </button>

              <button
                type="button"
                onClick={handleReEvaluate}
                className="flex-1 flex h-10 items-center justify-center gap-2 rounded-lg border border-surface-muted bg-surface px-4 text-xs font-semibold text-ink transition hover:bg-surface-muted active:scale-98"
              >
                <RefreshCw size={14} className={reEvaluating ? 'animate-spin' : ''} />
                <span>{reEvaluating ? 'Đang thẩm định...' : 'Thẩm định lại AI'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthAssessmentView;
