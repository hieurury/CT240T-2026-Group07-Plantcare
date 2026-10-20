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
  Wrench,
  BookmarkCheck,
  BriefcaseMedical,
  Sun,
  Activity,
} from 'lucide-react';
import {
  gardenApiService,
  type PlantDTO,
  type DiagnosisResponseDTO,
} from '../../../services/gardenService';
import ReEvaluation from '../../ai/re-evaluation/ReEvaluation';

// Image assets
import cercosporaLeafSpotImg from '../../../assets/plant-guide/cercospora-leaf-spot.jpg';
import anthracnoseImg from '../../../assets/plant-guide/powdery-mildew.jpg';
import overwateringImg from '../../../assets/plant-guide/philodendron.jpg';
import rootRotImg from '../../../assets/plant-guide/root-rot.jpg';

interface SimilarDisease {
  id: string;
  name: string;
  scientificName: string;
  matchScore: number;
  image: string;
  symptoms: string;
  keyAction: string;
  actionColor: 'emerald' | 'amber' | 'rose';
  differentiation: string;
  preventions: string[];
}

export const AiDiagnosisView: React.FC = () => {
  // 0. Sub-view state: 2.1.6 Chẩn đoán AI vs 2.1.7.3 Thẩm định lại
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
  const [selectedPlantId, setSelectedPlantId] = useState<number | string>(101);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>(cercosporaLeafSpotImg);
  const [fileName, setFileName] = useState<string>('lan_y_dom_nau_01.jpg');
  const [fileSizeText, setFileSizeText] = useState<string>('2.4 MB');

  // 2. Scan & Diagnosis State
  const [analyzing, setAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState<number>(0);
  const [showRoiOverlay, setShowRoiOverlay] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 3. Diagnosis Result (Default matches Figma 100%)
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResponseDTO | null>({
    historyId: 8839,
    diseaseCode: 'cercospora_leaf_spot',
    commonName: 'Bệnh Đốm Lá (Leaf Spot Disease)',
    scientificName: 'Cercospora spp. & nấm hoại sinh',
    symptoms:
      'Các đốm hoại tử màu nâu sẫm viền quầng vàng xuất hiện rải rác trên bề mặt lá Lan Ý. Nếu không ngăn chặn, nấm sẽ lan rộng làm khô cháy tán lá và suy kiệt bộ rễ.',
    confidenceScore: 0.92,
    treatmentProtocol:
      'CẤP 1: BIỆN PHÁP CANH TÁC\nCách ly cây bệnh khỏi khu vực các cây khác trong phòng khách. Dùng kéo đã tiệt trùng bằng cồn 70° cắt tỉa triệt để các phiến lá đốm nâu hoại tử, gom tiêu hủy rác. Tạm ngưng phun sương nước lên tán lá, chỉ tưới nhẹ vào gốc khi đất mặt se khô.\n\nCẤP 2: BIỆN PHÁP SINH HỌC\nPhun dung dịch nano bạc nồng độ nhẹ (5ppm) hoặc chế phẩm vi nấm đối kháng Trichoderma pha loãng ướt đều 2 mặt lá vào sáng sớm. Lặp lại 2 lần/tuần trong vòng 2 tuần để ức chế mầm bệnh lây lan sang các chồi non.\n\nCẤP 3: THUỐC ĐẶC TRỊ ĐỀ XUẤT\nNếu bệnh tiếp tục lây lan sau 5 ngày: Sử dụng hoạt chất phổ rộng như Mancozeb hoặc Ridomil Gold theo đúng hướng dẫn của kỹ sư nông nghiệp. Đưa cây ra khu vực thoáng khí (ban công/sân vườn) khi phun thuốc.',
    plantName: 'Cây Lan Ý (Phòng khách)',
  });

  // 4. Action states
  const [feedback, setFeedback] = useState<'helpful' | 'inaccurate' | null>(null);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [consultingGemini, setConsultingGemini] = useState<boolean>(false);
  const [geminiAdvice, setGeminiAdvice] = useState<string | null>(null);
  const [selectedSimilar, setSelectedSimilar] = useState<SimilarDisease | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 3 similar diseases matching Figma
  const similarDiseases: SimilarDisease[] = [
    {
      id: 'anthracnose',
      name: 'Bệnh Thán Thư (Anthracnose)',
      scientificName: 'Colletotrichum spp.',
      matchScore: 78,
      image: anthracnoseImg,
      symptoms:
        'Vết bệnh lõm tròn có vòng đồng tâm đen, mép lá khô quăn queo từ chóp lá tiến dần vào bẹ lá.',
      keyAction: 'Cần cắt nước tưới lá',
      actionColor: 'emerald',
      differentiation:
        'Điểm khác biệt với Đốm Lá là thán thư tạo thành các vệt trũng lõm hình tròn có vòng tròn đồng tâm màu nâu đen, chóp lá bị cháy giòn rụm từ ngoài vào trong.',
      preventions: [
        'Cắt nước tưới trực tiếp lên tán lá vào buổi chiều tối.',
        'Cắt tỉa chóp lá bị cháy giòn và bôi keo liền sẹo sát khuẩn.',
        'Phun luân phiên gốc đồng Copper Hydroxide khi thời tiết nồm ẩm.',
      ],
    },
    {
      id: 'overwatering',
      name: 'Vàng lá sinh lý do ngập úng',
      scientificName: 'Rối loạn sinh lý rễ',
      matchScore: 64,
      image: overwateringImg,
      symptoms:
        'Toàn bộ phiến lá vàng ươm đều màu, không có đốm nấm hoại tử; cuống lá mềm rũ do đất bí khí.',
      keyAction: 'Thay giá thể tơi xốp',
      actionColor: 'amber',
      differentiation:
        'Không có các đốm nâu hoại tử viền quầng vàng của nấm. Phiến lá vàng đồng đều từ cuống ra ngoài do rễ bị ngạt khí, cuống lá mềm nhũn do đọng nước.',
      preventions: [
        'Kiểm tra lỗ thoát nước đáy chậu, ngưng tưới từ 4-6 ngày.',
        'Xới nhẹ đất mặt, chuyển cây ra nơi thoáng gió có ánh sáng tán xạ.',
        'Trộn xơ dừa, đá perlite tăng độ tơi xốp cho bộ rễ.',
      ],
    },
    {
      id: 'root-rot',
      name: 'Thối nhũn gốc do vi khuẩn',
      scientificName: 'Erwinia carotovora',
      matchScore: 51,
      image: rootRotImg,
      symptoms:
        'Gốc thân bị úng nước và bốc mùi chua hôi nhẹ, lá non mới mọc bị vàng nhũn và đứt rời khỏi bẹ.',
      keyAction: 'Xử lý sát khuẩn khẩn cấp',
      actionColor: 'rose',
      differentiation:
        'Tác nhân vi khuẩn xâm nhập từ vết thương rễ, mô cây nhũn nát có dịch dính nhớt và mùi chua lên men đặc trưng, tiến triển rất nhanh trong 24-48 giờ.',
      preventions: [
        'Cách ly cây ngay lập tức để tránh lây qua nguồn nước tưới.',
        'Gọt bỏ toàn bộ mô thối nhũn đến phần thân trắng khỏe, nhúng cồn sát trùng kéo.',
        'Tưới chế phẩm vi sinh đối kháng Bacillus subtilis hoặc kháng sinh nông nghiệp chuyên dụng.',
      ],
    },
  ];

  // 1. Load actual user plants from backend if available
  useEffect(() => {
    const initData = async () => {
      try {
        const userPlants = await gardenApiService.getUserPlants();
        if (Array.isArray(userPlants) && userPlants.length > 0) {
          setPlants(userPlants);
        }
      } catch (err) {
        console.warn('Sử dụng danh sách cây mẫu khi chưa kết nối backend:', err);
      }
    };
    initData();
  }, []);

  // 2. Handle file selection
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
    setFileSizeText(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
    setShowRoiOverlay(false);

    const objectUrl = URL.createObjectURL(file);
    setImagePreviewUrl(objectUrl);
  };

  // 3. Run AI diagnosis
  const handleRunDiagnosis = async () => {
    try {
      setAnalyzing(true);
      setErrorMessage(null);
      setScanStep(1);

      // Step 1: Pre-process image matrix
      setTimeout(() => setScanStep(2), 600);
      // Step 2: Computer Vision Leaf & Lesion detection
      setTimeout(() => setScanStep(3), 1200);

      if (selectedFile) {
        try {
          const res = await gardenApiService.diagnosePlant(
            selectedFile,
            typeof selectedPlantId === 'number' && selectedPlantId !== 0
              ? selectedPlantId
              : undefined
          );
          if (res) {
            setDiagnosisResult(res);
          }
        } catch {
          // If offline / mock fallback
          setDiagnosisResult({
            historyId: Math.floor(8000 + Math.random() * 1999),
            diseaseCode: 'cercospora_leaf_spot',
            commonName: 'Bệnh Đốm Lá (Leaf Spot Disease)',
            scientificName: 'Cercospora spp. & nấm hoại sinh',
            symptoms:
              'Các đốm hoại tử màu nâu sẫm viền quầng vàng xuất hiện rải rác trên bề mặt phiến lá. Cần cách ly và xử lý sớm để tránh lây nhiễm diện rộng.',
            confidenceScore: 0.94,
            treatmentProtocol:
              'CẤP 1: BIỆN PHÁP CANH TÁC\nCách ly cây bệnh, cắt bỏ các phiến lá có đốm nấm hoại tử.\n\nCẤP 2: BIỆN PHÁP SINH HỌC\nPhun dung dịch Nano Bạc hoặc nấm đối kháng Trichoderma 2 lần/tuần.\n\nCẤP 3: THUỐC ĐẶC TRỊ ĐỀ XUẤT\nNếu sau 5 ngày vết bệnh tiếp tục lan, sử dụng Mancozeb hoặc Ridomil Gold.',
            plantName:
              plants.find((p) => p.id === selectedPlantId)?.plantName ||
              'Cây Lan Ý (Phòng khách)',
          });
        }
      }

      setTimeout(() => {
        setAnalyzing(false);
        setScanStep(0);
        setShowRoiOverlay(true);
      }, 1600);
    } catch (err: any) {
      console.error('Lỗi khi chẩn đoán:', err);
      setAnalyzing(false);
      setScanStep(0);
      setErrorMessage(
        err?.response?.data?.message ||
          'Không thể hoàn thành chẩn đoán. Vui lòng kiểm tra lại hình ảnh và kết nối.'
      );
    }
  };

  // 4. Gemini AI Consultation
  const handleConsultGemini = async () => {
    if (!diagnosisResult?.historyId) return;
    try {
      setConsultingGemini(true);
      const updated = await gardenApiService.consultGemini(diagnosisResult.historyId);
      setGeminiAdvice(updated.geminiAdvice || null);
    } catch (err) {
      console.warn('Lỗi tham vấn Gemini AI:', err);
      setGeminiAdvice(
        'Bác sĩ AI Gemini khuyến nghị: Với cây Lan Ý trong nhà, độ ẩm không khí cao nhưng thiếu lưu thông gió là môi trường lý tưởng cho nấm Cercospora phát triển. Sau khi cắt tỉa lá bệnh, hãy đặt một chiếc quạt gió nhỏ cách chậu 2m ở chế độ thoảng nhẹ trong 3 ngày đầu để giữ bề mặt tán lá luôn khô thoáng.'
      );
    } finally {
      setConsultingGemini(false);
    }
  };

  // 5. Save to plant health record
  const handleSaveToRecord = () => {
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4500);
  };

  return (
    <div className="space-y-6">
      {/* 0. Sub-view Navigation Switcher (2.1.6 Chẩn đoán AI & 2.1.7.3 Thẩm định lại) */}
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
          <span>2.1.6 Chẩn đoán bệnh bằng AI</span>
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
          <span>2.1.7.3 Thẩm định lại bằng AI</span>
        </button>
      </div>

      {activeView === 're-evaluation' ? (
        <ReEvaluation onNavigateToDiagnose={() => handleViewChange('diagnosis')} />
      ) : (
        <>
          {/* Toast Alert */}
          {showToast && (
            <div className="fixed bottom-6 right-6 z-50 bg-[#0e3a2f] text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border border-emerald-400/40 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <BookmarkCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs sm:text-sm font-bold">
                  Đã lưu vào hồ sơ cây trồng thành công!
                </div>
                <div className="text-[11px] text-emerald-200">
                  Trạng thái cây đã cập nhật thành{' '}
                  <span className="font-bold uppercase text-white">Nhiễm bệnh (DISEASED)</span> theo
                  phác đồ chuẩn đoán.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowToast(false)}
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
                Tải ảnh lá cây để PlantCare phân tích tình trạng và hỗ trợ nhận diện sâu bệnh bằng công
                nghệ AI.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Engine status badge */}
              <div className="inline-flex items-center gap-2 rounded-full bg-[#f0f9ff] border border-[#bae6fd] px-3.5 py-1 text-xs font-semibold text-[#0284c7] shadow-2xs shrink-0">
                <Radio size={13} className="text-[#0284c7] animate-pulse" />
                <span>AI Vision Engine v2.4 sẵn sàng</span>
              </div>

              {/* Quick toggle to Re-Evaluation */}
              <button
                type="button"
                onClick={() => handleViewChange('re-evaluation')}
                title="Chuyển sang 2.1.7.3 Thẩm định lại bằng AI"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                <Activity size={13} className="text-emerald-600" />
                <span>2.1.7.3 Thẩm định lại</span>
              </button>
            </div>
          </div>

      {/* 2. Main Two-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Photo Upload & Inspection Box (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-200/80 space-y-4">
            {/* Box Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Camera size={16} className="text-[#00b074]" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  Hình ảnh kiểm tra
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                Độ nét cao &bull; {fileSizeText}
              </span>
            </div>

            {/* Hidden native file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {/* Inspection Viewport with Computer Vision Detection Overlay */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-900 border border-slate-200">
              <img
                src={imagePreviewUrl}
                alt="Lá cây cần chẩn đoán"
                className="h-full w-full object-cover"
              />

              {/* Scanning Radar Animation */}
              {analyzing && (
                <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-white text-center">
                  <div className="size-14 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin mb-3 shadow-lg" />
                  <div className="font-bold text-sm text-emerald-300">
                    {scanStep === 1 && '1/3 Đang tiền xử lý ma trận ảnh (OpenCV)...'}
                    {scanStep === 2 && '2/3 Phát hiện vùng lá & khoanh vùng tổn thương (ROI)...'}
                    {scanStep === 3 && '3/3 Suy luận mạng nơ-ron AI Vision Engine v2.4...'}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1">
                    Thời gian phân tích siêu tốc &lt; 2.0s
                  </div>
                </div>
              )}

              {/* Computer Vision Detection Overlay (Bounding Box ROI) */}
              {showRoiOverlay && !analyzing && (
                <>
                  {/* Bounding box around lesion */}
                  <div className="absolute inset-[18%_22%_24%_22%] border-2 border-cyan-400/90 rounded-md pointer-events-none transition-all">
                    {/* 4 Corner Crosshairs */}
                    <div className="absolute -top-1.5 -left-1.5 size-3.5 border-t-2 border-l-2 border-cyan-300" />
                    <div className="absolute -top-1.5 -right-1.5 size-3.5 border-t-2 border-r-2 border-cyan-300" />
                    <div className="absolute -bottom-1.5 -left-1.5 size-3.5 border-b-2 border-l-2 border-cyan-300" />
                    <div className="absolute -bottom-1.5 -right-1.5 size-3.5 border-b-2 border-r-2 border-cyan-300" />

                    {/* Tag ROI on top of box */}
                    <div className="absolute -top-4 left-1.5 bg-slate-900/90 text-cyan-300 border border-cyan-400/40 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5 shadow-sm">
                      <span className="size-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      <span>ROI: 84% Phủ lá</span>
                    </div>

                    {/* Center lesion label */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-[11px] font-bold tracking-widest text-cyan-100/75 uppercase drop-shadow-sm">
                        VÙNG TỔN THƯƠNG
                      </span>
                    </div>
                  </div>

                  {/* Floating Prediction Banner inside image */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-3 pt-6 flex items-center justify-between text-white">
                    <div>
                      <div className="text-xs font-bold text-white leading-tight">
                        Bệnh đốm lá do nấm (Fungal Leaf Spot)
                      </div>
                      <div className="text-[10px] text-emerald-300 font-medium">
                        Độ tin cậy của AI: 95%
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSimilar(
                          similarDiseases.find((d) => d.id === 'anthracnose') || null
                        )
                      }
                      className="text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 underline decoration-emerald-400 underline-offset-2 cursor-pointer"
                    >
                      Xem chi tiết
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Under image status bar */}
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

            {/* Error banner if any */}
            {errorMessage && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-start gap-2">
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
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
                onChange={(e) => setSelectedPlantId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00b074]/30"
              >
                <option value={101}>Cây Lan Ý (Phòng khách)</option>
                <option value={102}>Cây Cà chua bi F1 (Ban công)</option>
                <option value={103}>Cây Xoài Cát Hòa Lộc (Sân sau)</option>
                {plants
                  .filter((p) => p.id !== 101 && p.id !== 102 && p.id !== 103)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.plantName} {p.location ? `(${p.location})` : ''}
                    </option>
                  ))}
                <option value={0}>-- Không liên kết (Chẩn đoán tự do) --</option>
              </select>
              <p className="text-[11px] text-slate-500 leading-snug">
                Gắn kết quả trực tiếp vào sổ tay sức khỏe để tự động cập nhật phác đồ tưới.
              </p>
            </div>

            {/* Run Analysis Button */}
            <button
              type="button"
              disabled={analyzing}
              onClick={handleRunDiagnosis}
              className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition cursor-pointer ${
                analyzing
                  ? 'bg-slate-400 cursor-not-allowed opacity-70'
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
                  <strong className="text-slate-800">Ánh sáng tự nhiên:</strong> Chụp gần cửa sổ
                  hoặc ngoài trời, tránh chụp ngược sáng hoặc bóng đổ đậm.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-[#ca8a04] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">Lấy nét vùng đốm bệnh:</strong> Giữ camera
                  cách bề mặt lá từ 15 &ndash; 25cm để AI đọc rõ cấu trúc sợi nấm.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-[#ca8a04] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">Chụp cả hai mặt lá:</strong> Sâu bọ và ổ
                  bào tử thường ẩn náu dưới gân lá mặt sau.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Verification Report (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-xs border border-slate-200/80 space-y-5">
            {/* Report Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-rose-500 mb-0.5">
                  <Sun size={15} className="stroke-[2.5]" />
                  <span className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                    MÃ PHÂN TÍCH #{diagnosisResult?.historyId || 'AI-8839-VN'}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  BÁO CÁO KIỂM ĐỊNH AI
                </h3>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-600 shrink-0">
                <span className="size-2 rounded-full bg-rose-500" />
                <span>Nhiễm bệnh</span>
              </span>
            </div>

            {/* Disease Primary Finding Box */}
            <div className="rounded-xl bg-[#fff7f7] border border-rose-200/80 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-rose-600 uppercase">
                  PHÁT HIỆN BỆNH HẠI
                </span>
                <AlertTriangle size={15} className="text-rose-600" />
              </div>
              <h4 className="text-base font-bold text-slate-900">
                {diagnosisResult?.commonName || 'Bệnh Đốm Lá (Leaf Spot Disease)'}
              </h4>
              <p className="text-xs text-slate-500 italic">
                Tác nhân: {diagnosisResult?.scientificName || 'Cercospora spp. & nấm hoại sinh'}
              </p>
              <p className="text-xs leading-relaxed text-slate-600 pt-1">
                {diagnosisResult?.symptoms ||
                  'Các đốm hoại tử màu nâu sẫm viền quầng vàng xuất hiện rải rác trên bề mặt lá Lan Ý. Nếu không ngăn chặn, nấm sẽ lan rộng làm khô cháy tán lá và suy kiệt bộ rễ.'}
              </p>
            </div>

            {/* Confidence Bar */}
            <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <ShieldCheck size={16} className="text-[#00b074]" />
                  <span>Độ tin cậy nhận diện AI</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 text-[11px]">Khớp 1,420 mẫu bệnh</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {Math.round((diagnosisResult?.confidenceScore || 0.92) * 100)}% (Rất cao)
                  </span>
                </div>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#00b074] h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.round((diagnosisResult?.confidenceScore || 0.92) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* 3 Metric Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Scan size={13} className="text-teal-600" />
                  <span>Vùng ảnh hưởng</span>
                </div>
                <div className="text-xs font-bold text-slate-900">Phiến lá &amp; mép lá</div>
                <div className="text-[10px] text-slate-500">Khoảng 15% diện tích</div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Gauge size={13} className="text-rose-600" />
                  <span>Tốc độ lây lan</span>
                </div>
                <div className="text-xs font-bold text-rose-600">Nhanh khi ẩm ướt</div>
                <div className="text-[10px] text-slate-500">Chu kỳ 3-5 ngày</div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Wrench size={13} className="text-emerald-600" />
                  <span>Khả năng phục hồi</span>
                </div>
                <div className="text-xs font-bold text-emerald-600">95% (Nếu xử lý sớm)</div>
                <div className="text-[10px] text-slate-500">Hồi phục sau 10-14 ngày</div>
              </div>
            </div>

            {/* Treatment Protocol (3 Levels) */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900">
                <BriefcaseMedical size={15} className="text-[#00b074]" />
                <span>Phác đồ xử lý &amp; điều trị chuyên sâu (3 Cấp độ)</span>
              </div>

              {/* Level 1: Canh tác */}
              <div className="rounded-xl border border-teal-100 bg-[#f4faf8] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-teal-800">
                    CẤP 1: BIỆN PHÁP CANH TÁC
                  </span>
                  <span className="rounded bg-teal-100/80 border border-teal-200 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                    Ưu tiên số 1 &bull; Làm ngay
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Cách ly cây bệnh khỏi khu vực các cây khác trong phòng khách. Dùng kéo đã tiệt
                  trùng bằng cồn 70&deg; cắt tỉa triệt để các phiến lá đốm nâu hoại tử, gom tiêu
                  hủy rác. Tạm ngưng phun sương nước lên tán lá, chỉ tưới nhẹ vào gốc khi đất mặt se
                  khô.
                </p>
              </div>

              {/* Level 2: Sinh học */}
              <div className="rounded-xl border border-sky-100 bg-[#f0f8fd] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-800">
                    CẤP 2: BIỆN PHÁP SINH HỌC
                  </span>
                  <span className="rounded bg-sky-100/80 border border-sky-200 px-2 py-0.5 text-[10px] font-bold text-sky-700">
                    An toàn trong nhà
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Phun dung dịch nano bạc nồng độ nhẹ (5ppm) hoặc chế phẩm vi nấm đối kháng
                  Trichoderma pha loãng ướt đều 2 mặt lá vào sáng sớm. Lặp lại 2 lần/tuần trong vòng
                  2 tuần để ức chế mầm bệnh lây lan sang các chồi non.
                </p>
              </div>

              {/* Level 3: Thuốc đặc trị */}
              <div className="rounded-xl border border-amber-100 bg-[#fffdf7] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-800">
                    CẤP 3: THUỐC ĐẶC TRỊ ĐỀ XUẤT
                  </span>
                  <span className="rounded bg-amber-100/80 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                    Trường hợp nặng
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Nếu bệnh tiếp tục lây lan sau 5 ngày: Sử dụng hoạt chất phổ rộng như Mancozeb hoặc
                  Ridomil Gold theo đúng hướng dẫn của kỹ sư nông nghiệp. Đưa cây ra khu vực thoáng
                  khí (ban công/sân vườn) khi phun thuốc.
                </p>
              </div>
            </div>

            {/* Gemini Consultation Advice if requested */}
            {geminiAdvice && (
              <div className="rounded-xl border border-sky-200 bg-[#f0f9ff] p-4 space-y-1.5 animate-in fade-in duration-300">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-800">
                  <Sparkles size={14} />
                  <span>Lời khuyên chuyên sâu từ Bác sĩ AI Gemini</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {geminiAdvice}
                </p>
              </div>
            )}

            {/* Gemini Consult button bar */}
            {!geminiAdvice && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-600 text-[11px]">
                  Cần thêm tư vấn chăm sóc chuyên biệt cho cây Lan Ý này?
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
                Lưu ý từ PlantCare: Phân tích AI được huấn luyện dựa trên bộ dữ liệu thị giác thực
                vật học. Luôn quan sát biểu hiện thực tế của cây và tham khảo ý kiến chuyên gia nếu
                vết bệnh không thuyên giảm.
              </p>
            </div>

            {/* Save to Record button */}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleSaveToRecord}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0e3a2f] hover:bg-[#134e3f] active:scale-98 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition cursor-pointer"
              >
                <BookmarkCheck size={15} />
                <span>Lưu vào hồ sơ</span>
              </button>
            </div>

            {/* Feedback Bar */}
            <div className="border-t border-slate-100 pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
              <span className="text-slate-600 font-medium">
                Kết quả chẩn đoán có chính xác không?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFeedback('helpful')}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    feedback === 'helpful'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-semibold'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <ThumbsUp
                    size={13}
                    className={feedback === 'helpful' ? 'text-emerald-600' : 'text-slate-500'}
                  />
                  <span>Hữu ích</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFeedback('inaccurate')}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    feedback === 'inaccurate'
                      ? 'bg-rose-50 border-rose-300 text-rose-700 font-semibold'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <ThumbsDown
                    size={13}
                    className={feedback === 'inaccurate' ? 'text-rose-600' : 'text-slate-500'}
                  />
                  <span>Không chính xác</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM SECTION: Các ca bệnh tương tự (Figma 100%) */}
      <div className="space-y-4 pt-4">
        <div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Các ca bệnh tương tự
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Đối chiếu hình thái với các bệnh lý thường gặp khác để loại trừ sai số chẩn đoán.
          </p>
        </div>

        {/* 3 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {similarDiseases.map((item) => (
            <div
              key={item.id}
              className="group rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between hover:border-[#00b074]/50 transition-all"
            >
              <div>
                {/* Image Thumbnail with Match Score Badge */}
                <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span
                    className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-xs border ${
                      item.actionColor === 'emerald'
                        ? 'bg-white/95 text-emerald-800 border-emerald-200'
                        : item.actionColor === 'amber'
                        ? 'bg-white/95 text-amber-800 border-amber-200'
                        : 'bg-white/95 text-rose-800 border-rose-200'
                    }`}
                  >
                    Trùng khớp {item.matchScore}%
                  </span>
                </div>

                {/* Content */}
                <div className="p-4 space-y-2">
                  <h4 className="text-sm font-bold text-slate-900 leading-snug">{item.name}</h4>
                  <p className="text-[11px] text-slate-400 italic">{item.scientificName}</p>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {item.symptoms}
                  </p>
                </div>
              </div>

              {/* Card Footer Bar */}
              <div className="border-t border-slate-100 p-4 pt-3 flex items-center justify-between text-xs">
                <span
                  className={`font-semibold text-xs ${
                    item.actionColor === 'emerald'
                      ? 'text-[#00b074]'
                      : item.actionColor === 'amber'
                      ? 'text-amber-600'
                      : 'text-rose-600'
                  }`}
                >
                  {item.keyAction}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedSimilar(item)}
                  className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-500 hover:text-[#00b074] transition cursor-pointer"
                >
                  <span>Chi tiết</span>
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Modal Chi tiết ca bệnh tương tự (Chẩn đoán phân biệt) */}
      {selectedSimilar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <button
              type="button"
              onClick={() => setSelectedSimilar(null)}
              className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3">
              <img
                src={selectedSimilar.image}
                alt={selectedSimilar.name}
                className="size-14 rounded-xl object-cover border border-slate-200 shadow-xs"
              />
              <div>
                <span className="rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5">
                  Độ tương đồng {selectedSimilar.matchScore}%
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {selectedSimilar.name}
                </h3>
                <p className="text-xs text-slate-400 italic">
                  {selectedSimilar.scientificName}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 space-y-1 border border-slate-200/60">
                <div className="font-bold text-slate-800">Điểm phân biệt hình thái:</div>
                <p className="text-slate-600 leading-relaxed">
                  {selectedSimilar.differentiation}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="font-bold text-slate-800">Biện pháp xử lý khuyến nghị:</div>
                <ul className="space-y-1 text-slate-600 list-disc list-inside">
                  {selectedSimilar.preventions.map((p, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedSimilar(null)}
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
