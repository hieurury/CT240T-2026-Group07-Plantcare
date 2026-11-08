import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Leaf,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Thermometer,
} from 'lucide-react';
import {
  gardenApiService,
  type PlantDTO,
  type CareScheduleDTO,
  type AIDiagnosisHistoryItemDTO,
} from '../../../services/gardenService';

export const HealthAssessmentView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [plants, setPlants] = useState<PlantDTO[]>([]);
  const [schedules, setSchedules] = useState<CareScheduleDTO[]>([]);
  const [selectedPlantId, setSelectedPlantId] = useState<number | null>(null);
  const [aiHistory, setAiHistory] = useState<AIDiagnosisHistoryItemDTO[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [userPlants, allSchedules] = await Promise.all([
          gardenApiService.getUserPlants(),
          gardenApiService.getCareSchedules(),
        ]);
        setPlants(userPlants);
        setSchedules(allSchedules);

        if (userPlants.length > 0) {
          setSelectedPlantId(userPlants[0].id);
        }

        // Tải lịch sử chẩn đoán AI nếu có
        try {
          const historyRes = await gardenApiService.getDiagnosisHistory(0, 10);
          if (historyRes && Array.isArray(historyRes.content)) {
            setAiHistory(historyRes.content);
          }
        } catch {
          // Bỏ qua nếu chưa có lịch sử AI
        }
      } catch (err) {
        console.error('Lỗi khi tải dữ liệu cây trồng:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const handlePlantAdded = () => {
      fetchData();
    };

    window.addEventListener('garden:plant-added', handlePlantAdded);
    return () => {
      window.removeEventListener('garden:plant-added', handlePlantAdded);
    };
  }, []);

  const selectedPlant = useMemo(() => {
    if (!selectedPlantId) return plants[0] || null;
    return plants.find((p) => p.id === selectedPlantId) || plants[0] || null;
  }, [plants, selectedPlantId]);

  // Lịch chăm sóc của cây hiện tại
  const plantSchedules = useMemo(() => {
    if (!selectedPlant) return [];
    return schedules.filter((s) => s.plantId === selectedPlant.id);
  }, [schedules, selectedPlant]);

  // Chẩn đoán AI gần nhất của cây này nếu có
  const latestDiagnosis = useMemo(() => {
    if (!selectedPlant) return null;
    return aiHistory.find(
      (h) => h.plantName && h.plantName.toLowerCase() === selectedPlant.plantName.toLowerCase()
    );
  }, [aiHistory, selectedPlant]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] space-y-3">
        <RefreshCw className="size-7 animate-spin text-primary-600" />
        <p className="text-xs text-ink-muted">Đang phân tích dữ liệu sức khỏe cây trồng của bạn...</p>
      </div>
    );
  }

  // Trường hợp người dùng chưa có cây nào trong vườn
  if (plants.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-surface-muted bg-surface p-12 text-center shadow-xs">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-50 text-primary-600">
          <HeartPulse size={28} />
        </div>
        <h3 className="mt-4 text-base font-bold text-ink">Chưa có cây trồng nào trong vườn</h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-ink-muted leading-relaxed">
          Thêm cây vào vườn để PlantCare theo dõi tình trạng sinh trưởng, lập lịch chăm sóc và đánh giá sức khỏe thực tế.
        </p>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('garden:open-add-plant'))}
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-primary-500 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary-600 active:scale-98 transition"
        >
          <Plus size={15} />
          <span>Thêm cây mới ngay</span>
        </button>
      </div>
    );
  }

  // Xác định điểm và nhãn sức khỏe từ dữ liệu thực
  const isDiseased = selectedPlant?.healthStatus === 'DISEASED';
  const isNeedCare = selectedPlant?.healthStatus === 'NEED_CARE';
  const healthScore = isDiseased ? 45 : isNeedCare ? 70 : 92;
  const statusLabel = isDiseased
    ? 'Cần xử lý bệnh'
    : isNeedCare
    ? 'Cần chăm sóc'
    : 'Khỏe mạnh';

  return (
    <div className="space-y-6">
      {/* 1. Header with Title & Plant Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            Đánh giá sức khỏe cây trồng
          </h2>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold border ${
              isDiseased
                ? 'bg-danger-bg text-danger border-danger/20'
                : isNeedCare
                ? 'bg-[#fef3c7] text-[#b45309] border-[#fde68a]'
                : 'bg-primary-50 text-primary-700 border-primary-200'
            }`}
          >
            {statusLabel}
          </span>
        </div>

        {/* Plant Switcher */}
        <div className="flex items-center gap-2">
          <label htmlFor="plant-select" className="text-xs font-medium text-ink-muted shrink-0">
            Chọn cây:
          </label>
          <select
            id="plant-select"
            value={selectedPlant?.id || ''}
            onChange={(e) => setSelectedPlantId(Number(e.target.value))}
            className="h-9 rounded-lg border border-surface-muted bg-surface px-3 text-xs font-semibold text-ink shadow-xs focus:outline-none focus:ring-2 focus:ring-primary-200 transition"
          >
            {plants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.plantName} {p.location ? `(${p.location})` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Overview Hero Card: Real Plant Profile + Score + AI Summary */}
      <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-surface-muted/60">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Col 1: Real Plant info */}
          <div className="md:col-span-5 flex items-start gap-4">
            <div className="relative shrink-0">
              <img
                src={
                  selectedPlant?.imageUrl ||
                  'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=400&q=80'
                }
                alt={selectedPlant?.plantName}
                className="size-20 sm:size-24 rounded-xl object-cover shadow-2xs border border-surface-muted"
              />
              <span className="absolute -top-1.5 -left-1.5 bg-[#0e3a2f] text-white text-[9px] font-mono font-bold px-1.5 py-0.2 rounded">
                #{selectedPlant?.id}
              </span>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-bold text-ink truncate">
                  {selectedPlant?.plantName}
                </h3>
                <CheckCircle2
                  size={15}
                  className={isDiseased ? 'text-danger shrink-0' : 'text-primary-600 shrink-0'}
                />
              </div>
              <p className="text-xs italic text-ink-faint truncate">
                {selectedPlant?.notes ? selectedPlant.notes.split('.')[0] : 'Cây trong vườn'}
              </p>

              <div className="space-y-0.5 pt-1 text-[11px] text-ink-muted">
                {selectedPlant?.location && (
                  <p className="flex items-center gap-1.5">
                    <Sun size={12} className="text-[#eab308] shrink-0" />
                    <span>Vị trí: {selectedPlant.location}</span>
                  </p>
                )}
                {selectedPlant?.plantingDate && (
                  <p className="flex items-center gap-1.5">
                    <Leaf size={12} className="text-primary-600 shrink-0" />
                    <span>Ngày trồng: {selectedPlant.plantingDate}</span>
                  </p>
                )}
                <p className="flex items-center gap-1.5">
                  <Calendar size={12} className="text-primary-600 shrink-0" />
                  <span>
                    {plantSchedules.length > 0
                      ? `${plantSchedules.length} lịch chăm sóc chu kỳ đang thiết lập`
                      : 'Chưa có lịch chăm sóc chu kỳ'}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Col 2: Circular Score Meter */}
          <div className="md:col-span-3 flex flex-col items-center justify-center text-center border-y md:border-y-0 md:border-x border-surface-muted py-4 md:py-0 md:px-4">
            <div
              className={`relative flex size-24 items-center justify-center rounded-full border-4 ${
                isDiseased
                  ? 'border-danger/70 bg-danger-bg/40'
                  : isNeedCare
                  ? 'border-amber-500 bg-amber-50/50'
                  : 'border-primary-500 bg-primary-50/40'
              }`}
            >
              <div className="text-center">
                <span className="text-3xl font-extrabold text-ink leading-none">
                  {healthScore}
                </span>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-faint mt-0.5">
                  TRÊN 100
                </p>
              </div>
            </div>

            <p className="mt-2.5 font-bold text-xs text-ink">{statusLabel}</p>
            <p className="text-[11px] text-ink-muted mt-0.5">
              {isDiseased
                ? 'Phát hiện vấn đề sức khỏe'
                : isNeedCare
                ? 'Theo dõi độ ẩm và ánh sáng'
                : 'Trạng thái phát triển tốt'}
            </p>
          </div>

          {/* Col 3: AI Diagnosis Summary */}
          <div className="md:col-span-4 rounded-xl bg-surface-muted/30 border border-surface-muted p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-primary-800">
              <Bot size={15} className="text-primary-600" />
              <span>Đánh giá từ AI PlantCare</span>
            </div>

            {latestDiagnosis ? (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-ink">
                  {latestDiagnosis.commonName}
                </p>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Độ tin cậy nhận diện AI: {Math.round((latestDiagnosis.confidenceScore || 0) * 100)}%
                </p>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-ink-muted">
                {isDiseased
                  ? 'Cây đang được ghi nhận có dấu hiệu bệnh. Hãy sử dụng tính năng Chẩn đoán AI để quét lá và lấy phác đồ điều trị chi tiết.'
                  : isNeedCare
                  ? 'Cây cần được chăm sóc bổ sung dinh dưỡng hoặc cân đối lại lượng nước tưới theo chu kỳ sinh trưởng.'
                  : 'Cây đang phát triển ổn định theo lịch chăm sóc khoa học. Tiếp tục duy trì việc tưới nước và phơi sáng hợp lý.'}
              </p>
            )}

            <div className="pt-2 border-t border-surface-muted/60 flex items-center justify-between text-[11px]">
              <span className="text-ink-faint">
                {latestDiagnosis ? `Lần quét: ${latestDiagnosis.createdAt?.split('T')[0] || 'Gần đây'}` : 'Chưa có lượt quét ảnh'}
              </span>
              <a
                href="#/my_garden?tab=ai"
                onClick={(e) => {
                  e.preventDefault();
                  const aiTabBtn = document.querySelector('button[data-tab="ai"]') as HTMLElement;
                  if (aiTabBtn) aiTabBtn.click();
                }}
                className="font-bold text-primary-700 hover:text-primary-800 inline-flex items-center gap-0.5"
              >
                <span>Chẩn đoán AI</span>
                <ArrowRight size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Growth & Environment Metrics (Real & Quiet placeholders where sensors are missing) */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-ink flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-primary-600" />
          <span>Các chỉ số sinh trưởng & môi trường</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* Card 1: Tình trạng cây */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Tình trạng lá & sức khỏe</span>
              <Leaf size={14} className={isDiseased ? 'text-danger' : 'text-primary-600'} />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-ink">{healthScore}%</span>
              <span
                className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                  isDiseased
                    ? 'bg-danger-bg text-danger'
                    : isNeedCare
                    ? 'bg-[#fef3c7] text-[#b45309]'
                    : 'bg-primary-100 text-primary-800'
                }`}
              >
                {statusLabel}
              </span>
            </div>
            <p className="text-[11px] text-ink-muted leading-snug">
              {isDiseased
                ? 'Có dấu hiệu đốm bệnh hoặc héo lá cần được điều trị.'
                : isNeedCare
                ? 'Lá cần được theo dõi chu kỳ tưới và thông thoáng rễ.'
                : 'Tán lá tươi tốt, phát triển bình thường.'}
            </p>
          </div>

          {/* Card 2: Lịch chăm sóc định kỳ */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Lịch chăm sóc</span>
              <Calendar size={14} className="text-[#0284c7]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-ink">
                {plantSchedules.length > 0 ? `${plantSchedules.length} lịch` : '0'}
              </span>
              <span className="rounded bg-surface-muted px-1.5 py-0.2 text-[10px] font-bold text-ink-muted">
                {plantSchedules.length > 0 ? 'Đang kích hoạt' : 'Chưa tạo lịch'}
              </span>
            </div>
            <p className="text-[11px] text-ink-muted leading-snug">
              {plantSchedules.length > 0
                ? plantSchedules.map((s) => s.dosageNotes || `${s.intervalDay} ngày/lần`).join('; ')
                : 'Chưa thiết lập chu kỳ tưới hay bón phân cho cây này.'}
            </p>
          </div>

          {/* Card 3: Độ ẩm đất (Cảm biến IoT) */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Độ ẩm giá thể (IoT)</span>
              <Droplets size={14} className="text-[#0284c7]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-ink-faint">--</span>
              <span className="rounded bg-surface-muted px-1.5 py-0.2 text-[10px] font-medium text-ink-faint">
                Chưa kết nối
              </span>
            </div>
            <p className="text-[11px] text-ink-faint leading-snug">
              Cần thiết bị cảm biến độ ẩm đất IoT để hiển thị dữ liệu đo đạc trực tiếp.
            </p>
          </div>

          {/* Card 4: Nhiệt độ vùng rễ (IoT) */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Nhiệt độ môi trường (IoT)</span>
              <Thermometer size={14} className="text-[#059669]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-ink-faint">--</span>
              <span className="rounded bg-surface-muted px-1.5 py-0.2 text-[10px] font-medium text-ink-faint">
                Chưa kết nối
              </span>
            </div>
            <p className="text-[11px] text-ink-faint leading-snug">
              Dữ liệu nhiệt độ xung quanh chậu sẽ được đo tự động khi gắn module cảm biến.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Bottom Two-Column: Chart & Intervention Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Water & Moisture 14-day Chart (Truthful Clean State) */}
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

            {/* Clean empty state for telemetry */}
            <div className="rounded-xl border border-dashed border-surface-muted bg-surface-muted/20 p-8 text-center space-y-3">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-faint">
                <Activity size={22} />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-ink">Chưa có dữ liệu cảm biến 14 ngày qua</p>
                <p className="text-[11px] text-ink-faint max-w-sm mx-auto leading-relaxed">
                  Hệ thống chưa ghi nhận chỉ số từ cảm biến độ ẩm hoặc lịch sử tưới tự động cho cây{' '}
                  <strong className="text-ink">{selectedPlant?.plantName}</strong>. Biểu đồ sẽ tự động hiển thị khi có dữ liệu đo lường.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Actionable Interventions based on real healthStatus */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-surface-muted/60 space-y-4">
            <div>
              <h4 className="text-sm sm:text-base font-bold text-ink flex items-center gap-2">
                <Sparkles size={16} className="text-primary-600" />
                <span>Khuyến nghị chăm sóc từ PlantCare</span>
              </h4>
              <p className="text-xs text-ink-muted mt-0.5">
                Đề xuất can thiệp cho cây {selectedPlant?.plantName}
              </p>
            </div>

            {isDiseased ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#fff7ed] border border-[#fed7aa] p-4 space-y-1.5">
                  <h5 className="text-xs font-bold text-[#c2410c] flex items-center gap-1.5">
                    <AlertTriangle size={14} />
                    <span>Cảnh báo bệnh hại: Cần cách ly và xử lý sớm</span>
                  </h5>
                  <p className="text-xs leading-relaxed text-[#9a3412]">
                    Cây được đánh dấu là có biểu hiện bệnh. Hãy cách ly khỏi các chậu cây khác để tránh lây nhiễm chéo qua bào tử nấm hoặc côn trùng gây hại.
                  </p>
                </div>

                <div className="rounded-xl border border-surface-muted p-3.5 space-y-1.5 bg-[#fbfdfc]">
                  <span className="font-bold text-xs text-ink flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary-500 text-white text-[11px] font-bold">
                      1
                    </span>
                    <span>Chụp ảnh chẩn đoán bệnh bằng AI</span>
                  </span>
                  <p className="text-xs leading-relaxed text-ink-muted pl-7">
                    Sử dụng tab Chẩn đoán AI để tải ảnh cận cảnh vết bệnh trên lá nhằm xác định chính xác tác nhân gây bệnh và phác đồ thuốc phù hợp.
                  </p>
                </div>

                <div className="rounded-xl border border-surface-muted p-3.5 space-y-1.5 bg-[#fbfdfc]">
                  <span className="font-bold text-xs text-ink flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary-500 text-white text-[11px] font-bold">
                      2
                    </span>
                    <span>Tỉa bỏ các phiến lá có đốm nấm đậm màu</span>
                  </span>
                  <p className="text-xs leading-relaxed text-ink-muted pl-7">
                    Dùng kéo đã khử trùng cắt các lá bệnh nặng, tiêu hủy rác xa khu vực trồng cây và rửa tay sạch sẽ.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-primary-200 bg-primary-50/30 p-3.5 space-y-1.5">
                  <span className="font-bold text-xs text-primary-800 flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-primary-600" />
                    <span>Duy trì chu kỳ tưới khoa học</span>
                  </span>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    Kiểm tra độ ẩm bề mặt đất trước khi tưới. Chỉ tưới khi lớp đất mặt sâu khoảng 2 đốt ngón tay đã khô ráo để tránh ứ đọng đáy chậu.
                  </p>
                </div>

                <div className="rounded-xl border border-surface-muted p-3.5 space-y-1.5 bg-[#fbfdfc]">
                  <span className="font-bold text-xs text-ink flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary-500 text-white text-[11px] font-bold">
                      1
                    </span>
                    <span>Vệ sinh bụi bẩn bám trên bề mặt lá</span>
                  </span>
                  <p className="text-xs leading-relaxed text-ink-muted pl-7">
                    Dùng khăn ẩm lau nhẹ hai mặt lá mỗi 2 tuần để hỗ trợ cây quang hợp tối đa và ngăn ngừa nhện đỏ ẩn nấp.
                  </p>
                </div>

                <div className="rounded-xl border border-surface-muted p-3.5 space-y-1.5 bg-[#fbfdfc]">
                  <span className="font-bold text-xs text-ink flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary-500 text-white text-[11px] font-bold">
                      2
                    </span>
                    <span>Ghi chép nhật ký định kỳ</span>
                  </span>
                  <p className="text-xs leading-relaxed text-ink-muted pl-7">
                    Đánh dấu các lần tưới hoặc bón phân trong tab Nhật ký để hệ thống theo dõi diễn biến sức khỏe xuyên suốt.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthAssessmentView;
