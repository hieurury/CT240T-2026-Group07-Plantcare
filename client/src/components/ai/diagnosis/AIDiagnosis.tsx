import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanEye,
  UploadCloud,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Info,
  BookmarkCheck,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  ThumbsDown,
  X,
  ChevronRight,
  Clock,
  Activity,
} from 'lucide-react';
import { mockDiseases } from '../../../data/mockDiseases';
import type { DiagnosisRecord } from '../../../types/ai-diagnosis';

export interface AIDiagnosisProps {
  initialImage?: string | null;
  initialPlantId?: number;
  onSaveToPlant?: (record: DiagnosisRecord) => void;
  onDiagnosisComplete?: (record: DiagnosisRecord) => void;
  onNavigateToReEvaluation?: () => void;
  className?: string;
}

export default function AIDiagnosis({
  initialImage = 'https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&w=800&q=80',
  initialPlantId = 22,
  onSaveToPlant,
  onDiagnosisComplete,
  onNavigateToReEvaluation,
  className = '',
}: AIDiagnosisProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(initialImage);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0); // 0, 1, 2, 3
  const [result, setResult] = useState<DiagnosisRecord | null>(null);
  const [selectedPlantId, setSelectedPlantId] = useState<number>(initialPlantId);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [sampleKey, setSampleKey] = useState<string>('late_blight');

  const samplePlants = [
    { id: 22, name: 'Cây Cà chua bi F1 (Ban công)', type: 'Cà chua' },
    { id: 15, name: 'Cây Xoài Cát Hòa Lộc', type: 'Xoài' },
    { id: 8, name: 'Lan Ý để bàn', type: 'Lan Ý' },
    { id: 44, name: 'Lúa ST25 Ruộng 3', type: 'Lúa' },
    { id: 0, name: 'Chẩn đoán tự do (Chưa có trong vườn)', type: 'Khác' },
  ];

  const handleStartScan = () => {
    if (!selectedImage) return;
    setIsScanning(true);
    setResult(null);
    setShowSavedToast(false);
    setScanStep(1);

    setTimeout(() => setScanStep(2), 700);
    setTimeout(() => setScanStep(3), 1400);

    setTimeout(() => {
      setIsScanning(false);
      const chosenDisease = mockDiseases[sampleKey] || mockDiseases.late_blight;
      const isLateBlight = chosenDisease.diseaseCode === 'late_blight';

      const diagRecord: DiagnosisRecord = {
        id: Math.floor(10000 + Math.random() * 90000),
        diagnosisCode: `#CD-${Math.floor(10000 + Math.random() * 90000)}`,
        imageUrl: selectedImage,
        plantId: selectedPlantId !== 0 ? selectedPlantId : undefined,
        plantName: samplePlants.find((p) => p.id === selectedPlantId)?.name,
        userId: 101,
        userName: 'Trần Tường Vy',
        location: 'Ninh Kiều, Cần Thơ',
        leafDetected: true,
        confidenceScore: isLateBlight ? 94.25 : 88.5,
        isLowConfidence: false,
        disease: chosenDisease,
        top3Predictions: [
          {
            label: chosenDisease.diseaseCode,
            commonName: chosenDisease.commonName,
            confidence: isLateBlight ? 94.25 : 88.5,
          },
          {
            label: 'early_blight',
            commonName: 'Bệnh đốm vòng',
            confidence: isLateBlight ? 4.15 : 8.2,
          },
          {
            label: 'healthy',
            commonName: 'Cây khỏe mạnh',
            confidence: isLateBlight ? 1.6 : 3.3,
          },
        ],
        status: 'VERIFIED',
        createdAt: 'Hôm nay, 14:15',
        inferenceTimeMs: 142,
        modelVersion: 'PlantNet-VN v2.3',
        suggestedCarePlan: 'Tạo lịch nhắc phun dung dịch sinh học định kỳ 3 ngày/lần trong vòng 2 tuần.',
      };

      setResult(diagRecord);
      if (onDiagnosisComplete) {
        onDiagnosisComplete(diagRecord);
      }
    }, 2100);
  };

  const handleSaveToPlant = () => {
    setShowSavedToast(true);
    if (result && onSaveToPlant) {
      onSaveToPlant(result);
    }
    setTimeout(() => setShowSavedToast(false), 4000);
  };

  const handleSendFeedback = () => {
    setFeedbackSent(true);
    setTimeout(() => {
      setShowFeedbackModal(false);
      setFeedbackSent(false);
      setFeedbackNote('');
    }, 1500);
  };

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Toast Alert */}
      {showSavedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border border-emerald-500/40 animate-bounce">
          <BookmarkCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <div className="text-sm font-semibold">Đã lưu vào hồ sơ cây trồng!</div>
            <div className="text-xs text-slate-300">
              Trạng thái cây đã cập nhật thành{' '}
              <span className="text-rose-400 font-bold uppercase">
                Nhiễm bệnh (DISEASED)
              </span>{' '}
              theo quy tắc BR-28.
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
              <span>UC-USER-07 &bull; Computer Vision AI &bull; ONNX Inference Engine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              2.1.6 Bác sĩ cây trồng &bull; Chẩn đoán bệnh bằng AI
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Tải lên hình ảnh lá cây bị tổn thương. Hệ thống AI quét nhận diện mầm bệnh tức thì,
              đo lường độ tin cậy và đề xuất phác đồ điều trị 3 bước ưu tiên sinh học.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onNavigateToReEvaluation ? (
              <button
                onClick={onNavigateToReEvaluation}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
              >
                <Activity className="w-4 h-4 text-emerald-600" />
                <span>2.1.7.3 Thẩm định lại bằng AI</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            ) : (
              <Link
                to="/re-evaluation"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
              >
                <Activity className="w-4 h-4 text-emerald-600" />
                <span>2.1.7.3 Thẩm định lại bằng AI</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* MAIN DIAGNOSIS INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: UPLOAD & CONFIGURATION (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-600" />
                <span>1. Tải ảnh lá cây kiểm tra</span>
              </h2>
              <span className="text-xs font-medium text-slate-600">Chuẩn BR-25 (&le;10MB)</span>
            </div>

            {/* Upload preview area */}
            <div className="relative group rounded-2xl border-2 border-dashed border-slate-300 hover:border-emerald-500 transition-colors overflow-hidden bg-slate-50">
              {selectedImage ? (
                <div className="relative aspect-4/3 w-full">
                  <img
                    src={selectedImage}
                    alt="Lá cây cần chẩn đoán"
                    className="w-full h-full object-cover"
                  />
                  {/* Overlay scanning effect */}
                  {isScanning && (
                    <div className="absolute inset-0 bg-emerald-950/40 flex flex-col items-center justify-center p-6 text-white backdrop-blur-xs">
                      <div className="w-16 h-16 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin mb-4" />
                      <div className="font-bold text-base tracking-wide text-emerald-300">
                        {scanStep === 1 && 'Đang tiền xử lý ma trận ảnh (OpenCV)...'}
                        {scanStep === 2 && 'Kiểm tra phát hiện vùng lá (Leaf Detection)...'}
                        {scanStep === 3 && 'Suy luận mạng nơ-ron (PlantNet-VN v2.3)...'}
                      </div>
                      <div className="text-xs text-slate-200 mt-1">
                        Thời gian suy luận tiêu chuẩn &lt; 2.5s (BR-40)
                      </div>
                    </div>
                  )}

                  {!isScanning && (
                    <div className="absolute bottom-3 right-3 flex items-center gap-2">
                      <button
                        onClick={() => setSelectedImage(null)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-black/70 hover:bg-black text-white backdrop-blur-md transition-colors"
                      >
                        Đổi ảnh khác
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                    <UploadCloud className="w-7 h-7 stroke-[2.2]" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">
                      Kéo thả ảnh lá cây hoặc bấm để chọn tệp
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Hỗ trợ định dạng JPG, PNG, WEBP dung lượng tối đa 10MB
                    </div>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = URL.createObjectURL(file);
                        setSelectedImage(url);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Quick Sample Selector */}
            <div>
              <div className="text-xs font-semibold text-slate-600 mb-2">
                Hoặc chọn nhanh ảnh mẫu có sẵn:
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    key: 'late_blight',
                    name: 'Mốc sương (Cà chua)',
                    img: 'https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&w=300&q=80',
                  },
                  {
                    key: 'powdery_mildew',
                    name: 'Phấn trắng (Hoa hồng)',
                    img: 'https://images.unsplash.com/photo-1599687351724-dfa3c4ff81b1?auto=format&fit=crop&w=300&q=80',
                  },
                  {
                    key: 'anthracnose',
                    name: 'Thán thư (Xoài)',
                    img: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=300&q=80',
                  },
                ].map((sample) => (
                  <button
                    key={sample.key}
                    type="button"
                    onClick={() => {
                      setSelectedImage(sample.img);
                      setSampleKey(sample.key);
                    }}
                    className={`p-2 rounded-xl border text-left text-xs transition-all flex flex-col gap-1.5 ${
                      sampleKey === sample.key
                        ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <img
                      src={sample.img}
                      alt={sample.name}
                      className="w-full h-12 rounded-lg object-cover"
                    />
                    <span className="font-semibold text-slate-800 line-clamp-1">
                      {sample.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Link to Garden Plant */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                2. Liên kết cây trong vườn (Tùy chọn)
              </label>
              <select
                value={selectedPlantId}
                onChange={(e) => setSelectedPlantId(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium text-slate-800"
              >
                {samplePlants.map((plant) => (
                  <option key={plant.id} value={plant.id}>
                    {plant.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-600">
                Khi lưu kết quả, hồ sơ cây sẽ tự động gắn bệnh án và cập nhật trạng thái sức khỏe.
              </p>
            </div>

            {/* Scan Action Button */}
            <button
              onClick={handleStartScan}
              disabled={isScanning || !selectedImage}
              className={`w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all ${
                isScanning || !selectedImage
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 hover:shadow-md'
              }`}
            >
              <ScanEye className="w-5 h-5 stroke-[2.2]" />
              <span>{isScanning ? 'Đang phân tích AI...' : 'Bắt đầu chẩn đoán bằng AI'}</span>
            </button>

            {/* Photography Guide Card */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2.5 text-xs text-slate-600">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-emerald-600" />
                <span>Mẹo chụp ảnh đạt chuẩn AI</span>
              </div>
              <ul className="space-y-1.5 list-disc list-inside text-slate-600 leading-relaxed">
                <li>Chụp cận cảnh vết đốm tổn thương trên bề mặt lá cây.</li>
                <li>Đảm bảo đủ ánh sáng tự nhiên, không bị chói lóa hay bóng râm đậm.</li>
                <li>Giữ chắc điện thoại để ảnh không bị mờ rung nét.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: AI DIAGNOSIS RESULTS VIEW (7 COLS) */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="space-y-6">
              {/* MAIN RESULT CARD */}
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs space-y-6">
                {/* Header status bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                      {result.diagnosisCode}
                    </span>
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Nhận diện lá thành công
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 flex items-center gap-2 font-medium">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Suy luận: {result.inferenceTimeMs}ms &bull; {result.modelVersion}</span>
                  </div>
                </div>

                {/* Primary Disease Identified */}
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Kết quả phát hiện bệnh
                      </div>
                      <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                        {result.disease.commonName}
                      </h3>
                      <div className="text-sm font-medium italic text-slate-500">
                        Danh pháp: {result.disease.scientificName}
                      </div>
                    </div>

                    {/* Severity Badge */}
                    <div className="flex flex-col items-end">
                      <span className="text-xs text-slate-600 font-semibold mb-1">Mức độ nguy hiểm:</span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          result.disease.severityLevel === 'CRITICAL'
                            ? 'bg-rose-100 text-rose-800 ring-1 ring-rose-300'
                            : result.disease.severityLevel === 'HIGH'
                            ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
                            : 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                        }`}
                      >
                        {result.disease.severityLevel === 'CRITICAL'
                          ? 'Cực kỳ nguy cấp (Cần xử lý ngay)'
                          : result.disease.severityLevel === 'HIGH'
                          ? 'Mức độ cao'
                          : 'Trung bình / Nhẹ'}
                      </span>
                    </div>
                  </div>

                  {/* Confidence Gauge Bar */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">
                        Độ tin cậy của mô hình AI:
                      </span>
                      <span className="font-extrabold text-emerald-700 text-sm">
                        {result.confidenceScore}% (Độ tin cậy cao)
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all duration-700"
                        style={{ width: `${result.confidenceScore}%` }}
                      />
                    </div>
                    {/* Low confidence alert if < 50% according to BR-26 */}
                    {result.confidenceScore < 50 && (
                      <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 p-2 rounded-xl mt-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>BR-26: Kết quả có độ tin cậy thấp, đề nghị tham khảo thêm ý kiến chuyên gia.</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* IMAGE COMPARISON (USER PHOTO VS CATALOG SAMPLE) */}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
                    Đối chiếu hình ảnh thực tế &bull; Cẩm nang bệnh
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-700">Ảnh bạn tải lên:</div>
                      <div className="aspect-4/3 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                        <img
                          src={result.imageUrl}
                          alt="Ảnh người dùng"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-700">Ảnh mẫu bệnh chuẩn:</div>
                      <div className="aspect-4/3 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                        <img
                          src={result.disease.sampleImageUrl}
                          alt="Ảnh mẫu bệnh"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Symptoms description */}
                <div className="space-y-1.5 text-xs text-slate-700">
                  <div className="font-bold text-slate-900">Mô tả triệu chứng bệnh học:</div>
                  <p className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 leading-relaxed text-slate-600">
                    {result.disease.symptoms}
                  </p>
                </div>

                {/* 3-STEP TREATMENT PROTOCOL (BR-27 MANDATORY STANDARD) */}
                <div className="space-y-3.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-emerald-600" />
                      <span>Phác đồ điều trị 3 bước chuẩn hóa (BR-27)</span>
                    </h4>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                      Ưu tiên Sinh học &amp; Hữu cơ
                    </span>
                  </div>

                  <div className="space-y-3">
                    {/* Bước 1 */}
                    <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 space-y-1">
                      <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-[11px] font-black">
                          1
                        </span>
                        <span>BƯỚC 1: BIỆN PHÁP CƠ HỌC &amp; CÁCH LY KHẨN CẤP</span>
                      </div>
                      <p className="text-xs text-amber-800/90 pl-6 leading-relaxed">
                        {result.disease.treatmentProtocol.step1Mechanical}
                      </p>
                    </div>

                    {/* Bước 2 */}
                    <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 space-y-1">
                      <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-900 flex items-center justify-center text-[11px] font-black">
                          2
                        </span>
                        <span>BƯỚC 2: GIẢI PHÁP SINH HỌC &amp; CANH TÁC HỮU CƠ (ƯU TIÊN)</span>
                      </div>
                      <p className="text-xs text-emerald-800/90 pl-6 leading-relaxed">
                        {result.disease.treatmentProtocol.step2Biological}
                      </p>
                    </div>

                    {/* Bước 3 */}
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-1">
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center text-[11px] font-black">
                          3
                        </span>
                        <span>BƯỚC 3: HÓA CHẤT ĐẶC TRỊ (KHI BỆNH LAN RỘNG &gt; 50%)</span>
                      </div>
                      <p className="text-xs text-slate-600 pl-6 leading-relaxed">
                        {result.disease.treatmentProtocol.step3Chemical}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Top 3 Predictions Table */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-700 mb-2">
                    Phân bố xác suất Top 3 mầm bệnh phát hiện:
                  </div>
                  <div className="space-y-2">
                    {result.top3Predictions.map((pred, i) => (
                      <div
                        key={pred.label}
                        className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 border border-slate-100"
                      >
                        <span className="font-semibold text-slate-800">
                          {i + 1}. {pred.commonName}
                        </span>
                        <span className="font-mono font-bold text-slate-600">
                          {pred.confidence}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ACTION BUTTONS */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleSaveToPlant}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-200 transition-all"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                      <span>Lưu vào hồ sơ cây trồng (BR-28)</span>
                    </button>

                    <button
                      onClick={() => setShowFeedbackModal(true)}
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                      title="Báo cáo kết quả sai để đưa vào tập retraining"
                    >
                      <ThumbsDown className="w-4 h-4 text-slate-400" />
                      <span>Báo kết quả sai</span>
                    </button>
                  </div>

                  {onNavigateToReEvaluation ? (
                    <button
                      onClick={onNavigateToReEvaluation}
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-colors"
                    >
                      <span>Theo dõi tiến độ &bull; Thẩm định lại AI</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <Link
                      to="/re-evaluation"
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-colors"
                    >
                      <span>Theo dõi tiến độ &bull; Thẩm định lại AI</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* EMPTY PLACEHOLDER STATE */
            <div className="bg-white rounded-3xl p-12 border border-slate-200/80 shadow-xs text-center flex flex-col items-center justify-center min-h-[480px] space-y-4">
              <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner">
                <ScanEye className="w-10 h-10 stroke-[1.8]" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h3 className="text-lg font-bold text-slate-900">
                  Chưa có kết quả chẩn đoán
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Vui lòng tải lên ảnh lá cây ở cột bên trái và bấm nút{' '}
                  <span className="font-semibold text-emerald-600">
                    &quot;Bắt đầu chẩn đoán bằng AI&quot;
                  </span>{' '}
                  để nhận diện bệnh và hướng dẫn điều trị tức thì.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FEEDBACK MODAL (HUMAN-IN-THE-LOOP USER FEEDBACK) */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="font-bold text-base text-slate-900 flex items-center gap-2">
                <ThumbsDown className="w-4 h-4 text-rose-500" />
                <span>Báo cáo kết quả chẩn đoán chưa đúng</span>
              </div>
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Ý kiến đóng góp của bạn sẽ được gửi tới đội ngũ chuyên gia nông nghiệp (Admin)
              để thẩm định lại và đưa hình ảnh vào tập dữ liệu huấn luyện cải tiến mô hình.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                Mô tả triệu chứng thực tế bạn nhận thấy:
              </label>
              <textarea
                rows={3}
                value={feedbackNote}
                onChange={(e) => setFeedbackNote(e.target.value)}
                placeholder="Ví dụ: Lá cây có tơ nấm màu phấn hồng, giống bệnh nấm hồng hơn là mốc sương..."
                className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 placeholder:text-slate-400"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleSendFeedback}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
              >
                {feedbackSent ? 'Đã gửi phản hồi!' : 'Gửi phản hồi cho chuyên gia'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
