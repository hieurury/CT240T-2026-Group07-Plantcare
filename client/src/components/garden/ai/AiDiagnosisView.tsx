import React, { useState, useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Bot,
  Camera,
  Check,
  History,
  Image as ImageIcon,
  Info,
  Lightbulb,
  Radio,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  gardenApiService,
  type PlantDTO,
  type DiagnosisResponseDTO,
  type AIDiagnosisHistoryItemDTO,
} from '../../../services/gardenService';

export const AiDiagnosisView: React.FC = () => {
  const [plants, setPlants] = useState<PlantDTO[]>([]);
  const [selectedPlantId, setSelectedPlantId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [consultingGemini, setConsultingGemini] = useState(false);

  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResponseDTO | null>(null);
  const [diagnosisHistory, setDiagnosisHistory] = useState<AIDiagnosisHistoryItemDTO[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Tải danh sách cây thực tế và lịch sử chẩn đoán của người dùng
  useEffect(() => {
    const initData = async () => {
      try {
        const [userPlants, historyRes] = await Promise.all([
          gardenApiService.getUserPlants(),
          gardenApiService.getDiagnosisHistory(0, 5).catch(() => ({ content: [], totalElements: 0 })),
        ]);

        setPlants(userPlants);
        if (userPlants.length > 0) {
          setSelectedPlantId(userPlants[0].id);
        }
        if (historyRes && Array.isArray(historyRes.content)) {
          setDiagnosisHistory(historyRes.content);
        }
      } catch (err) {
        console.error('Lỗi khi tải dữ liệu cho AI Diagnosis:', err);
      }
    };

    initData();
  }, []);

  // 2. Xử lý chọn file ảnh
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Kích thước ảnh tối đa là 15MB.');
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setImagePreviewUrl(objectUrl);
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
      setImagePreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 3. Thực hiện chẩn đoán qua AI Vision
  const handleRunDiagnosis = async () => {
    if (!selectedFile) {
      setErrorMessage('Vui lòng tải lên một bức ảnh chụp lá cây để chẩn đoán.');
      return;
    }

    try {
      setAnalyzing(true);
      setErrorMessage(null);

      const result = await gardenApiService.diagnosePlant(
        selectedFile,
        selectedPlantId ? selectedPlantId : undefined
      );

      setDiagnosisResult(result);

      // Cập nhật lại danh sách lịch sử
      try {
        const updatedHistory = await gardenApiService.getDiagnosisHistory(0, 5);
        if (updatedHistory && Array.isArray(updatedHistory.content)) {
          setDiagnosisHistory(updatedHistory.content);
        }
      } catch {
        // Bỏ qua nếu lỗi cập nhật lịch sử
      }
    } catch (err: any) {
      console.error('Lỗi khi chẩn đoán:', err);
      setErrorMessage(
        err?.response?.data?.message ||
          'Không thể hoàn thành chẩn đoán. Vui lòng kiểm tra lại hình ảnh và kết nối.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  // 4. Tư vấn thêm từ Gemini AI
  const handleConsultGemini = async () => {
    if (!diagnosisResult?.historyId) return;

    try {
      setConsultingGemini(true);
      const updated = await gardenApiService.consultGemini(diagnosisResult.historyId);
      setDiagnosisResult((prev) => (prev ? { ...prev, geminiAdvice: updated.geminiAdvice } : updated));
    } catch (err) {
      console.error('Lỗi khi tham vấn Gemini AI:', err);
    } finally {
      setConsultingGemini(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with Title & Engine status badge */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            Chẩn đoán bệnh cây bằng AI
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Tải ảnh lá cây để PlantCare phân tích tình trạng và hỗ trợ nhận diện sâu bệnh bằng công nghệ AI.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-[#f0f9ff] border border-[#bae6fd] px-3 py-1 text-xs font-semibold text-[#0284c7] shrink-0">
          <Radio size={13} className="text-[#0284c7] animate-pulse" />
          <span>AI Vision Engine v2.4 sẵn sàng</span>
        </div>
      </div>

      {/* 2. Main Two-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Photo Upload & Inspection Box */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl bg-surface p-5 shadow-sm border border-surface-muted/60 space-y-4">
            <div className="flex items-center justify-between border-b border-surface-muted pb-3">
              <div className="flex items-center gap-2">
                <Camera size={15} className="text-primary-600" />
                <h3 className="text-xs sm:text-sm font-bold text-ink">Hình ảnh kiểm tra</h3>
              </div>
              {selectedFile && (
                <span className="text-[11px] text-ink-faint">
                  {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                </span>
              )}
            </div>

            {/* Hidden native file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {/* Upload Area / Image Preview */}
            {imagePreviewUrl ? (
              <div className="space-y-3">
                <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl bg-black">
                  <img
                    src={imagePreviewUrl}
                    alt="Lá cây cần chẩn đoán"
                    className="h-full w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={handleClearImage}
                    className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80 transition"
                    title="Xóa ảnh"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-ink-muted font-medium truncate max-w-[200px]">
                    {selectedFile?.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded bg-surface-muted px-2.5 py-1 text-xs font-semibold text-ink-muted hover:text-ink hover:bg-surface-sunken transition"
                  >
                    <RefreshCw size={12} />
                    <span>Đổi ảnh khác</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    fileInputRef.current?.click();
                  }
                }}
                role="button"
                tabIndex={0}
                className="group flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-surface-muted bg-surface-muted/20 p-8 text-center cursor-pointer transition hover:border-primary-400 hover:bg-primary-50/20"
              >
                <div className="flex size-12 items-center justify-center rounded-full bg-primary-50 text-primary-600 group-hover:scale-105 transition">
                  <Upload size={22} />
                </div>
                <p className="mt-3 text-xs sm:text-sm font-bold text-ink">
                  Tải lên hoặc chụp ảnh lá cây
                </p>
                <p className="mt-1 text-[11px] text-ink-faint">
                  Kéo thả ảnh vào đây hoặc bấm để chọn tệp (JPG, PNG, WEBP tối đa 15MB)
                </p>
              </div>
            )}

            {/* Error banner if any */}
            {errorMessage && (
              <div className="rounded-lg bg-danger-bg border border-danger/20 p-3 text-xs text-danger flex items-start gap-2">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
            )}

            {/* Plant linkage dropdown */}
            <div className="space-y-1.5 pt-2 border-t border-surface-muted">
              <label htmlFor="select-plant-diag" className="text-xs font-semibold text-ink">
                Liên kết cây trong vườn của bạn
              </label>
              <select
                id="select-plant-diag"
                value={selectedPlantId || ''}
                onChange={(e) => setSelectedPlantId(e.target.value ? Number(e.target.value) : null)}
                className="h-9 w-full rounded-lg border border-surface-muted bg-surface-muted/40 px-3 text-xs font-medium text-ink focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary-200"
              >
                <option value="">-- Không liên kết (Chẩn đoán tự do) --</option>
                {plants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.plantName} {p.location ? `(${p.location})` : ''}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-ink-faint leading-snug">
                Gắn kết quả trực tiếp vào hồ sơ cây để cập nhật tình trạng sức khỏe và theo dõi tiến độ hồi phục.
              </p>
            </div>

            {/* Run Analysis Button */}
            <button
              type="button"
              disabled={!selectedFile || analyzing}
              onClick={handleRunDiagnosis}
              className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg px-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition ${
                !selectedFile || analyzing
                  ? 'bg-ink-faint cursor-not-allowed opacity-60'
                  : 'bg-primary-500 hover:bg-primary-600 active:scale-98'
              }`}
            >
              {analyzing ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>Đang phân tích mô hình AI...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Phân tích bệnh bằng AI →</span>
                </>
              )}
            </button>
          </div>

          {/* Photography Tips */}
          <div className="rounded-xl bg-[#fffdf7] p-5 shadow-sm border border-[#fef08a]/60 space-y-3">
            <h4 className="text-xs sm:text-sm font-bold text-[#854d0e] flex items-center gap-1.5">
              <Lightbulb size={15} className="text-[#ca8a04]" />
              <span>Mẹo chụp ảnh chẩn đoán chuẩn xác</span>
            </h4>

            <ul className="space-y-2 text-xs text-ink-muted leading-relaxed">
              <li className="flex items-start gap-2">
                <Check size={13} className="text-[#ca8a04] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-ink">Ánh sáng tự nhiên:</strong> Chụp gần cửa sổ hoặc ngoài trời, tránh chụp ngược sáng hoặc bóng đổ đậm.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check size={13} className="text-[#ca8a04] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-ink">Lấy nét vùng đốm bệnh:</strong> Giữ camera cách bề mặt lá từ 15 – 25cm để AI nhận diện rõ cấu trúc vết bệnh.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check size={13} className="text-[#ca8a04] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-ink">Chụp rõ phiến lá:</strong> Tránh để ngón tay hay vật thể lạ che khuất vết đốm trên lá.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Verification Report (or Empty State) */}
        <div className="lg:col-span-7 space-y-5">
          {diagnosisResult ? (
            <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-surface-muted/60 space-y-5">
              {/* Report Header */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-surface-muted pb-4">
                <div>
                  <span className="text-[11px] font-mono font-semibold text-ink-faint">
                    MÃ PHÂN TÍCH #{diagnosisResult.historyId || diagnosisResult.diseaseCode || 'AI-RESULT'}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-ink">
                    BÁO CÁO KIỂM ĐỊNH AI
                  </h3>
                </div>

                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border ${
                    diagnosisResult.confidenceScore && diagnosisResult.confidenceScore > 0.5
                      ? 'bg-danger-bg text-danger border-danger/20'
                      : 'bg-primary-50 text-primary-700 border-primary-200'
                  }`}
                >
                  <ShieldAlert size={13} />
                  <span>
                    {diagnosisResult.commonName?.toLowerCase().includes('khỏe mạnh')
                      ? 'Cây khỏe mạnh'
                      : 'Phát hiện bệnh hại'}
                  </span>
                </span>
              </div>

              {/* Disease Primary Finding Box */}
              <div className="rounded-xl bg-[#fff7f7] border border-danger/20 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-wider text-danger uppercase">
                    KẾT QUẢ NHẬN DIỆN
                  </span>
                  <AlertTriangle size={15} className="text-danger" />
                </div>
                <h4 className="text-base sm:text-lg font-bold text-ink">
                  {diagnosisResult.commonName || 'Chưa xác định rõ loài bệnh'}
                  {diagnosisResult.scientificName && (
                    <span className="text-xs font-normal text-ink-muted block sm:inline sm:ml-2">
                      ({diagnosisResult.scientificName})
                    </span>
                  )}
                </h4>
                {diagnosisResult.symptoms && (
                  <p className="text-xs leading-relaxed text-ink-muted pt-1">
                    {diagnosisResult.symptoms}
                  </p>
                )}
              </div>

              {/* Confidence Bar */}
              <div className="flex items-center justify-between rounded-lg bg-surface-muted/60 p-3 text-xs">
                <div className="flex items-center gap-2">
                  <Bot size={16} className="text-primary-600" />
                  <span className="font-semibold text-ink">
                    Độ tin cậy nhận diện AI:
                  </span>
                  <span className="font-bold text-primary-700">
                    {Math.round((diagnosisResult.confidenceScore || 0) * 100)}%
                  </span>
                </div>
                {diagnosisResult.plantName && (
                  <span className="text-[11px] text-ink-muted">
                    Liên kết: <strong>{diagnosisResult.plantName}</strong>
                  </span>
                )}
              </div>

              {/* Treatment Protocol */}
              {diagnosisResult.treatmentProtocol && (
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs sm:text-sm font-bold text-ink flex items-center gap-1.5">
                    <ShieldAlert size={15} className="text-primary-600" />
                    <span>Phác đồ xử lý & điều trị đề xuất</span>
                  </h4>

                  <div className="rounded-lg border border-primary-200 bg-[#fbfefc] p-4 text-xs space-y-2 leading-relaxed text-ink-muted">
                    <p className="whitespace-pre-line">{diagnosisResult.treatmentProtocol}</p>
                  </div>
                </div>
              )}

              {/* Gemini AI Consultation */}
              {diagnosisResult.geminiAdvice ? (
                <div className="rounded-xl border border-[#bae6fd] bg-[#f0f9ff]/60 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0369a1]">
                    <Sparkles size={15} />
                    <span>Tư vấn chuyên sâu từ Bác sĩ AI Gemini</span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted whitespace-pre-line">
                    {diagnosisResult.geminiAdvice}
                  </p>
                </div>
              ) : (
                diagnosisResult.historyId && (
                  <div className="rounded-xl border border-surface-muted bg-surface-muted/30 p-3.5 flex items-center justify-between gap-3 text-xs">
                    <span className="text-ink-muted">
                      Cần thêm lời khuyên chăm sóc riêng cho loại cây này?
                    </span>
                    <button
                      type="button"
                      disabled={consultingGemini}
                      onClick={handleConsultGemini}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0e3a2f] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#134e3f] transition shrink-0"
                    >
                      {consultingGemini ? (
                        <RefreshCw size={12} className="animate-spin" />
                      ) : (
                        <Sparkles size={13} />
                      )}
                      <span>Tham vấn Bác sĩ Gemini</span>
                    </button>
                  </div>
                )
              )}

              {/* AI Disclaimer */}
              <div className="flex items-start gap-2 rounded-lg bg-surface-muted/40 p-2.5 text-[11px] text-ink-faint">
                <Info size={13} className="shrink-0 mt-0.5 text-ink-muted" />
                <p className="leading-snug">
                  Lưu ý: Phân tích AI được huấn luyện dựa trên bộ dữ liệu thị giác thực vật học PlantVillage. Luôn quan sát biểu hiện thực tế của cây và tham khảo ý kiến chuyên gia nếu vết bệnh không thuyên giảm.
                </p>
              </div>

              {/* Reset button */}
              <div className="pt-2 border-t border-surface-muted flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setDiagnosisResult(null);
                    handleClearImage();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-surface-muted bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink hover:bg-surface-muted transition"
                >
                  <RefreshCw size={13} />
                  <span>Chẩn đoán ảnh khác</span>
                </button>
              </div>
            </div>
          ) : (
            /* Clean Empty State when no scan has been done */
            <div className="space-y-5">
              <div className="rounded-xl border border-dashed border-surface-muted bg-surface p-10 text-center space-y-4 shadow-2xs">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                  <Bot size={28} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-ink">Chưa có kết quả chẩn đoán</h3>
                  <p className="mx-auto max-w-sm text-xs text-ink-muted leading-relaxed">
                    Tải ảnh lá cây ở cột bên trái và bấm &ldquo;Phân tích bệnh bằng AI&rdquo; để nhận diện sâu bệnh và phác đồ điều trị chi tiết.
                  </p>
                </div>
              </div>

              {/* Recent History List */}
              {diagnosisHistory.length > 0 && (
                <div className="rounded-xl bg-surface p-5 shadow-sm border border-surface-muted/60 space-y-3">
                  <div className="flex items-center justify-between border-b border-surface-muted pb-3">
                    <h4 className="text-xs sm:text-sm font-bold text-ink flex items-center gap-1.5">
                      <History size={15} className="text-primary-600" />
                      <span>Lịch sử các lần chẩn đoán gần đây</span>
                    </h4>
                    <span className="text-[11px] text-ink-faint">
                      {diagnosisHistory.length} kết quả
                    </span>
                  </div>

                  <div className="divide-y divide-surface-muted">
                    {diagnosisHistory.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.thumbnailUrl ? (
                            <img
                              src={item.thumbnailUrl}
                              alt={item.commonName}
                              className="size-11 rounded-lg object-cover shrink-0 border border-surface-muted"
                            />
                          ) : (
                            <div className="size-11 rounded-lg bg-surface-muted flex items-center justify-center text-ink-faint shrink-0">
                              <ImageIcon size={18} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-ink truncate">{item.commonName}</p>
                            <p className="text-[11px] text-ink-muted truncate">
                              {item.plantName ? `Cây: ${item.plantName}` : 'Chẩn đoán tự do'} •{' '}
                              {item.createdAt ? item.createdAt.split('T')[0] : 'Vừa xong'}
                            </p>
                          </div>
                        </div>

                        <span className="rounded bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700 shrink-0">
                          {Math.round((item.confidenceScore || 0) * 100)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiDiagnosisView;
