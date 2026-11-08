import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronRight,
  Info,
  Lightbulb,
  Radio,
  RefreshCw,
  Scan,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
  Gauge,
  BookmarkCheck,
  BriefcaseMedical,
  Sun,
  Activity,
  UploadCloud,
  Clock,
  Send,
} from 'lucide-react';
import {
  gardenApiService,
  type PlantDTO,
  type DiagnosisResponseDTO,
  type AIDiagnosisHistoryItemDTO,
} from '../../../services/gardenService';
import { getErrorMessage } from '../../../services/apiClient';
import ReEvaluation from '../../ai/re-evaluation/ReEvaluation';

interface ParsedProtocolStep {
  title: string;
  badge?: string;
  color: 'emerald' | 'sky' | 'amber' | 'slate';
  content: string;
}

export const AiDiagnosisView: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const viewParam = searchParams.get('view');
  const [activeView, setActiveView] = useState<'diagnosis' | 're-evaluation'>(
    viewParam === 're-evaluation' ? 're-evaluation' : 'diagnosis'
  );

  useEffect(() => {
    const v = searchParams.get('view');
    if (v === 're-evaluation' || v === 'diagnosis') {
      setActiveView(v);
    }
  }, [searchParams]);

  const handleViewChange = (view: 'diagnosis' | 're-evaluation') => {
    setActiveView(view);
    const newParams = new URLSearchParams(searchParams);
    if (view === 're-evaluation') {
      newParams.set('view', 're-evaluation');
    } else {
      newParams.delete('view');
    }
    setSearchParams(newParams);
  };

  // 1. Data state
  const [plants, setPlants] = useState<PlantDTO[]>([]);
  const [selectedPlantId, setSelectedPlantId] = useState<number>(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [fileSizeText, setFileSizeText] = useState<string>('');

  // 2. Scan & Diagnosis State
  const [analyzing, setAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 3. Real Diagnosis Result (Null by default, populated only from real AI)
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResponseDTO | null>(null);

  // 4. History list
  const [historyList, setHistoryList] = useState<AIDiagnosisHistoryItemDTO[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);

  // 5. Action states
  const [consultingGemini, setConsultingGemini] = useState<boolean>(false);
  const [isSavingRecord, setIsSavingRecord] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ title: string; subtitle?: string; type: 'success' | 'warning' } | null>(null);

  // 6. Feedback states
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState<boolean>(false);
  const [feedbackType, setFeedbackType] = useState<
    'INCORRECT_DISEASE' | 'WRONG_PLANT_TYPE' | 'UNCLEAR_IMAGE' | 'TREATMENT_INEFFECTIVE' | 'OTHER'
  >('INCORRECT_DISEASE');
  const [feedbackComment, setFeedbackComment] = useState<string>('');
  const [submittingFeedback, setSubmittingFeedback] = useState<boolean>(false);

  // 7. Disease detail modal (for top predictions / differential diagnosis)
  const [detailModalDisease, setDetailModalDisease] = useState<any | null>(null);
  const [loadingDiseaseDetail, setLoadingDiseaseDetail] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load user's real plants and recent diagnosis history from backend
  const loadInitialData = async () => {
    try {
      const userPlants = await gardenApiService.getUserPlants();
      if (Array.isArray(userPlants)) {
        setPlants(userPlants);
        if (userPlants.length > 0 && selectedPlantId === 0) {
          setSelectedPlantId(userPlants[0].id);
        }
      }
    } catch (err) {
      console.warn('Không thể tải danh sách cây của người dùng:', err);
    }

    try {
      setLoadingHistory(true);
      const historyRes = await gardenApiService.getDiagnosisHistory(0, 6);
      if (historyRes && Array.isArray(historyRes.content)) {
        setHistoryList(historyRes.content);
      }
    } catch (err) {
      console.warn('Không thể tải lịch sử chẩn đoán:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadInitialData();

    const handlePlantAdded = () => {
      loadInitialData();
    };

    window.addEventListener('garden:plant-added', handlePlantAdded);
    return () => {
      window.removeEventListener('garden:plant-added', handlePlantAdded);
    };
  }, []);

  // Handle file selection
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
    setFileName(file.name);
    setFileSizeText(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    setFeedbackSubmitted(false);

    const objectUrl = URL.createObjectURL(file);
    setImagePreviewUrl(objectUrl);
  };

  // Run real AI diagnosis
  const handleRunDiagnosis = async () => {
    if (!selectedFile) {
      setErrorMessage('Vui lòng tải lên một hình ảnh lá cây trước khi phân tích.');
      return;
    }

    try {
      setAnalyzing(true);
      setErrorMessage(null);
      setScanStep(1);

      const t1 = setTimeout(() => setScanStep(2), 600);
      const t2 = setTimeout(() => setScanStep(3), 1200);

      const res = await gardenApiService.diagnosePlant(
        selectedFile,
        selectedPlantId > 0 ? selectedPlantId : undefined
      );

      clearTimeout(t1);
      clearTimeout(t2);

      if (res) {
        setDiagnosisResult(res);
        setFeedbackSubmitted(false);

        // Refresh recent history list
        try {
          const updatedHistory = await gardenApiService.getDiagnosisHistory(0, 6);
          if (updatedHistory && Array.isArray(updatedHistory.content)) {
            setHistoryList(updatedHistory.content);
          }
        } catch {
          // ignore background history refresh error
        }
      }
    } catch (err: any) {
      console.error('Lỗi khi chẩn đoán:', err);
      const msg = getErrorMessage(err);
      setErrorMessage(msg);
    } finally {
      setAnalyzing(false);
      setScanStep(0);
    }
  };

  // Load a historical diagnosis into the main report
  const handleSelectHistoryItem = async (historyId: number) => {
    try {
      setErrorMessage(null);
      const detail = await gardenApiService.getDiagnosisDetail(historyId);
      if (detail) {
        setDiagnosisResult(detail);
        if (detail.originalImageUrl) {
          const fullImgUrl = detail.originalImageUrl.startsWith('http')
            ? detail.originalImageUrl
            : `http://localhost:8081/api${detail.originalImageUrl}`;
          setImagePreviewUrl(fullImgUrl);
          setFileName(`Lần quét #${detail.historyId}`);
          setFileSizeText('Lịch sử đã lưu');
        }
        if (detail.plantId) {
          setSelectedPlantId(detail.plantId);
        }
      }
    } catch (err) {
      console.error('Không thể tải chi tiết chẩn đoán:', err);
      setErrorMessage(getErrorMessage(err));
    }
  };

  // Consult Gemini AI
  const handleConsultGemini = async () => {
    if (!diagnosisResult?.historyId) return;
    try {
      setConsultingGemini(true);
      const updated = await gardenApiService.consultGemini(diagnosisResult.historyId);
      if (updated && updated.geminiAdvice) {
        setDiagnosisResult((prev) =>
          prev ? { ...prev, geminiAdvice: updated.geminiAdvice } : updated
        );
      }
    } catch (err) {
      console.warn('Lỗi tham vấn Gemini AI:', err);
      setToastMessage({
        title: 'Chưa thể kết nối bác sĩ AI Gemini',
        subtitle: 'Vui lòng kiểm tra cấu hình GEMINI_API_KEY ở máy chủ.',
        type: 'warning',
      });
      setTimeout(() => setToastMessage(null), 4000);
    } finally {
      setConsultingGemini(false);
    }
  };

  // Save to plant health record (Real operation)
  const handleSaveToRecord = async () => {
    if (!diagnosisResult) return;

    if (!selectedPlantId || selectedPlantId === 0) {
      setToastMessage({
        title: 'Chưa chọn cây trong vườn',
        subtitle: 'Vui lòng chọn một cây trong vườn từ danh sách liên kết để cập nhật hồ sơ.',
        type: 'warning',
      });
      setTimeout(() => setToastMessage(null), 4000);
      return;
    }

    try {
      setIsSavingRecord(true);
      const isHealthy =
        diagnosisResult.diseaseCode?.toLowerCase().includes('healthy') ||
        diagnosisResult.severityLevel === 'LOW';
      const targetStatus: 'HEALTHY' | 'DISEASED' = isHealthy ? 'HEALTHY' : 'DISEASED';

      await gardenApiService.updatePlantHealthStatus(selectedPlantId, targetStatus);

      // Refresh plants
      const updatedPlants = await gardenApiService.getUserPlants();
      if (Array.isArray(updatedPlants)) {
        setPlants(updatedPlants);
      }

      const matchedPlant = plants.find((p) => p.id === selectedPlantId);
      const plantLabel = matchedPlant ? matchedPlant.plantName : `Cây #${selectedPlantId}`;

      setToastMessage({
        title: `Đã lưu hồ sơ cho ${plantLabel}!`,
        subtitle: `Trạng thái sức khỏe đã được cập nhật thành ${
          targetStatus === 'HEALTHY' ? 'Khỏe mạnh' : 'Nhiễm bệnh'
        }.`,
        type: 'success',
      });
      setTimeout(() => setToastMessage(null), 4500);
    } catch (err) {
      console.error('Lỗi khi lưu vào hồ sơ:', err);
      setToastMessage({
        title: 'Không thể lưu vào hồ sơ cây trồng',
        subtitle: getErrorMessage(err),
        type: 'warning',
      });
      setTimeout(() => setToastMessage(null), 4000);
    } finally {
      setIsSavingRecord(false);
    }
  };

  // Submit Feedback (Helpful / Inaccurate)
  const handleSendHelpfulFeedback = async () => {
    if (!diagnosisResult?.historyId || feedbackSubmitted) return;
    try {
      await gardenApiService.submitFeedback({
        diagnosisHistoryId: diagnosisResult.historyId,
        isAccurate: true,
        feedbackType: 'OTHER',
        userComment: 'Kết quả chẩn đoán chính xác và hữu ích.',
      });
      setFeedbackSubmitted(true);
      setToastMessage({
        title: 'Cảm ơn phản hồi của bạn!',
        subtitle: 'Góp ý đã được lưu để cải thiện độ chính xác của mô hình AI.',
        type: 'success',
      });
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      console.error('Lỗi khi gửi phản hồi:', err);
      setFeedbackSubmitted(true);
    }
  };

  const handleOpenInaccurateModal = () => {
    if (feedbackSubmitted) return;
    setFeedbackModalOpen(true);
  };

  const handleSubmitInaccurateFeedback = async () => {
    if (!diagnosisResult?.historyId) return;
    try {
      setSubmittingFeedback(true);
      await gardenApiService.submitFeedback({
        diagnosisHistoryId: diagnosisResult.historyId,
        isAccurate: false,
        feedbackType,
        userComment: feedbackComment.trim() || undefined,
      });
      setFeedbackSubmitted(true);
      setFeedbackModalOpen(false);
      setFeedbackComment('');
      setToastMessage({
        title: 'Đã tiếp nhận báo sai chẩn đoán',
        subtitle: 'Đội ngũ kỹ sư PlantCare sẽ kiểm tra và hiệu chỉnh mô hình.',
        type: 'success',
      });
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      console.error('Lỗi khi gửi báo sai:', err);
      setToastMessage({
        title: 'Không thể gửi phản hồi',
        subtitle: getErrorMessage(err),
        type: 'warning',
      });
      setTimeout(() => setToastMessage(null), 4000);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // View disease detail for alternative predictions
  const handleViewPredictionDetail = async (diseaseCode: string) => {
    try {
      setLoadingDiseaseDetail(true);
      const diseaseData = await gardenApiService.getDiseaseByCode(diseaseCode);
      setDetailModalDisease(diseaseData);
    } catch (err) {
      console.warn('Không thể lấy chi tiết bệnh:', err);
      const prediction = diagnosisResult?.topPredictions?.find((p) => p.diseaseCode === diseaseCode);
      setDetailModalDisease({
        diseaseCode,
        commonName: prediction?.commonName || diseaseCode,
        symptoms: 'Triệu chứng được mô hình nhận diện trong nhóm bệnh tương đồng.',
        treatmentProtocol: 'Cách ly cây bệnh, loại bỏ các lá có dấu hiệu nhiễm nấm và giữ tán lá luôn khô thoáng.',
      });
    } finally {
      setLoadingDiseaseDetail(false);
    }
  };

  // Helper to format confidence score (0-100 or 0-1)
  const formatConfidence = (score?: number): { percent: number; label: string } => {
    if (typeof score !== 'number' || isNaN(score)) {
      return { percent: 0, label: 'Chưa có' };
    }
    const val = score <= 1 ? Math.round(score * 100) : Math.round(score);
    const clamped = Math.min(100, Math.max(0, val));
    let label = 'Cần theo dõi thêm';
    if (clamped >= 80) label = 'Rất cao';
    else if (clamped >= 60) label = 'Trung bình khá';
    return { percent: clamped, label };
  };

  // Helper to parse treatment protocol text into structured cards
  const parseProtocol = (protocolText?: string): ParsedProtocolStep[] => {
    if (!protocolText || !protocolText.trim()) {
      return [
        {
          title: 'BIỆN PHÁP CHĂM SÓC KHUYẾN NGHỊ',
          color: 'emerald',
          content: 'Thực hiện cách ly cây, cắt bỏ tán lá có đốm nấm tổn thương và giữ đất trồng thoáng khí.',
        },
      ];
    }

    const rawSteps = protocolText.split(/\n\s*\n/).filter((s) => s.trim().length > 0);
    if (rawSteps.length === 1 && !rawSteps[0].includes('Bước') && !rawSteps[0].includes('CẤP')) {
      const lineSteps = protocolText.split(/\n(?=(?:Bước|CẤP|\d+\.))/i).filter((s) => s.trim().length > 0);
      if (lineSteps.length > 1) {
        return lineSteps.map((chunk, idx) => {
          const lines = chunk.trim().split('\n');
          const title = lines[0];
          const content = lines.slice(1).join('\n') || lines[0];
          return {
            title: title.length > 60 ? `BƯỚC ${idx + 1}` : title,
            color: idx === 0 ? 'emerald' : idx === 1 ? 'sky' : 'amber',
            content,
          };
        });
      }
      return [
        {
          title: 'HƯỚNG DẪN ĐIỀU TRỊ CHI TIẾT',
          color: 'emerald',
          content: protocolText,
        },
      ];
    }

    return rawSteps.map((chunk, idx) => {
      const parts = chunk.split(':');
      let title = `BƯỚC ${idx + 1}: BIỆN PHÁP ĐỀ XUẤT`;
      let content = chunk;
      if (parts.length >= 2 && parts[0].length < 40) {
        title = parts[0].trim().toUpperCase();
        content = parts.slice(1).join(':').trim();
      }
      return {
        title,
        color: idx === 0 ? 'emerald' : idx === 1 ? 'sky' : 'amber',
        content,
      };
    });
  };

  const isHealthyResult =
    diagnosisResult?.diseaseCode?.toLowerCase().includes('healthy') ||
    diagnosisResult?.severityLevel === 'LOW';

  const confidenceData = formatConfidence(diagnosisResult?.confidenceScore);
  const protocolSteps = parseProtocol(diagnosisResult?.treatmentProtocol);

  return (
    <div className="space-y-6">
      {/* 0. Sub-view Navigation Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-3">
        <button
          type="button"
          onClick={() => handleViewChange('diagnosis')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeView === 'diagnosis'
              ? 'bg-[#00b074] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Sparkles size={14} />
          <span>Chẩn đoán bệnh cây</span>
        </button>

        <button
          type="button"
          onClick={() => handleViewChange('re-evaluation')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeView === 're-evaluation'
              ? 'bg-[#00b074] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Activity size={14} />
          <span>Thẩm định lại sau điều trị</span>
        </button>
      </div>

      {activeView === 're-evaluation' ? (
        <ReEvaluation onNavigateToDiagnose={() => handleViewChange('diagnosis')} />
      ) : (
        <>
          {/* Toast Notification */}
          {toastMessage && (
            <div
              className={`fixed bottom-6 right-6 z-50 text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border animate-in fade-in slide-in-from-bottom-4 duration-300 ${
                toastMessage.type === 'success'
                  ? 'bg-[#0e3a2f] border-emerald-400/40'
                  : 'bg-amber-900 border-amber-400/40'
              }`}
            >
              {toastMessage.type === 'success' ? (
                <BookmarkCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
              )}
              <div>
                <div className="text-xs sm:text-sm font-bold">{toastMessage.title}</div>
                {toastMessage.subtitle && (
                  <div className="text-[11px] text-emerald-200 mt-0.5">
                    {toastMessage.subtitle}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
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
                Chẩn đoán bệnh cây bằng AI
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Tải ảnh lá cây để PlantCare phân tích tình trạng và hỗ trợ nhận diện sâu bệnh bằng công nghệ thị giác máy tính AI.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#f0f9ff] border border-[#bae6fd] px-3.5 py-1 text-xs font-semibold text-[#0284c7] shadow-2xs shrink-0">
                <Radio size={13} className="text-[#0284c7] animate-pulse" />
                <span>AI Vision Engine (38 phân loại) sẵn sàng</span>
              </div>

              <button
                type="button"
                onClick={() => handleViewChange('re-evaluation')}
                title="Chuyển sang Thẩm định lại sau điều trị"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                <Activity size={13} className="text-emerald-600" />
                <span>Thẩm định lại sau điều trị</span>
              </button>
            </div>
          </div>

          {/* 2. Main Two-Column Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Photo Upload & Inspection Box (5 cols) */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-200/80 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Camera size={16} className="text-[#00b074]" />
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                      Hình ảnh kiểm tra
                    </h3>
                  </div>
                  {fileSizeText && (
                    <span className="text-xs text-slate-400 font-medium">
                      Độ nét cao &bull; {fileSizeText}
                    </span>
                  )}
                </div>

                {/* Hidden native file input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  className="hidden"
                />

                {/* Inspection Viewport or Upload Area */}
                {imagePreviewUrl ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-900 border border-slate-200">
                    <img
                      src={imagePreviewUrl}
                      alt="Lá cây cần chẩn đoán"
                      className="h-full w-full object-cover"
                    />

                    {/* Scanning Radar Animation */}
                    {analyzing && (
                      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-white text-center">
                        <div className="size-14 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin mb-3 shadow-lg" />
                        <div className="font-bold text-sm text-emerald-300">
                          {scanStep === 1 && '1/3 Kiểm định chất lượng ảnh (độ sáng & độ nét)...'}
                          {scanStep === 2 && '2/3 Xác định sắc tố & vùng phiến lá thực vật...'}
                          {scanStep === 3 && '3/3 Suy luận mạng nơ-ron AI Vision (MobileNetV2)...'}
                        </div>
                        <div className="text-[11px] text-slate-300 mt-1">
                          Đang gửi ảnh đến máy chủ chẩn đoán...
                        </div>
                      </div>
                    )}

                    {/* Prediction summary bar when done */}
                    {diagnosisResult && !analyzing && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-3 pt-6 flex items-center justify-between text-white">
                        <div className="truncate pr-2">
                          <div className="text-xs font-bold text-white leading-tight truncate">
                            {diagnosisResult.commonName || 'Đã phân tích xong'}
                          </div>
                          <div className="text-[10px] text-emerald-300 font-medium">
                            Độ tin cậy: {confidenceData.percent}% ({confidenceData.label})
                          </div>
                        </div>
                        <span className="shrink-0 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                          {isHealthyResult ? 'Khỏe mạnh' : 'Nhiễm bệnh'}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="relative aspect-[4/3] w-full rounded-xl border-2 border-dashed border-slate-300 hover:border-[#00b074] bg-slate-50/70 hover:bg-emerald-50/20 transition-all cursor-pointer flex flex-col items-center justify-center p-6 text-center group"
                  >
                    <div className="size-14 rounded-2xl bg-white shadow-xs border border-slate-200/80 flex items-center justify-center text-slate-400 group-hover:text-[#00b074] group-hover:scale-105 transition-all mb-3">
                      <UploadCloud size={28} />
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-800">
                      Tải lên hoặc chụp ảnh lá cây
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 max-w-[260px] leading-relaxed">
                      Nhấp để chọn ảnh JPG, PNG hoặc WEBP (tối đa 15MB). Chụp rõ đốm lá để AI nhận diện tốt nhất.
                    </p>
                    <button
                      type="button"
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00b074] text-white text-xs font-semibold shadow-xs"
                    >
                      <Camera size={13} />
                      <span>Chọn ảnh từ máy</span>
                    </button>
                  </div>
                )}

                {/* Under image status bar */}
                {imagePreviewUrl && (
                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <div className="flex items-center gap-1.5 text-slate-700 font-medium truncate max-w-[220px]">
                      <CheckCircle2 size={15} className="text-[#00b074] shrink-0" />
                      <span className="truncate">{fileName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition cursor-pointer"
                    >
                      <RefreshCw size={12} />
                      <span>Thay ảnh</span>
                    </button>
                  </div>
                )}

                {/* Error banner if any */}
                {errorMessage && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-start gap-2 animate-in fade-in">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5 text-rose-600" />
                    <span className="leading-snug">{errorMessage}</span>
                  </div>
                )}

                {/* Plant linkage dropdown */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <label htmlFor="select-plant-diag" className="text-xs font-semibold text-slate-800">
                    Liên kết cây trong vườn của bạn
                  </label>
                  <select
                    id="select-plant-diag"
                    value={selectedPlantId}
                    onChange={(e) => setSelectedPlantId(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00b074]/30"
                  >
                    <option value={0}>-- Không liên kết (Chẩn đoán tự do) --</option>
                    {plants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.plantName} {p.location ? `(${p.location})` : ''}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {selectedPlantId > 0
                      ? 'Kết quả sẽ được liên kết trực tiếp vào hồ sơ và cập nhật phác đồ chăm sóc cho cây này.'
                      : 'Bạn có thể chọn cây có sẵn trong vườn để tự động lưu trạng thái sức khỏe sau chẩn đoán.'}
                  </p>
                </div>

                {/* Run Analysis Button */}
                <button
                  type="button"
                  disabled={analyzing || !selectedFile}
                  onClick={handleRunDiagnosis}
                  className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition cursor-pointer ${
                    analyzing || !selectedFile
                      ? 'bg-slate-300 cursor-not-allowed opacity-70'
                      : 'bg-[#00b074] hover:bg-[#009b66] active:scale-98'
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
                      <span>Phân tích bệnh bằng AI &rarr;</span>
                    </>
                  )}
                </button>
              </div>

              {/* Photography Tips Card */}
              <div className="rounded-2xl bg-[#fffdf7] p-5 shadow-xs border border-[#fef08a] space-y-3">
                <h4 className="text-xs sm:text-sm font-bold text-[#854d0e] flex items-center gap-1.5">
                  <Lightbulb size={16} className="text-[#ca8a04]" />
                  <span>Mẹo chụp ảnh chẩn đoán chuẩn xác</span>
                </h4>

                <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[#ca8a04] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800">Độ sáng tự nhiên:</strong> Chụp ban ngày, tránh bóng râm quá tối để bộ lọc kiểm định ảnh chấp nhận.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[#ca8a04] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800">Lấy nét vết đốm lá:</strong> Giữ camera cách lá 15 &ndash; 25cm để phương sai độ nét (Laplacian) đạt chuẩn.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[#ca8a04] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800">Chụp trọng tâm phiến lá:</strong> Tỷ lệ sắc tố lá phải chiếm tối thiểu 15% diện tích khung ảnh.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* RIGHT COLUMN: AI Verification Report (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              {diagnosisResult ? (
                <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-xs border border-slate-200/80 space-y-5 animate-in fade-in">
                  {/* Report Header */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-rose-500 mb-0.5">
                        <Sun size={15} className="stroke-[2.5]" />
                        <span className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                          MÃ PHÂN TÍCH #{diagnosisResult.historyId || 'AI-CHUA-LUU'}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                        BÁO CÁO KIỂM ĐỊNH AI
                      </h3>
                      {diagnosisResult.createdAt && (
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock size={12} />
                          <span>
                            {new Date(diagnosisResult.createdAt).toLocaleString('vi-VN')}
                          </span>
                        </div>
                      )}
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 border ${
                        isHealthyResult
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-600 border-rose-200'
                      }`}
                    >
                      <span
                        className={`size-2 rounded-full ${
                          isHealthyResult ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      <span>{isHealthyResult ? 'Cây khỏe mạnh' : 'Nhiễm bệnh'}</span>
                    </span>
                  </div>

                  {/* Primary Finding Box */}
                  <div
                    className={`rounded-xl border p-4 space-y-1.5 ${
                      isHealthyResult
                        ? 'bg-emerald-50/50 border-emerald-200/80'
                        : 'bg-[#fff7f7] border-rose-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[11px] font-bold tracking-wider uppercase ${
                          isHealthyResult ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {isHealthyResult ? 'KẾT QUẢ KHẢO SÁT' : 'PHÁT HIỆN BỆNH HẠI'}
                      </span>
                      {isHealthyResult ? (
                        <CheckCircle2 size={15} className="text-emerald-600" />
                      ) : (
                        <AlertTriangle size={15} className="text-rose-600" />
                      )}
                    </div>
                    <h4 className="text-base font-bold text-slate-900">
                      {diagnosisResult.commonName || 'Không xác định'}
                    </h4>
                    <p className="text-xs text-slate-500 italic">
                      Tác nhân / Khoa học: {diagnosisResult.scientificName || diagnosisResult.diseaseCode}
                    </p>
                    {diagnosisResult.symptoms && (
                      <p className="text-xs leading-relaxed text-slate-600 pt-1">
                        {diagnosisResult.symptoms}
                      </p>
                    )}
                  </div>

                  {/* Confidence Bar (Real calculation) */}
                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                        <ShieldCheck size={16} className="text-[#00b074]" />
                        <span>Độ tin cậy nhận diện AI</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {confidenceData.percent}% ({confidenceData.label})
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#00b074] h-full rounded-full transition-all duration-500"
                        style={{ width: `${confidenceData.percent}%` }}
                      />
                    </div>
                  </div>

                  {/* 3 Metric Cards Grid (From real backend fields) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Gauge size={13} className="text-rose-600" />
                        <span>Mức độ nguy hại</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900">
                        {diagnosisResult.severityLevel === 'CRITICAL' && 'Báo động đỏ (Khẩn cấp)'}
                        {diagnosisResult.severityLevel === 'HIGH' && 'Nghiêm trọng (Cao)'}
                        {diagnosisResult.severityLevel === 'MEDIUM' && 'Trung bình'}
                        {diagnosisResult.severityLevel === 'LOW' && 'Mức độ nhẹ'}
                        {!diagnosisResult.severityLevel && 'Đang theo dõi'}
                      </div>
                      <div className="text-[10px] text-slate-500">Mã: {diagnosisResult.severityLevel || 'N/A'}</div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Scan size={13} className="text-teal-600" />
                        <span>Phiến lá thực vật</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900">
                        {diagnosisResult.leafDetected ? 'Đạt chuẩn nhận diện' : 'Cần chụp rõ lá hơn'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {diagnosisResult.leafDetected ? 'Tỷ lệ lá > 15%' : 'Chưa rõ ranh giới lá'}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <BookmarkCheck size={13} className="text-emerald-600" />
                        <span>Cây liên kết</span>
                      </div>
                      <div className="text-xs font-bold text-emerald-700 truncate">
                        {diagnosisResult.plantName ||
                          plants.find((p) => p.id === selectedPlantId)?.plantName ||
                          'Chẩn đoán tự do'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {selectedPlantId > 0 ? 'Trong khu vườn' : 'Chưa gắn cây'}
                      </div>
                    </div>
                  </div>

                  {/* Treatment Protocol (Parsed from real API treatmentProtocol) */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900">
                      <BriefcaseMedical size={15} className="text-[#00b074]" />
                      <span>Phác đồ xử lý &amp; điều trị từ chuyên gia</span>
                    </div>

                    <div className="space-y-2.5">
                      {protocolSteps.map((step, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl border p-3.5 space-y-1.5 ${
                            step.color === 'emerald'
                              ? 'border-teal-100 bg-[#f4faf8]'
                              : step.color === 'sky'
                              ? 'border-sky-100 bg-[#f0f8fd]'
                              : 'border-amber-100 bg-[#fffdf7]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-xs font-bold ${
                                step.color === 'emerald'
                                  ? 'text-teal-800'
                                  : step.color === 'sky'
                                  ? 'text-sky-800'
                                  : 'text-amber-800'
                              }`}
                            >
                              {step.title}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold border ${
                                step.color === 'emerald'
                                  ? 'bg-teal-100/80 border-teal-200 text-teal-700'
                                  : step.color === 'sky'
                                  ? 'bg-sky-100/80 border-sky-200 text-sky-700'
                                  : 'bg-amber-100/80 border-amber-200 text-amber-700'
                              }`}
                            >
                              Bước {idx + 1}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line">
                            {step.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Gemini Consultation Advice */}
                  {diagnosisResult.geminiAdvice ? (
                    <div className="rounded-xl border border-sky-200 bg-[#f0f9ff] p-4 space-y-1.5 animate-in fade-in duration-300">
                      <div className="flex items-center gap-2 text-xs font-bold text-sky-800">
                        <Sparkles size={14} className="text-sky-600" />
                        <span>Lời khuyên chăm sóc từ Bác sĩ AI Gemini</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                        {diagnosisResult.geminiAdvice}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 flex items-center justify-between gap-3 text-xs">
                      <span className="text-slate-600 text-[11px]">
                        Cần thêm tư vấn chuyên sâu từ bác sĩ AI cho ca bệnh này?
                      </span>
                      <button
                        type="button"
                        disabled={consultingGemini}
                        onClick={handleConsultGemini}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0e3a2f] hover:bg-[#134e3f] px-3 py-1.5 text-xs font-semibold text-white transition shrink-0 cursor-pointer"
                      >
                        {consultingGemini ? (
                          <RefreshCw size={12} className="animate-spin" />
                        ) : (
                          <Sparkles size={13} />
                        )}
                        <span>Tham vấn Bác sĩ Gemini</span>
                      </button>
                    </div>
                  )}

                  {/* Disclaimer */}
                  <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200/60 p-3 text-[11px] text-slate-500">
                    <Info size={14} className="text-slate-400 shrink-0 mt-0.5" />
                    <p className="leading-snug">
                      Phân tích AI dựa trên mô hình mạng nơ-ron nhận diện thị giác thực vật học. Luôn quan sát biểu hiện thực tế của cây và tham khảo kỹ sư bảo vệ thực vật nếu triệu chứng lan rộng.
                    </p>
                  </div>

                  {/* Save to Record button & Feedback Bar */}
                  <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    {/* Feedback Bar */}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-600 font-medium">Kết quả có chính xác?</span>
                      {feedbackSubmitted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md text-[11px] font-semibold border border-emerald-200">
                          <CheckCircle2 size={12} />
                          <span>Đã gửi phản hồi</span>
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={handleSendHelpfulFeedback}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 px-2.5 py-1 text-xs font-medium text-slate-700 transition cursor-pointer"
                            title="Xác nhận chẩn đoán chính xác"
                          >
                            <ThumbsUp size={12} />
                            <span>Hữu ích</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleOpenInaccurateModal}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 px-2.5 py-1 text-xs font-medium text-slate-700 transition cursor-pointer"
                            title="Báo cáo chẩn đoán chưa chuẩn"
                          >
                            <ThumbsDown size={12} />
                            <span>Báo sai</span>
                          </button>
                        </>
                      )}
                    </div>

                    {/* Save to Plant Record Button */}
                    <button
                      type="button"
                      disabled={isSavingRecord}
                      onClick={handleSaveToRecord}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e3a2f] hover:bg-[#134e3f] active:scale-98 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition cursor-pointer"
                    >
                      {isSavingRecord ? (
                        <RefreshCw size={14} className="animate-spin" />
                      ) : (
                        <BookmarkCheck size={14} />
                      )}
                      <span>Lưu vào hồ sơ cây trồng</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Ready / Empty State when no diagnosis is run yet */
                <div className="rounded-2xl bg-white p-8 shadow-xs border border-slate-200/80 text-center space-y-4">
                  <div className="size-16 rounded-3xl bg-emerald-50 text-[#00b074] mx-auto flex items-center justify-center shadow-xs">
                    <Sparkles size={32} />
                  </div>
                  <div className="max-w-md mx-auto space-y-1.5">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      Sẵn sàng phân tích bệnh cây trồng
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Hãy chọn hoặc chụp ảnh lá cây có dấu hiệu bất thường ở khung bên trái và bấm{' '}
                      <strong className="text-slate-700">"Phân tích bệnh bằng AI"</strong> để hệ thống tiến hành kiểm định tự động.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 max-w-lg mx-auto text-left text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="font-bold text-slate-800 flex items-center gap-1.5">
                        <CheckCircle2 size={13} className="text-[#00b074]" />
                        <span>38 Bệnh cây</span>
                      </div>
                      <p className="text-[11px] text-slate-500">Mô hình MobileNetV2 chuyên biệt cho cây trồng</p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Scan size={13} className="text-[#00b074]" />
                        <span>Lọc quang học</span>
                      </div>
                      <p className="text-[11px] text-slate-500">Tự động phát hiện ảnh mờ, tối hoặc sai góc</p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Sparkles size={13} className="text-[#00b074]" />
                        <span>Bác sĩ Gemini</span>
                      </div>
                      <p className="text-[11px] text-slate-500">Đưa ra lời khuyên chăm sóc chuyên biệt</p>
                    </div>
                  </div>

                  {/* Recent History Quick Picker */}
                  {loadingHistory ? (
                    <div className="pt-6 border-t border-slate-100 flex items-center justify-center text-xs text-slate-400 gap-1.5 py-4">
                      <RefreshCw size={13} className="animate-spin text-[#00b074]" />
                      <span>Đang tải lịch sử các ca chẩn đoán gần đây...</span>
                    </div>
                  ) : historyList.length > 0 ? (
                    <div className="pt-6 border-t border-slate-100 text-left space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <Clock size={14} className="text-slate-400" />
                          <span>Lịch sử các lần chẩn đoán gần đây</span>
                        </h4>
                        <span className="text-[11px] text-slate-400">
                          {historyList.length} ca gần nhất
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {historyList.slice(0, 4).map((item) => (
                          <div
                            key={item.id}
                            onClick={() => handleSelectHistoryItem(item.id)}
                            className="p-3 rounded-xl border border-slate-200/80 hover:border-[#00b074] hover:bg-emerald-50/20 transition-all cursor-pointer flex items-center justify-between text-xs"
                          >
                            <div className="truncate pr-2">
                              <div className="font-bold text-slate-800 truncate">
                                {item.commonName || 'Bệnh cây'}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                #{item.id} &bull; {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] font-bold text-[#00b074]">
                              {formatConfidence(item.confidenceScore).percent}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          {/* 3. BOTTOM SECTION: Real Top Predictions & Differential Diagnosis */}
          {diagnosisResult?.topPredictions && diagnosisResult.topPredictions.length > 1 && (
            <div className="space-y-4 pt-4">
              <div>
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                  Các ca bệnh dự đoán &amp; chẩn đoán phân biệt
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Đối chiếu với các nhóm bệnh có đặc điểm hình thái tương đồng để loại trừ khả năng sai số chẩn đoán.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {diagnosisResult.topPredictions.slice(1, 4).map((item, idx) => {
                  const conf = formatConfidence(item.confidenceScore);
                  return (
                    <div
                      key={idx}
                      className="group rounded-2xl bg-white border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between hover:border-[#00b074]/50 transition-all"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                            DỰ ĐOÁN #{idx + 2}
                          </span>
                          <span className="rounded-full px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-700">
                            Khớp {conf.percent}%
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                          {item.commonName || item.diseaseCode}
                        </h4>
                        <p className="text-[11px] text-slate-400 italic truncate">
                          Mã: {item.diseaseCode}
                        </p>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          Dự đoán có xác suất cao tiếp theo từ mô hình AI thị giác máy tính.
                        </p>
                      </div>

                      <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-xs">
                        <span className="text-slate-500 text-[11px]">Độ tương đồng</span>
                        <button
                          type="button"
                          onClick={() => handleViewPredictionDetail(item.diseaseCode)}
                          className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#00b074] hover:text-[#009b66] transition cursor-pointer"
                        >
                          <span>Xem chi tiết</span>
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Modal Inaccurate Feedback */}
          {feedbackModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
                <button
                  type="button"
                  onClick={() => setFeedbackModalOpen(false)}
                  className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                  <X size={16} />
                </button>

                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Báo sai kết quả chẩn đoán AI
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Góp ý của bạn sẽ được gửi thẳng vào hàng đợi xem xét của kỹ sư nông nghiệp để hiệu chỉnh mô hình.
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-800 block">Lý do báo sai:</label>
                    <select
                      value={feedbackType}
                      onChange={(e: any) => setFeedbackType(e.target.value)}
                      className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="INCORRECT_DISEASE">Sai loại bệnh (Nhận diện nhầm tên bệnh)</option>
                      <option value="WRONG_PLANT_TYPE">Sai loại cây trồng</option>
                      <option value="UNCLEAR_IMAGE">Ảnh mờ hoặc không nhận diện đúng vết bệnh</option>
                      <option value="TREATMENT_INEFFECTIVE">Phác đồ điều trị chưa phù hợp</option>
                      <option value="OTHER">Lý do khác</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-800 block">Ghi chú chi tiết (nếu có):</label>
                    <textarea
                      rows={3}
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder="Mô tả cụ thể tên bệnh đúng hoặc triệu chứng bạn nhận thấy trên cây..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setFeedbackModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50 transition"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="button"
                    disabled={submittingFeedback}
                    onClick={handleSubmitInaccurateFeedback}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold px-4 py-2 transition"
                  >
                    {submittingFeedback ? (
                      <RefreshCw size={12} className="animate-spin" />
                    ) : (
                      <Send size={12} />
                    )}
                    <span>Gửi báo sai</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. Modal Disease Detail (For Alternative Predictions) */}
          {detailModalDisease && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
                <button
                  type="button"
                  onClick={() => setDetailModalDisease(null)}
                  className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                  <X size={16} />
                </button>

                <div>
                  <span className="rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5">
                    Thông tin bệnh lý dự đoán
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    {detailModalDisease.commonName || detailModalDisease.diseaseCode}
                  </h3>
                  <p className="text-xs text-slate-400 italic">
                    {detailModalDisease.scientificName || detailModalDisease.diseaseCode}
                  </p>
                </div>

                {loadingDiseaseDetail ? (
                  <div className="flex flex-col items-center justify-center py-8 gap-2">
                    <RefreshCw size={20} className="animate-spin text-[#00b074]" />
                    <span className="text-xs text-slate-500">Đang tra cứu cơ sở dữ liệu bệnh học...</span>
                  </div>
                ) : (
                  <div className="space-y-3 text-xs max-h-[60vh] overflow-y-auto pr-1">
                    {detailModalDisease.symptoms && (
                      <div className="rounded-xl bg-slate-50 p-3 space-y-1 border border-slate-200/60">
                        <div className="font-bold text-slate-800">Triệu chứng nhận diện:</div>
                        <p className="text-slate-600 leading-relaxed">
                          {detailModalDisease.symptoms}
                        </p>
                      </div>
                    )}

                    {detailModalDisease.treatmentProtocol && (
                      <div className="rounded-xl bg-emerald-50/50 p-3 space-y-1 border border-emerald-100">
                        <div className="font-bold text-emerald-900">Phác đồ xử lý khuyến nghị:</div>
                        <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                          {detailModalDisease.treatmentProtocol}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setDetailModalDisease(null)}
                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 transition"
                  >
                    Đã hiểu
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AiDiagnosisView;
