import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronRight,
  Info,
  Lightbulb,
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
  UploadCloud,
  Sprout,
  Clock,
  Send,
} from 'lucide-react';
import {
  gardenApiService,
  type PlantDTO,
  type DiagnosisResponseDTO,
  type AIDiagnosisHistoryItemDTO,
  normalizeImageUrl,
} from '../../../services/gardenService';
import { getErrorMessage } from '../../../services/apiClient';
import ReEvaluation from '../../ai/re-evaluation/ReEvaluation';
import CarePayloadPanel, { DiagnosisWarningBanner } from './CarePayloadPanel';
import AiConsultAdviceCard from './AiConsultAdviceCard';

// Image assets for differential comparison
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

interface ProtocolLevel {
  title: string;
  badge: string;
  color: 'teal' | 'sky' | 'amber' | 'emerald';
  content: string;
}

/**
 * Trích xuất và phân loại phác đồ điều trị thành các cấp độ trực quan
 */
function parseTreatmentProtocol(protocol?: string): ProtocolLevel[] {
  if (!protocol || !protocol.trim()) {
    return [];
  }

  // Tách theo Bước 1, Bước 2, Bước 3 hoặc CẤP 1, CẤP 2, CẤP 3 nếu có
  const stepRegex = /(?:Bước|CẤP)\s*(\d+)[\s:]*([^\n:]*)[:\n]([\s\S]*?)(?=(?:Bước|CẤP)\s*\d+|$)/gi;
  const sections: ProtocolLevel[] = [];
  let match: RegExpExecArray | null;

  while ((match = stepRegex.exec(protocol)) !== null) {
    const num = match[1];
    const subTitle = match[2]?.trim();
    const content = match[3]?.trim();
    const isHealthyContext =
      protocol.toLowerCase().includes('khỏe mạnh') ||
      protocol.toLowerCase().includes('cây phát triển tốt') ||
      subTitle?.toLowerCase().includes('ánh sáng') ||
      subTitle?.toLowerCase().includes('nước') ||
      subTitle?.toLowerCase().includes('dinh dưỡng');

    const color: 'teal' | 'sky' | 'amber' | 'emerald' = isHealthyContext
      ? num === '1'
        ? 'teal'
        : num === '2'
        ? 'sky'
        : 'emerald'
      : num === '1'
      ? 'teal'
      : num === '2'
      ? 'sky'
      : 'amber';

    const badge = isHealthyContext
      ? num === '1'
        ? 'Vị trí & Ánh sáng'
        : num === '2'
        ? 'Chế độ tưới nước'
        : 'Dinh dưỡng & Vệ sinh'
      : num === '1'
      ? 'Ưu tiên số 1 • Làm ngay'
      : num === '2'
      ? 'Biện pháp sinh học'
      : 'Thuốc đặc trị khi cần';

    const fullTitle = subTitle
      ? `BƯỚC ${num}: ${subTitle.toUpperCase()}`
      : `BƯỚC ${num}: HƯỚNG DẪN XỬ LÝ`;

    sections.push({
      title: fullTitle,
      badge,
      color,
      content,
    });
  }

  if (sections.length > 0) {
    return sections;
  }

  // Nếu cây khỏe mạnh (dạng đoạn văn đơn)
  if (
    protocol.toLowerCase().includes('khỏe mạnh') ||
    protocol.toLowerCase().includes('cây phát triển tốt') ||
    protocol.toLowerCase().includes('duy trì chế độ')
  ) {
    return [
      {
        title: 'CHẾ ĐỘ CHĂM SÓC & PHÒNG NGỪA',
        badge: 'Cây phát triển tốt',
        color: 'emerald',
        content: protocol,
      },
    ];
  }

  // Fallback nếu chia đoạn
  const paragraphs = protocol.split(/\n\n+/).filter((p) => p.trim().length > 0);
  if (paragraphs.length >= 2) {
    return paragraphs.map((p, idx) => ({
      title: `CẤP ${idx + 1}: BIỆN PHÁP ${
        idx === 0 ? 'CANH TÁC' : idx === 1 ? 'SINH HỌC' : 'ĐẶC TRỊ'
      }`,
      badge: idx === 0 ? 'Ưu tiên số 1' : idx === 1 ? 'Khuyến nghị' : 'Khi cần',
      color: idx === 0 ? 'teal' : idx === 1 ? 'sky' : 'amber',
      content: p.trim(),
    }));
  }

  return [
    {
      title: 'HƯỚNG DẪN XỬ LÝ & ĐIỀU TRỊ',
      badge: 'Khuyến cáo chuyên môn',
      color: 'teal',
      content: protocol,
    },
  ];
}

export const AiDiagnosisView: React.FC = () => {
  const navigate = useNavigate();
  // 0. Sub-view state: Chẩn đoán AI vs Thẩm định lại sau điều trị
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

  // 1. Data state - Lấy dữ liệu thực từ Vườn cây của tôi
  const [plants, setPlants] = useState<PlantDTO[]>([]);
  const [loadingPlants, setLoadingPlants] = useState<boolean>(true);
  const [selectedPlantId, setSelectedPlantId] = useState<number | string>('');
  const ANGLE_SLOTS = [
    { key: 'front', label: 'Ảnh 1', hint: 'Gợi ý: mặt trước lá' },
    { key: 'back', label: 'Ảnh 2', hint: 'Gợi ý: mặt sau lá' },
    { key: 'stem', label: 'Ảnh 3', hint: 'Gợi ý: thân / góc khác' },
  ] as const;
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [fileSizeText, setFileSizeText] = useState<string>('');
  const [imageSource, setImageSource] = useState<'none' | 'plant' | 'upload'>('none');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [angleFiles, setAngleFiles] = useState<(File | null)[]>([null, null, null]);
  const [anglePreviews, setAnglePreviews] = useState<string[]>(['', '', '']);
  const [activeAngleSlot, setActiveAngleSlot] = useState<number>(0);

  // 2. Scan & Diagnosis State
  const [analyzing, setAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState<number>(0);
  const [showRoiOverlay, setShowRoiOverlay] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 3. Diagnosis Result - Bắt đầu là null
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResponseDTO | null>(null);

  // 4. History list
  const [historyList, setHistoryList] = useState<AIDiagnosisHistoryItemDTO[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);

  // 5. Action & Feedback states
  const [feedback, setFeedback] = useState<'helpful' | 'inaccurate' | null>(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState<boolean>(false);
  const [feedbackType, setFeedbackType] = useState<
    'INCORRECT_DISEASE' | 'WRONG_PLANT_TYPE' | 'UNCLEAR_IMAGE' | 'TREATMENT_INEFFECTIVE' | 'OTHER'
  >('INCORRECT_DISEASE');
  const [feedbackComment, setFeedbackComment] = useState<string>('');
  const [submittingFeedback, setSubmittingFeedback] = useState<boolean>(false);

  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastContent, setToastContent] = useState<{ title: string; desc: string }>({
    title: '',
    desc: '',
  });

  const [consultingGemini, setConsultingGemini] = useState<boolean>(false);
  const [geminiAdvice, setGeminiAdvice] = useState<string | null>(null);
  const [aiConsult, setAiConsult] = useState<DiagnosisResponseDTO['aiConsult'] | null>(null);
  const [consultError, setConsultError] = useState<string | null>(null);
  const [isSavingRecord, setIsSavingRecord] = useState<boolean>(false);
  const [linkPlantModalOpen, setLinkPlantModalOpen] = useState<boolean>(false);
  const [chosenPlantIdToLink, setChosenPlantIdToLink] = useState<number | ''>('');

  // 6. Differential diagnosis & Prediction detail modal
  const [selectedSimilar, setSelectedSimilar] = useState<SimilarDisease | null>(null);
  const [detailModalDisease, setDetailModalDisease] = useState<any | null>(null);
  const [loadingDiseaseDetail, setLoadingDiseaseDetail] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const autoDiagnosedRef = useRef<boolean>(false);
  const pendingAngleSlotRef = useRef<number>(-1);

  // 3 similar diseases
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

  // 1. Tải danh sách cây THỰC TẾ từ Vườn cây của tôi
  useEffect(() => {
    let isMounted = true;
    const fetchUserGardenPlants = async () => {
      try {
        setLoadingPlants(true);
        const userPlants = await gardenApiService.getUserPlants();
        if (!isMounted) return;

        if (Array.isArray(userPlants) && userPlants.length > 0) {
          setPlants(userPlants);

          // Nếu có param plantId trên URL
          const plantIdParam = searchParams.get('plantId');
          if (plantIdParam && userPlants.some((p) => String(p.id) === plantIdParam)) {
            setSelectedPlantId(Number(plantIdParam));
          } else {
            // Mặc định chọn cây đầu tiên trong vườn của người dùng
            setSelectedPlantId(userPlants[0].id);
          }
        } else {
          setPlants([]);
          setSelectedPlantId('0');
        }
      } catch (err) {
        console.warn('Lỗi khi tải dữ liệu cây từ Vườn cây của tôi:', err);
        if (isMounted) {
          setPlants([]);
          setSelectedPlantId('0');
        }
      } finally {
        if (isMounted) {
          setLoadingPlants(false);
        }
      }
    };

    fetchUserGardenPlants();

    const fetchHistory = async () => {
      try {
        setLoadingHistory(true);
        const historyRes = await gardenApiService.getDiagnosisHistory(0, 6);
        if (isMounted && historyRes && Array.isArray(historyRes.content)) {
          setHistoryList(historyRes.content);
        }
      } catch (err) {
        console.warn('Không thể tải lịch sử chẩn đoán:', err);
      } finally {
        if (isMounted) setLoadingHistory(false);
      }
    };
    fetchHistory();

    const handlePlantAdded = () => {
      fetchUserGardenPlants();
    };

    window.addEventListener('garden:plant-added', handlePlantAdded);
    return () => {
      isMounted = false;
      window.removeEventListener('garden:plant-added', handlePlantAdded);
    };
  }, []);

  // Đồng bộ selectedPlantId khi query param plantId trên URL thay đổi
  useEffect(() => {
    const plantIdParam = searchParams.get('plantId');
    if (plantIdParam && plants.length > 0 && plants.some((p) => String(p.id) === plantIdParam)) {
      setSelectedPlantId(Number(plantIdParam));
    }
  }, [searchParams, plants]);

  // 1.1 Tự động kích hoạt Chẩn đoán nhanh khi nhận được cờ quick=true từ "Hồ sơ cây trồng"
  useEffect(() => {
    if (loadingPlants) return;
    if (searchParams.get('quick') !== 'true') return;

    const plantIdParam = searchParams.get('plantId');
    const targetPlant = plantIdParam
      ? plants.find((p) => String(p.id) === plantIdParam)
      : plants[0];

    if (!targetPlant) return;

    if (autoDiagnosedRef.current) return;
    autoDiagnosedRef.current = true;

    // Xóa cờ quick khỏi URL để không kích hoạt lặp lại khi re-render
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('quick');
    setSearchParams(newParams, { replace: true });

    if (!targetPlant.imageUrl || !targetPlant.imageUrl.trim()) {
      setErrorMessage(
        `Cây "${targetPlant.plantName}" chưa có hình ảnh mẫu trong vườn. Vui lòng tải lên ảnh chụp lá cây để bắt đầu chẩn đoán.`
      );
      pendingAngleSlotRef.current = -1;
      fileInputRef.current?.click();
      return;
    }

    const targetImageUrl = normalizeImageUrl(targetPlant.imageUrl.trim());

    const triggerQuickDiagnosis = async () => {
      setAnalyzing(true);
      setScanStep(1);
      const timer1 = setTimeout(() => setScanStep(2), 450);
      const timer2 = setTimeout(() => setScanStep(3), 900);

      try {
        const url = targetImageUrl;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Không thể nạp tệp ảnh của cây từ hồ sơ.');
        }
        const blob = await response.blob();
        const ext = blob.type.includes('png')
          ? 'png'
          : blob.type.includes('webp')
          ? 'webp'
          : 'jpg';
        const file = new File([blob], `${targetPlant.plantName || 'leaf'}.${ext}`, {
          type: blob.type || 'image/jpeg',
        });

        setSelectedFile(file);
        setImagePreviewUrl(url);
        setFileName(`${targetPlant.plantName || 'anh_cay'}.${ext}`);
        setFileSizeText('Ảnh từ hồ sơ cây');
        setImageSource('plant');

        const res = await gardenApiService.diagnosePlant(file, targetPlant.id);
        if (res) {
          const resWithPlant = {
            ...res,
            plantId: targetPlant.id,
            plantName: targetPlant.plantName,
          };
          setDiagnosisResult(resWithPlant);
          setGeminiAdvice(res.geminiAdvice || null);
          setAiConsult(res.aiConsult || null);
          setConsultError(null);
          setShowRoiOverlay(true);
          setToastContent({
            title: 'Chẩn đoán nhanh hoàn tất!',
            desc: `Đã phân tích tình trạng sức khỏe cho cây ${targetPlant.plantName}.`,
          });
          setFeedbackSubmitted(false);
          setFeedback(null);
          setShowToast(true);
          setTimeout(() => setShowToast(false), 4500);

          try {
            const updatedHistory = await gardenApiService.getDiagnosisHistory(0, 6);
            if (updatedHistory && Array.isArray(updatedHistory.content)) {
              setHistoryList(updatedHistory.content);
            }
          } catch {
            // ignore
          }

          setTimeout(() => {
            const reportEl = document.getElementById('diagnosis-result-section');
            if (reportEl) {
              reportEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 250);
        }
      } catch (err: any) {
        console.error('Lỗi khi chẩn đoán nhanh:', err);
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Không thể hoàn thành chẩn đoán nhanh. Vui lòng thử lại với ảnh mới.';
        setErrorMessage(msg);
      } finally {
        clearTimeout(timer1);
        clearTimeout(timer2);
        setAnalyzing(false);
        setScanStep(0);
      }
    };

    triggerQuickDiagnosis();
  }, [loadingPlants, plants, searchParams, setSearchParams]);

  // Cây đang được chọn từ vườn của người dùng
  const selectedPlant = useMemo(() => {
    if (!selectedPlantId || selectedPlantId === '0' || selectedPlantId === 0) {
      return null;
    }
    return plants.find((p) => String(p.id) === String(selectedPlantId)) || null;
  }, [plants, selectedPlantId]);

  // Liên kết cây: hiện ảnh hồ sơ ở khung upload chính. Không liên kết: để khung trống.
  // Không tự nhét ảnh hồ sơ vào 3 ô góc (ô góc chỉ do user tải lên).
  useEffect(() => {
    if (!selectedPlantId || selectedPlantId === '0' || selectedPlantId === 0) {
      setImagePreviewUrl('');
      setSelectedFile(null);
      setFileName('');
      setFileSizeText('');
      setImageSource('none');
      setDiagnosisResult(null);
      setShowRoiOverlay(false);
      return;
    }

    const currentPlant = plants.find((p) => String(p.id) === String(selectedPlantId));
    if (!currentPlant) return;

    setDiagnosisResult((prev) => {
      if (!prev) return null;
      if (prev.plantId && Number(prev.plantId) === Number(currentPlant.id)) {
        return prev;
      }
      return null;
    });
    setShowRoiOverlay((prev) => {
      if (!diagnosisResult) return false;
      if (diagnosisResult.plantId && Number(diagnosisResult.plantId) === Number(currentPlant.id)) {
        return prev;
      }
      return false;
    });

    if (!currentPlant.imageUrl || !currentPlant.imageUrl.trim()) {
      setImagePreviewUrl('');
      setSelectedFile(null);
      setFileName('');
      setFileSizeText('');
      setImageSource('none');
      return;
    }

    const url = normalizeImageUrl(currentPlant.imageUrl.trim());
    setImagePreviewUrl(url);
    setFileName(`${currentPlant.plantName || 'anh_cay'}.jpg`);
    setFileSizeText('Ảnh từ vườn');
    setImageSource('plant');
    setErrorMessage(null);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Fetch failed');
        return res.blob();
      })
      .then((blob) => {
        const ext = blob.type.includes('png')
          ? 'png'
          : blob.type.includes('webp')
          ? 'webp'
          : 'jpg';
        const file = new File([blob], `${currentPlant.plantName || 'leaf'}.${ext}`, {
          type: blob.type || 'image/jpeg',
        });
        setSelectedFile(file);
      })
      .catch((err) => {
        console.warn('Không thể nạp tệp ảnh của cây:', err);
      });
  }, [selectedPlantId, plants]);

  // Kiểm tra tình trạng bệnh từ kết quả AI
  const isHealthyDiagnosis = useMemo(() => {
    if (!diagnosisResult) return false;
    const code = (diagnosisResult.diseaseCode || '').toLowerCase();
    const name = (diagnosisResult.commonName || '').toLowerCase();
    return (
      code.includes('healthy') ||
      name.includes('khỏe mạnh') ||
      (diagnosisResult.severityLevel === 'LOW' && code.includes('healthy'))
    );
  }, [diagnosisResult]);

  // Tỉ lệ tin cậy hiển thị (%)
  const formattedConfidence = useMemo(() => {
    if (!diagnosisResult || diagnosisResult.confidenceScore == null) return 92;
    const score = diagnosisResult.confidenceScore;
    return score > 1 ? Math.min(100, Math.round(score)) : Math.round(score * 100);
  }, [diagnosisResult]);

  const isValidImageFile = (file: File): boolean => {
    const isImageMime = file.type ? file.type.startsWith('image/') : false;
    const isImageExt = /\.(jpe?g|png|webp|jfif)$/i.test(file.name);
    if (!isImageMime && !isImageExt) {
      setErrorMessage('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP).');
      return false;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Kích thước ảnh tối đa là 15MB.');
      return false;
    }
    return true;
  };

  const processMainImage = (file: File) => {
    if (!isValidImageFile(file)) return;
    setErrorMessage(null);
    setSelectedFile(file);
    setFileName(file.name);
    setFileSizeText(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
    setImageSource('upload');
    setDiagnosisResult(null);
    setShowRoiOverlay(false);
    setFeedbackSubmitted(false);
    setFeedback(null);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const processImageFileAtSlot = (file: File, slotIndex: number) => {
    if (!isValidImageFile(file)) return;
    const slot = Math.min(2, Math.max(0, slotIndex));
    setErrorMessage(null);
    setDiagnosisResult(null);
    setShowRoiOverlay(false);
    const objectUrl = URL.createObjectURL(file);
    setAngleFiles((prev) => {
      const next = [...prev];
      next[slot] = file;
      return next;
    });
    setAnglePreviews((prevP) => {
      const nextP = [...prevP];
      nextP[slot] = objectUrl;
      return nextP;
    });
    setActiveAngleSlot(slot);
  };

  const openMainPicker = () => {
    pendingAngleSlotRef.current = -1;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    const slot = pendingAngleSlotRef.current;
    if (slot < 0) {
      processMainImage(files[0]);
    } else {
      files.slice(0, 3 - slot).forEach((file, i) => {
        processImageFileAtSlot(file, Math.min(2, slot + i));
      });
    }
    pendingAngleSlotRef.current = -1;
    e.target.value = '';
  };

  const clearAngleSlot = (slotIndex: number) => {
    const slot = Math.min(2, Math.max(0, slotIndex));
    setAngleFiles((prev) => {
      const next = [...prev];
      next[slot] = null;
      return next;
    });
    setAnglePreviews((prevP) => {
      const nextP = [...prevP];
      nextP[slot] = '';
      return nextP;
    });
    setErrorMessage(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const dropped = e.dataTransfer.files;
    if (!dropped || dropped.length === 0) return;
    processMainImage(dropped[0]);
  };

  // Nạp ảnh thành File để gửi lên API
  const getExecutableFile = async (): Promise<File | null> => {
    if (selectedFile) return selectedFile;
    if (!imagePreviewUrl) return null;

    try {
      const fullUrl = normalizeImageUrl(imagePreviewUrl);
      const response = await fetch(fullUrl);
      const blob = await response.blob();
      const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
      const file = new File([blob], fileName || `leaf_inspection.${ext}`, {
        type: blob.type || 'image/jpeg',
      });
      setSelectedFile(file);
      return file;
    } catch (err) {
      console.warn('Không thể nạp file mẫu từ URL:', err);
      return null;
    }
  };

  // Sử dụng lại ảnh của cây trong vườn (nếu người dùng muốn quay lại sau khi đã upload ảnh khác)
  const handleUsePlantImage = async (url: string, plantName: string) => {
    try {
      const fullUrl = normalizeImageUrl(url);
      setImagePreviewUrl(fullUrl);
      setFileName(`${plantName}.jpg`);
      setFileSizeText('Ảnh từ vườn');
      setImageSource('plant');
      setShowRoiOverlay(false);
      setDiagnosisResult(null);
      setErrorMessage(null);

      const response = await fetch(fullUrl);
      const blob = await response.blob();
      const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
      const file = new File([blob], `${plantName}.${ext}`, {
        type: blob.type || 'image/jpeg',
      });
      setSelectedFile(file);
      setAngleFiles((prev) => {
        const next = [...prev];
        next[0] = file;
        return next;
      });
      setAnglePreviews((prev) => {
        const next = [...prev];
        next[0] = fullUrl;
        return next;
      });
      setActiveAngleSlot(0);
    } catch (err) {
      console.warn('Không thể chuyển ảnh cây sang file:', err);
    }
  };

  // 3. Thực hiện thẩm định / chẩn đoán bệnh bằng AI
  const handleRunDiagnosis = async () => {
    setErrorMessage(null);

    if (!imagePreviewUrl) {
      setErrorMessage('Vui lòng tải lên ảnh lá cây hoặc chọn cây có ảnh trong vườn trước khi chẩn đoán.');
      openMainPicker();
      return;
    }

    setAnalyzing(true);
    setScanStep(1);

    // Hiệu ứng các bước phân tích Computer Vision
    const timer1 = setTimeout(() => setScanStep(2), 500);
    const timer2 = setTimeout(() => setScanStep(3), 1000);

    try {
      const fileToUpload = await getExecutableFile();
      if (!fileToUpload) {
        clearTimeout(timer1);
        clearTimeout(timer2);
        setAnalyzing(false);
        setScanStep(0);
        setErrorMessage('Vui lòng tải lên ảnh lá cây trước khi bắt đầu chẩn đoán.');
        openMainPicker();
        return;
      }

      const plantIdToSend =
        selectedPlantId && Number(selectedPlantId) > 0 ? Number(selectedPlantId) : undefined;

      const extraFiles = angleFiles.filter((f): f is File => f != null);
      const filesToSend: File[] = [];
      if (fileToUpload) filesToSend.push(fileToUpload);
      extraFiles.forEach((f) => {
        if (f !== fileToUpload && !filesToSend.includes(f)) {
          filesToSend.push(f);
        }
      });
      const limited = filesToSend.slice(0, 3);

      const res = await gardenApiService.diagnosePlant(limited, plantIdToSend);
      if (res) {
        const resWithPlant = {
          ...res,
          plantId: plantIdToSend || res.plantId,
          plantName: selectedPlant?.plantName || res.plantName,
        };
        setDiagnosisResult(resWithPlant);
        setGeminiAdvice(res.geminiAdvice || null);
        setAiConsult(res.aiConsult || null);
        setConsultError(null);
        setShowRoiOverlay(true);
        setFeedbackSubmitted(false);
        setFeedback(null);
      }
    } catch (err: any) {
      console.error('Lỗi khi chẩn đoán:', err);
      const msg = getErrorMessage(err);
      setErrorMessage(msg);
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setAnalyzing(false);
      setScanStep(0);
    }
  };

  // Nạp ca chẩn đoán trong lịch sử vào báo cáo
  const handleSelectHistoryItem = async (historyId: number) => {
    try {
      setErrorMessage(null);
      const detail = await gardenApiService.getDiagnosisDetail(historyId);
      if (detail) {
        setDiagnosisResult(detail);
        setFeedbackSubmitted(false);
        setFeedback(null);
        if (detail.originalImageUrl) {
          const fullImgUrl = normalizeImageUrl(detail.originalImageUrl);
          setImagePreviewUrl(fullImgUrl);
          setFileName(`Lần quét #${detail.historyId || historyId}`);
          setFileSizeText('Lịch sử đã lưu');
          setImageSource('plant');
        }
        if (detail.plantId) {
          setSelectedPlantId(detail.plantId);
        }
        setShowRoiOverlay(true);
        setTimeout(() => {
          const reportEl = document.getElementById('diagnosis-result-section');
          if (reportEl) {
            reportEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 200);
      }
    } catch (err) {
      console.error('Không thể tải chi tiết chẩn đoán:', err);
      setToastContent({
        title: 'Lỗi tải lịch sử',
        desc: getErrorMessage(err),
      });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    }
  };

  // Gửi phản hồi hữu ích (Helpful feedback)
  const handleSendHelpfulFeedback = async () => {
    if (feedbackSubmitted) return;
    setFeedback('helpful');
    if (diagnosisResult?.historyId) {
      try {
        await gardenApiService.submitFeedback({
          diagnosisHistoryId: diagnosisResult.historyId,
          isAccurate: true,
          feedbackType: 'OTHER',
          userComment: 'Kết quả chẩn đoán chính xác và hữu ích.',
        });
      } catch (err) {
        console.warn('Lỗi khi gửi phản hồi hữu ích:', err);
      }
    }
    setFeedbackSubmitted(true);
    setToastContent({
      title: 'Cảm ơn phản hồi của bạn!',
      desc: 'Đánh giá đã được ghi nhận để cải thiện độ chính xác của mô hình AI.',
    });
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const handleOpenInaccurateModal = () => {
    if (feedbackSubmitted) return;
    setFeedbackModalOpen(true);
  };

  const handleSubmitInaccurateFeedback = async () => {
    if (!diagnosisResult?.historyId) {
      setFeedback('inaccurate');
      setFeedbackSubmitted(true);
      setFeedbackModalOpen(false);
      return;
    }
    try {
      setSubmittingFeedback(true);
      await gardenApiService.submitFeedback({
        diagnosisHistoryId: diagnosisResult.historyId,
        isAccurate: false,
        feedbackType,
        userComment: feedbackComment.trim() || undefined,
      });
      setFeedback('inaccurate');
      setFeedbackSubmitted(true);
      setFeedbackModalOpen(false);
      setFeedbackComment('');
      setToastContent({
        title: 'Đã tiếp nhận báo sai chẩn đoán',
        desc: 'Đội ngũ kỹ sư PlantCare sẽ kiểm tra và hiệu chỉnh mô hình AI.',
      });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    } catch (err) {
      console.error('Lỗi khi gửi báo sai:', err);
      setToastContent({
        title: 'Không thể gửi phản hồi',
        desc: getErrorMessage(err),
      });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Xem chi tiết bệnh dự đoán khác từ API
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

  // Helper format độ tin cậy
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

  const handleConsultGemini = async () => {
    if (!diagnosisResult?.historyId) return;
    try {
      setConsultingGemini(true);
      setConsultError(null);
      const updated = await gardenApiService.consultGemini(diagnosisResult.historyId);
      if (updated.consultError) {
        setGeminiAdvice(null);
        setAiConsult(null);
        setConsultError(updated.consultError);
      } else {
        setGeminiAdvice(updated.geminiAdvice || null);
        setAiConsult(updated.aiConsult || null);
        setConsultError(null);
      }
    } catch (err) {
      console.warn('Lỗi tham vấn Bác sĩ AI:', err);
      setGeminiAdvice(null);
      setAiConsult(null);
      setConsultError('Không kết nối được Bác sĩ AI. Kiểm tra mạng rồi thử lại.');
    } finally {
      setConsultingGemini(false);
    }
  };

  // 5. Lưu vào hồ sơ cây trồng tại "Vườn cây của tôi"
  const handleSaveToRecord = async () => {
    const plantIdNum = Number(selectedPlantId);

    if (plantIdNum > 0 && selectedPlant) {
      const targetStatus: 'HEALTHY' | 'MONITORING' | 'DISEASED' = isHealthyDiagnosis
        ? 'HEALTHY'
        : 'DISEASED';

      try {
        setIsSavingRecord(true);
        await gardenApiService.updateUserPlantHealth(plantIdNum, targetStatus);
        if (diagnosisResult?.historyId) {
          try {
            await gardenApiService.saveHistoryToProfile(diagnosisResult.historyId, plantIdNum);
          } catch (linkErr) {
            console.warn('Lỗi khi lưu ca chẩn đoán vào hồ sơ:', linkErr);
          }
        }
        // Lưu cache ca chẩn đoán đã lưu của cây này cho Thẩm định lại sau điều trị
        localStorage.setItem(
          `plantcare_saved_diagnosis_${plantIdNum}`,
          JSON.stringify({
            historyId: diagnosisResult?.historyId,
            plantId: plantIdNum,
            plantName: selectedPlant.plantName,
            imageUrl: imagePreviewUrl || selectedPlant.imageUrl || diagnosisResult?.originalImageUrl,
            diseaseCode: diagnosisResult?.diseaseCode,
            commonName: diagnosisResult?.commonName,
            scientificName: diagnosisResult?.scientificName,
            symptoms: diagnosisResult?.symptoms,
            treatmentProtocol: diagnosisResult?.treatmentProtocol,
            severityLevel: diagnosisResult?.severityLevel,
            confidenceScore: diagnosisResult?.confidenceScore,
            createdAt: new Date().toISOString(),
          })
        );
        // Cập nhật trạng thái trong mảng plants cục bộ
        setPlants((prev) =>
          prev.map((p) => (p.id === plantIdNum ? { ...p, healthStatus: targetStatus } : p))
        );
        window.dispatchEvent(new CustomEvent('garden:plant-updated'));
        window.dispatchEvent(new CustomEvent('garden:plant-added'));
        setToastContent({
          title: 'Đã lưu vào hồ sơ cây trồng thành công!',
          desc: `Cây "${selectedPlant.plantName}" đã được cập nhật trạng thái thành ${
            isHealthyDiagnosis ? 'KHỎE MẠNH (HEALTHY)' : 'NHIỄM BỆNH (DISEASED)'
          } trong Vườn cây của tôi.`,
        });
        // Tải lại lịch sử chẩn đoán gần đây
        try {
          const updatedHistory = await gardenApiService.getDiagnosisHistory(0, 6);
          if (updatedHistory && Array.isArray(updatedHistory.content)) {
            setHistoryList(updatedHistory.content);
          }
        } catch {
          // ignore
        }
      } catch (err) {
        console.warn('Không thể lưu trạng thái lên server:', err);
        setToastContent({
          title: 'Đã lưu kết quả chẩn đoán!',
          desc: `Kết quả chẩn đoán cho cây "${selectedPlant.plantName}" đã được ghi nhận vào lịch sử AI.`,
        });
      } finally {
        setIsSavingRecord(false);
      }
    } else {
      // Khi là Chẩn đoán tự do (lưu vào lịch sử cá nhân)
      try {
        setIsSavingRecord(true);
        if (diagnosisResult?.historyId) {
          await gardenApiService.saveHistoryToProfile(diagnosisResult.historyId, undefined);
        }

        // Lưu cache chẩn đoán tự do cho Thẩm định lại sau điều trị
        localStorage.setItem(
          'plantcare_latest_free_diagnosis',
          JSON.stringify({
            historyId: diagnosisResult?.historyId,
            plantName: 'Chẩn đoán tự do',
            imageUrl: imagePreviewUrl || diagnosisResult?.originalImageUrl,
            diseaseCode: diagnosisResult?.diseaseCode,
            commonName: diagnosisResult?.commonName,
            scientificName: diagnosisResult?.scientificName,
            symptoms: diagnosisResult?.symptoms,
            treatmentProtocol: diagnosisResult?.treatmentProtocol,
            severityLevel: diagnosisResult?.severityLevel,
            confidenceScore: diagnosisResult?.confidenceScore,
            createdAt: new Date().toISOString(),
          })
        );

        setToastContent({
          title: 'Đã lưu vào lịch sử cá nhân thành công!',
          desc: 'Kết quả chẩn đoán tự do đã được lưu vào Lịch sử chẩn đoán AI (/profile?tab=ai-history) của bạn.',
        });

        // Tải lại lịch sử gần đây
        try {
          const updatedHistory = await gardenApiService.getDiagnosisHistory(0, 6);
          if (updatedHistory && Array.isArray(updatedHistory.content)) {
            setHistoryList(updatedHistory.content);
          }
        } catch {
          // ignore
        }
      } catch (err) {
        console.warn('Lỗi khi lưu chẩn đoán tự do vào lịch sử:', err);
        setToastContent({
          title: 'Lỗi khi lưu lịch sử',
          desc: getErrorMessage(err),
        });
      } finally {
        setIsSavingRecord(false);
      }
    }

    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4500);
  };

  const handleConfirmLinkPlant = async () => {
    if (!chosenPlantIdToLink) return;
    const targetPlant = plants.find((p) => Number(p.id) === Number(chosenPlantIdToLink));
    if (!targetPlant) return;

    const targetStatus: 'HEALTHY' | 'NEED_CARE' | 'DISEASED' = isHealthyDiagnosis
      ? 'HEALTHY'
      : 'DISEASED';

    try {
      setIsSavingRecord(true);
      await gardenApiService.updateUserPlantHealth(Number(chosenPlantIdToLink), targetStatus);
      if (diagnosisResult?.historyId) {
        try {
          await gardenApiService.saveHistoryToProfile(diagnosisResult.historyId, Number(chosenPlantIdToLink));
        } catch (linkErr) {
          console.warn('Lỗi khi lưu ca chẩn đoán vào hồ sơ cây:', linkErr);
        }
      }
      // Lưu cache ca chẩn đoán đã lưu của cây này cho Thẩm định lại sau điều trị
      localStorage.setItem(
        `plantcare_saved_diagnosis_${chosenPlantIdToLink}`,
        JSON.stringify({
          historyId: diagnosisResult?.historyId,
          plantId: Number(chosenPlantIdToLink),
          plantName: targetPlant.plantName,
          imageUrl: imagePreviewUrl || targetPlant.imageUrl || diagnosisResult?.originalImageUrl,
          diseaseCode: diagnosisResult?.diseaseCode,
          commonName: diagnosisResult?.commonName,
          scientificName: diagnosisResult?.scientificName,
          symptoms: diagnosisResult?.symptoms,
          treatmentProtocol: diagnosisResult?.treatmentProtocol,
          severityLevel: diagnosisResult?.severityLevel,
          confidenceScore: diagnosisResult?.confidenceScore,
          createdAt: new Date().toISOString(),
        })
      );
      setPlants((prev) =>
        prev.map((p) => (p.id === Number(chosenPlantIdToLink) ? { ...p, healthStatus: targetStatus } : p))
      );
      setSelectedPlantId(Number(chosenPlantIdToLink));
      setDiagnosisResult((prev) =>
        prev ? { ...prev, plantId: Number(chosenPlantIdToLink), plantName: targetPlant.plantName } : null
      );
      window.dispatchEvent(new CustomEvent('garden:plant-updated'));
      window.dispatchEvent(new CustomEvent('garden:plant-added'));
      setLinkPlantModalOpen(false);
      setToastContent({
        title: 'Đã lưu vào hồ sơ cây trồng thành công!',
        desc: `Ca chẩn đoán đã được liên kết với cây "${targetPlant.plantName}" và cập nhật trạng thái thành ${
          isHealthyDiagnosis ? 'KHỎE MẠNH (HEALTHY)' : 'NHIỄM BỆNH (DISEASED)'
        }.`,
      });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4500);

      // Tải lại lịch sử chẩn đoán
      try {
        const updatedHistory = await gardenApiService.getDiagnosisHistory(0, 6);
        if (updatedHistory && Array.isArray(updatedHistory.content)) {
          setHistoryList(updatedHistory.content);
        }
      } catch {
        // ignore
      }
    } catch (err) {
      console.warn('Lỗi khi liên kết cây với ca chẩn đoán:', err);
      setToastContent({
        title: 'Lỗi lưu hồ sơ',
        desc: getErrorMessage(err),
      });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    } finally {
      setIsSavingRecord(false);
    }
  };

  // Phân tích phác đồ điều trị thành các cấp độ
  const parsedProtocols = useMemo(() => {
    return parseTreatmentProtocol(diagnosisResult?.treatmentProtocol);
  }, [diagnosisResult?.treatmentProtocol]);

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
          <span>Thẩm định bệnh bằng AI</span>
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
        <ReEvaluation
          plants={plants}
          selectedPlantId={selectedPlantId}
          currentDiagnosis={diagnosisResult}
          historyList={historyList}
          onSelectPlantId={(id) => setSelectedPlantId(id)}
          onNavigateToDiagnose={() => handleViewChange('diagnosis')}
          onStatusUpdate={() => {
            gardenApiService.getUserPlants().then((res) => {
              if (Array.isArray(res)) setPlants(res);
            });
          }}
        />
      ) : (
        <>
          {/* Toast Alert */}
          {showToast && (
            <div className="fixed bottom-6 right-6 z-50 bg-[#0e3a2f] text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border border-emerald-400/40 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <BookmarkCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs sm:text-sm font-bold">{toastContent.title}</div>
                <div className="text-[11px] text-emerald-200">{toastContent.desc}</div>
              </div>
              <button
                type="button"
                onClick={() => setShowToast(false)}
                className="ml-2 text-white/70 hover:text-white"
                aria-label="Đóng thông báo"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* 1. Header with Title */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Thẩm định bệnh bằng AI
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Chỉ cần 1 ảnh là chẩn đoán được. Thêm tối đa 2 ảnh nữa (cùng một cây) để AI đối chiếu
              nhiều góc — nhãn ô chỉ là gợi ý, không bắt buộc đúng vị trí.
            </p>
          </div>

          {/* 2. Main Two-Column Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Photo Upload & Plant Selector (5 cols) */}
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
                  {fileSizeText && (
                    <span className="text-xs text-slate-400 font-medium">
                      {fileSizeText}
                    </span>
                  )}
                </div>

                {/* Hidden native file input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                />

                <div className="grid grid-cols-3 gap-2">
                  {ANGLE_SLOTS.map((slot, idx) => {
                    const preview = anglePreviews[idx];
                    const filled = !!preview;
                    return (
                      <div
                        key={slot.key}
                        className={`relative rounded-xl border p-1.5 text-left transition ${
                          activeAngleSlot === idx
                            ? 'border-[#00b074] ring-1 ring-[#00b074]/30 bg-emerald-50/50'
                            : 'border-slate-200 bg-slate-50/70 hover:border-[#00b074]/50'
                        }`}
                      >
                        {filled && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              clearAngleSlot(idx);
                            }}
                            className="absolute top-1 right-1 z-10 size-5 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                            aria-label={`Xóa ${slot.label}`}
                            title="Xóa ảnh này"
                          >
                            <X size={11} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            pendingAngleSlotRef.current = idx;
                            setActiveAngleSlot(idx);
                            if (!preview && !analyzing) {
                              fileInputRef.current?.click();
                            }
                          }}
                          className="w-full text-left cursor-pointer"
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100 mb-1.5">
                            {filled ? (
                              <img src={preview} alt={slot.label} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-slate-400">
                                <Camera size={16} />
                              </div>
                            )}
                          </div>
                          <div className="text-[10px] font-bold text-slate-800 leading-tight">{slot.label}</div>
                          <div className="text-[10px] text-slate-500">{slot.hint}</div>
                        </button>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Các ô chỉ <strong>khuyến nghị góc chụp</strong>, không kiểm tra bạn đã đặt đúng mặt trước/sau/thân.
                  Cần ít nhất 1 ảnh; tối đa 3. Ảnh phải của <strong>cùng một cây</strong> — khác loài sẽ bị từ chối hợp nhất.
                </p>

                {/* Inspection Viewport with Drag-and-Drop & ROI Overlay */}
                {imagePreviewUrl ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => {
                      if (!analyzing) {
                        openMainPicker();
                      }
                    }}
                    className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-900 border transition cursor-pointer group ${
                      isDragOver
                        ? 'border-[#00b074] ring-2 ring-[#00b074]/30'
                        : 'border-slate-200 hover:border-[#00b074]/60'
                    }`}
                    title="Nhấp hoặc kéo thả để thay đổi ảnh"
                  >
                    <img
                      src={imagePreviewUrl}
                      alt="Lá cây cần chẩn đoán"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-101"
                    />

                    {/* Drag-over indicator overlay */}
                    {isDragOver && (
                      <div className="absolute inset-0 bg-[#00b074]/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-white z-20">
                        <UploadCloud size={36} className="animate-bounce mb-2" />
                        <div className="text-sm font-bold">Thả ảnh lá cây vào đây</div>
                      </div>
                    )}

                    {/* Scanning Radar Animation */}
                    {analyzing && (
                      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-white text-center z-30">
                        <div className="size-14 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin mb-3 shadow-lg" />
                        <div className="font-bold text-sm text-emerald-300">
                          {scanStep === 1 && '1/3 Đang tiền xử lý ma trận ảnh (OpenCV)...'}
                          {scanStep === 2 && '2/3 Nhận diện hình thái lá & định vị tổn thương...'}
                          {scanStep === 3 && '3/3 Suy luận mạng nơ-ron MobileNetV2...'}
                        </div>
                        <div className="text-[11px] text-slate-300 mt-1">
                          Xử lý AI siêu tốc &lt; 2.0s
                        </div>
                      </div>
                    )}

                    {/* Computer Vision Detection Overlay (Bounding Box ROI) - CHỈ HIỂN THỊ KHI ĐÃ CÓ KẾT QUẢ THẨM ĐỊNH */}
                    {diagnosisResult && showRoiOverlay && !analyzing && (
                      <>
                        <div
                          className={`absolute inset-[18%_22%_24%_22%] border-2 rounded-md pointer-events-none transition-all ${
                            isHealthyDiagnosis ? 'border-emerald-400' : 'border-cyan-400'
                          }`}
                        >
                          {/* 4 Corner Crosshairs */}
                          <div
                            className={`absolute -top-1.5 -left-1.5 size-3.5 border-t-2 border-l-2 ${
                              isHealthyDiagnosis ? 'border-emerald-300' : 'border-cyan-300'
                            }`}
                          />
                          <div
                            className={`absolute -top-1.5 -right-1.5 size-3.5 border-t-2 border-r-2 ${
                              isHealthyDiagnosis ? 'border-emerald-300' : 'border-cyan-300'
                            }`}
                          />
                          <div
                            className={`absolute -bottom-1.5 -left-1.5 size-3.5 border-b-2 border-l-2 ${
                              isHealthyDiagnosis ? 'border-emerald-300' : 'border-cyan-300'
                            }`}
                          />
                          <div
                            className={`absolute -bottom-1.5 -right-1.5 size-3.5 border-b-2 border-r-2 ${
                              isHealthyDiagnosis ? 'border-emerald-300' : 'border-cyan-300'
                            }`}
                          />

                          {/* Tag ROI */}
                          <div
                            className={`absolute -top-4 left-1.5 bg-slate-900/90 border text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5 shadow-sm ${
                              isHealthyDiagnosis
                                ? 'text-emerald-300 border-emerald-400/40'
                                : 'text-cyan-300 border-cyan-400/40'
                            }`}
                          >
                            <span
                              className={`size-1.5 rounded-full animate-pulse ${
                                isHealthyDiagnosis ? 'bg-emerald-400' : 'bg-cyan-400'
                              }`}
                            />
                            <span>
                              {isHealthyDiagnosis ? 'Mô lá khỏe mạnh' : 'ROI: Vùng tổn thương'}
                            </span>
                          </div>

                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-[11px] font-bold tracking-widest text-cyan-100/90 uppercase drop-shadow-sm">
                              {isHealthyDiagnosis ? 'TÁN LÁ XANH' : 'VÙNG NHẬN DIỆN MẦM BỆNH'}
                            </span>
                          </div>
                        </div>

                        {/* Floating Prediction Banner inside image */}
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-3 pt-6 flex items-center justify-between text-white">
                          <div className="min-w-0 pr-2">
                            <div className="text-xs font-bold text-white leading-tight truncate">
                              {diagnosisResult.commonName}
                            </div>
                            <div className="text-[10px] text-emerald-300 font-medium">
                              Độ tin cậy: {formattedConfidence}%
                            </div>
                          </div>
                          <span className="shrink-0 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 underline decoration-emerald-400 underline-offset-2">
                            Nhấp để thay ảnh
                          </span>
                        </div>
                      </>
                    )}

                    {/* Khi ảnh có sẵn nhưng chưa bấm chẩn đoán: KHÔNG set cứng mầm bệnh giả, hiển thị thông tin ảnh sạch */}
                    {!diagnosisResult && !analyzing && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3 pt-6 flex items-center justify-between text-white">
                        <div className="min-w-0 pr-2">
                          <div className="text-xs font-bold text-white leading-tight truncate">
                            {imageSource === 'plant' && selectedPlant
                              ? `Ảnh cây: ${selectedPlant.plantName}`
                              : fileName || 'Ảnh đã sẵn sàng'}
                          </div>
                          <div className="text-[10px] text-emerald-300 font-medium">
                            {imageSource === 'plant'
                              ? 'Tự động lấy từ Vườn của bạn'
                              : 'Ảnh tải lên từ máy tính • Chưa thẩm định'}
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 underline decoration-emerald-400 underline-offset-2">
                          Nhấp để đổi ảnh
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  /* DROPZONE KHI CHƯA UPLOAD ẢNH & CHƯA CÓ ẢNH TỪ CÂY TRONG VƯỜN */
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => {
                      if (!analyzing) {
                        openMainPicker();
                      }
                    }}
                    className={`relative aspect-[4/3] w-full rounded-xl border-2 border-dashed transition cursor-pointer flex flex-col items-center justify-center p-6 text-center group ${
                      isDragOver
                        ? 'border-[#00b074] bg-emerald-50/60 ring-2 ring-[#00b074]/30'
                        : 'border-slate-300 bg-slate-50/70 hover:bg-emerald-50/30 hover:border-[#00b074]'
                    }`}
                    title="Nhấp để tải ảnh lá cây lên"
                  >
                    <div className="size-13 rounded-2xl bg-emerald-100/90 text-[#00b074] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform shadow-2xs">
                      <UploadCloud size={26} />
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#00b074] transition-colors mb-1">
                      Tải lên ảnh lá cây để thẩm định
                    </div>
                    <p className="text-[11px] text-slate-500 max-w-[260px] leading-relaxed mb-3">
                      Kéo thả ảnh vào đây hoặc nhấp để chọn tệp từ thiết bị của bạn
                    </p>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200/90 text-[10px] font-medium text-slate-600 shadow-2xs">
                      <span>Định dạng: JPG, PNG, WEBP</span>
                      <span>&bull;</span>
                      <span>Tối đa 15MB</span>
                    </div>
                  </div>
                )}

                {/* Under image status bar */}
                {imagePreviewUrl ? (
                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <div className="flex items-center gap-1.5 text-slate-700 font-medium truncate max-w-[230px]">
                      <CheckCircle2 size={15} className="text-[#00b074] shrink-0" />
                      <span className="truncate">{fileName || 'anh_kiem_tra.jpg'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openMainPicker()}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition cursor-pointer"
                      >
                        <RefreshCw size={12} />
                        <span>Chọn ảnh khác</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs pt-0.5 text-slate-500">
                    <span className="text-[11px] italic">Chưa chọn ảnh nào</span>
                    <button
                      type="button"
                      onClick={() => openMainPicker()}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 text-[#00b074] hover:bg-emerald-100 px-3 py-1 text-xs font-semibold transition cursor-pointer"
                    >
                      <UploadCloud size={13} />
                      <span>Chọn ảnh từ máy</span>
                    </button>
                  </div>
                )}

                {/* Error banner if any */}
                {errorMessage && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-start gap-2">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                    <span className="leading-snug">{errorMessage}</span>
                  </div>
                )}

                {/* Plant linkage section - Lấy dữ liệu từ Vườn cây của tôi */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="select-plant-diag"
                      className="text-xs font-bold text-slate-800 flex items-center gap-1.5"
                    >
                      <Sprout size={14} className="text-[#00b074]" />
                      <span>Liên kết cây trong vườn của bạn</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {plants.length} cây có sẵn
                    </span>
                  </div>

                  {loadingPlants ? (
                    <div className="flex items-center gap-2 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500">
                      <RefreshCw size={12} className="animate-spin text-[#00b074]" />
                      <span>Đang tải danh sách cây từ Vườn cây của tôi...</span>
                    </div>
                  ) : (
                    <select
                      id="select-plant-diag"
                      value={selectedPlantId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedPlantId(val);
                      }}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00b074]/30 cursor-pointer"
                    >
                      {plants.length > 0 ? (
                        <>
                          <option value="0">-- Không liên kết (Chẩn đoán tự do) --</option>
                          {plants.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.plantName} {p.location ? `(${p.location})` : ''}
                            </option>
                          ))}
                        </>
                      ) : (
                        <option value="0">
                          -- Chưa có cây trong Vườn cây của tôi (Chẩn đoán tự do) --
                        </option>
                      )}
                    </select>
                  )}

                  {/* Selected Plant Preview Card */}
                  {selectedPlant ? (
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {selectedPlant.imageUrl ? (
                            <img
                              src={selectedPlant.imageUrl}
                              alt={selectedPlant.plantName}
                              className="size-10 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="size-10 rounded-lg bg-emerald-100 text-[#00b074] flex items-center justify-center shrink-0">
                              <Sprout size={18} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">
                              {selectedPlant.plantName}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {selectedPlant.location || 'Trong nhà'} &bull;{' '}
                              {selectedPlant.plantingDate
                                ? `Trồng: ${selectedPlant.plantingDate}`
                                : 'Đang chăm sóc'}
                            </div>
                          </div>
                        </div>

                        {/* Current health status badge */}
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                            selectedPlant.healthStatus === 'DISEASED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : selectedPlant.healthStatus === 'MONITORING'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {selectedPlant.healthStatus === 'DISEASED'
                            ? 'Cần xử lý bệnh'
                            : selectedPlant.healthStatus === 'MONITORING'
                            ? 'Cần chú ý'
                            : 'Khỏe mạnh'}
                        </span>
                      </div>

                      {/* Tự động liên kết ảnh cây trong vườn */}
                      {selectedPlant.imageUrl ? (
                        <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                          <span className="flex items-center gap-1 text-slate-600 font-medium">
                            <CheckCircle2 size={13} className="text-[#00b074] shrink-0" />
                            <span>Ảnh hồ sơ đang hiện ở khung chính</span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleUsePlantImage(
                                selectedPlant.imageUrl!,
                                selectedPlant.plantName
                              )
                            }
                            className="text-[11px] font-semibold text-[#00b074] hover:underline cursor-pointer"
                          >
                            Thêm vào ô góc (tùy chọn)
                          </button>
                        </div>
                      ) : (
                        <div className="pt-1.5 border-t border-slate-200/60 text-[11px] text-slate-400">
                          Cây này chưa có ảnh trong vườn. Hãy tải ảnh lá cây lên để kiểm tra.
                        </div>
                      )}
                    </div>
                  ) : plants.length > 0 ? (
                    <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-2.5 text-[11px] text-slate-600 flex items-start gap-2">
                      <Info size={14} className="text-[#00b074] shrink-0 mt-0.5" />
                      <p className="leading-snug">
                        Chế độ <strong>Chẩn đoán tự do</strong>: AI sẽ nhận diện trực tiếp chủng loại cây và tình trạng bệnh trong ảnh chụp, không gán theo tên cây trong vườn.
                      </p>
                    </div>
                  ) : (
                    !loadingPlants && (
                      <div className="rounded-xl border border-dashed border-slate-200 p-3 text-center text-xs text-slate-500 space-y-1">
                        <p>Bạn chưa thêm cây nào vào &ldquo;Vườn cây của tôi&rdquo;.</p>
                        <button
                          type="button"
                          onClick={() => navigate('/my-garden')}
                          className="font-semibold text-[#00b074] hover:underline cursor-pointer"
                        >
                          + Thêm cây mới vào vườn &rarr;
                        </button>
                      </div>
                    )
                  )}

                  <p className="text-[11px] text-slate-500 leading-snug">
                    {selectedPlant
                      ? 'Kết quả thẩm định sẽ được liên kết trực tiếp vào cây đã chọn để tự động đồng bộ tình trạng sức khỏe.'
                      : 'Bạn có thể chọn một cây trong vườn ở trên nếu muốn đồng bộ kết quả chẩn đoán này vào hồ sơ cây.'}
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
                      <strong className="text-slate-800">Ánh sáng tự nhiên:</strong> Chụp gần cửa
                      sổ hoặc ngoài trời, tránh bóng đổ đậm hoặc chụp ngược sáng.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[#ca8a04] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800">Lấy nét vùng đốm bệnh:</strong> Giữ camera
                      cách bề mặt lá từ 15 &ndash; 25cm để AI nhận diện rõ cấu trúc sợi nấm.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[#ca8a04] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800">Nhiều góc (khuyến nghị):</strong> mặt
                      trước, mặt sau hoặc thân đều được. Sai ô vẫn ổn; chỉ đừng trộn cây khác.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* RIGHT COLUMN: AI Verification Report (7 cols) */}
            <div id="diagnosis-result-section" className="lg:col-span-7 space-y-5">
              {diagnosisResult ? (
                <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-xs border border-slate-200/80 space-y-5 animate-in fade-in duration-300">
                  {/* Report Header */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-rose-500 mb-0.5">
                        <Sun size={15} className="stroke-[2.5]" />
                        <span className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                          MÃ PHÂN TÍCH #{diagnosisResult?.historyId ? `AI-${diagnosisResult.historyId}` : 'AI-VN'}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                        BÁO CÁO KIỂM ĐỊNH AI
                      </h3>
                    </div>

                  {/* Health status badge */}
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 border ${
                      isHealthyDiagnosis
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-rose-50 border-rose-200 text-rose-600'
                    }`}
                  >
                    <span
                      className={`size-2 rounded-full ${
                        isHealthyDiagnosis ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    <span>{isHealthyDiagnosis ? 'Khỏe mạnh' : 'Nhiễm bệnh'}</span>
                  </span>
                </div>

                {/* Disease Primary Finding Box */}
                <div
                  className={`rounded-xl border p-4 space-y-1.5 ${
                    isHealthyDiagnosis
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-[#fff7f7] border-rose-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-bold tracking-wider uppercase ${
                        isHealthyDiagnosis ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {isHealthyDiagnosis ? 'KẾT QUẢ KIỂM ĐỊNH' : 'PHÁT HIỆN BỆNH HẠI'}
                    </span>
                    {isHealthyDiagnosis ? (
                      <CheckCircle2 size={16} className="text-emerald-600" />
                    ) : (
                      <AlertTriangle size={16} className="text-rose-600" />
                    )}
                  </div>
                  <h4 className="text-base font-bold text-slate-900">
                    {diagnosisResult?.commonName || 'Đang chờ phân tích hình ảnh'}
                  </h4>
                  <p className="text-xs text-slate-500 italic">
                    Tác nhân: {diagnosisResult?.scientificName || 'Chưa xác định'}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 pt-1">
                    {diagnosisResult?.symptoms ||
                      'Triệu chứng đặc trưng ghi nhận qua thị giác máy tính đối chiếu bộ dữ liệu bệnh cây trồng.'}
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
                      <span className="text-slate-500 text-[11px]">Khớp mô hình MobileNetV2</span>
                      <span className="font-bold text-slate-900 text-sm">
                        {formattedConfidence}%{' '}
                        {formattedConfidence >= 80
                          ? '(Rất cao)'
                          : formattedConfidence >= 50
                          ? '(Tin cậy)'
                          : '(Cần đối chiếu)'}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isHealthyDiagnosis ? 'bg-emerald-500' : 'bg-[#00b074]'
                      }`}
                      style={{
                        width: `${formattedConfidence}%`,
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
                    <div className="text-xs font-bold text-slate-900">
                      {isHealthyDiagnosis ? 'Không có tổn thương' : 'Phiến lá & mép lá'}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isHealthyDiagnosis ? 'Tán lá đạt chuẩn' : 'Khoảng 15% diện tích'}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Gauge size={13} className="text-rose-600" />
                      <span>Mức độ nghiêm trọng</span>
                    </div>
                    <div
                      className={`text-xs font-bold ${
                        isHealthyDiagnosis
                          ? 'text-emerald-600'
                          : diagnosisResult?.severityLevel === 'HIGH' ||
                            diagnosisResult?.severityLevel === 'CRITICAL'
                          ? 'text-rose-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {isHealthyDiagnosis
                        ? 'An toàn / Khỏe'
                        : diagnosisResult?.severityLevel === 'HIGH'
                        ? 'Nghiêm trọng (Cao)'
                        : 'Trung bình (Cần theo dõi)'}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isHealthyDiagnosis ? 'Không có mầm bệnh' : 'Chu kỳ 3-5 ngày'}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Wrench size={13} className="text-emerald-600" />
                      <span>Khả năng phục hồi</span>
                    </div>
                    <div className="text-xs font-bold text-emerald-600">
                      {isHealthyDiagnosis ? '100% Khỏe mạnh' : '95% (Nếu xử lý sớm)'}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isHealthyDiagnosis ? 'Phát triển tốt' : 'Hồi phục sau 10-14 ngày'}
                    </div>
                  </div>
                </div>

                {/* Top Predictions from AI Model (if returned) */}
                {diagnosisResult?.topPredictions && diagnosisResult.topPredictions.length > 0 && (
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5 space-y-2">
                    <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Scan size={14} className="text-[#00b074]" />
                        <span>Các dự đoán hàng đầu từ mô hình AI</span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-normal">Xác suất</span>
                    </div>
                    <div className="space-y-1.5">
                      {diagnosisResult.topPredictions.slice(0, 3).map((item, idx) => {
                        const scoreVal =
                          item.confidenceScore != null
                            ? item.confidenceScore
                            : item.probability != null
                            ? item.probability * 100
                            : 0;
                        const scoreDisplay =
                          scoreVal > 1 ? Math.round(scoreVal) : Math.round(scoreVal * 100);
                        const label =
                          item.commonName ||
                          item.vietnameseName ||
                          item.englishName ||
                          item.diseaseCode ||
                          item.className ||
                          `Khả năng ${idx + 1}`;

                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-white border border-slate-100"
                          >
                            <span className="truncate pr-2 font-medium text-slate-700">
                              {idx + 1}. {label}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-bold text-slate-900">
                                {scoreDisplay}%
                              </span>
                              {item.diseaseCode && (
                                <button
                                  type="button"
                                  onClick={() => handleViewPredictionDetail(item.diseaseCode!)}
                                  className="text-[11px] font-semibold text-[#00b074] hover:underline cursor-pointer"
                                >
                                  Xem
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Cảnh báo: cây ngoài 14 loại của mô hình hoặc độ tin cậy thấp */}
                <DiagnosisWarningBanner message={diagnosisResult.warningMessage} />

                {/* Treatment Protocol (Parsed into Level Cards) */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900">
                    <BriefcaseMedical size={15} className="text-[#00b074]" />
                    <span>
                      {isHealthyDiagnosis
                        ? 'Chế độ chăm sóc & duy trì sinh trưởng'
                        : 'Phác đồ xử lý & điều trị chuyên sâu'}
                    </span>
                  </div>

                  {parsedProtocols.map((lvl, idx) => {
                    const isTeal = lvl.color === 'teal';
                    const isSky = lvl.color === 'sky';
                    const isEmerald = lvl.color === 'emerald';

                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3.5 space-y-1.5 ${
                          isEmerald
                            ? 'border-emerald-200 bg-[#f4faf8]'
                            : isTeal
                            ? 'border-teal-100 bg-[#f4faf8]'
                            : isSky
                            ? 'border-sky-100 bg-[#f0f8fd]'
                            : 'border-amber-100 bg-[#fffdf7]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-bold ${
                              isEmerald
                                ? 'text-emerald-800'
                                : isTeal
                                ? 'text-teal-800'
                                : isSky
                                ? 'text-sky-800'
                                : 'text-amber-800'
                            }`}
                          >
                            {lvl.title}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold border ${
                              isEmerald
                                ? 'bg-emerald-100/80 border-emerald-200 text-emerald-700'
                                : isTeal
                                ? 'bg-teal-100/80 border-teal-200 text-teal-700'
                                : isSky
                                ? 'bg-sky-100/80 border-sky-200 text-sky-700'
                                : 'bg-amber-100/80 border-amber-200 text-amber-700'
                            }`}
                          >
                            {lvl.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line">
                          {lvl.content}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Lưu ý chăm sóc riêng cho loài cây (payload của plant_types) */}
                <CarePayloadPanel
                  carePayload={diagnosisResult.carePayload}
                  isSupportedCrop={diagnosisResult.isSupportedCrop}
                  compact
                />

                {(aiConsult || geminiAdvice) && (
                  <AiConsultAdviceCard
                    advice={
                      aiConsult ?? {
                        summary: geminiAdvice || undefined,
                      }
                    }
                  />
                )}

                {consultError && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                      <Info size={14} />
                      <span>Bác sĩ AI chưa trả lời được</span>
                    </div>
                    <p className="text-xs text-amber-900/80 leading-relaxed">{consultError}</p>
                  </div>
                )}

                {!geminiAdvice && !aiConsult && (
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 flex items-center justify-between gap-3 text-xs">
                    <span className="text-slate-600 text-[11px] truncate">
                      Cần thêm tư vấn chăm sóc chuyên biệt cho{' '}
                      <strong>{selectedPlant?.plantName || 'cây này'}</strong>?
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
                      <span>{consultError ? 'Thử lại' : 'Tham vấn Bác sĩ AI'}</span>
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

                {/* Action buttons: Save to Record & Jump to Re-Evaluation */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                  <div className="text-xs text-slate-500 w-full sm:w-auto">
                    {selectedPlant ? (
                      <span>
                        Sẽ lưu vào hồ sơ cây: <strong>{selectedPlant.plantName}</strong>
                      </span>
                    ) : (
                      <span>Chẩn đoán tự do (lưu vào lịch sử cá nhân)</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap">
                    {!selectedPlant && plants.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setChosenPlantIdToLink(plants[0].id);
                          setLinkPlantModalOpen(true);
                        }}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 active:scale-98 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 shadow-2xs transition cursor-pointer"
                        title="Gán ca chẩn đoán này vào một cây cụ thể trong Vườn của bạn"
                      >
                        <Sprout size={14} className="text-[#00b074]" />
                        <span>Gán vào cây trong vườn</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleViewChange('re-evaluation')}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-98 px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition cursor-pointer"
                    >
                      <Activity size={14} className="text-[#00b074]" />
                      <span>Thẩm định lại sau điều trị &rarr;</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSavingRecord}
                      onClick={handleSaveToRecord}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e3a2f] hover:bg-[#134e3f] active:scale-98 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition cursor-pointer disabled:opacity-60"
                    >
                      {isSavingRecord ? (
                        <RefreshCw size={14} className="animate-spin" />
                      ) : (
                        <BookmarkCheck size={15} />
                      )}
                      <span>Lưu vào hồ sơ</span>
                    </button>
                  </div>
                </div>

                {/* Feedback Bar */}
                <div className="border-t border-slate-100 pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                  <span className="text-slate-600 font-medium">
                    Kết quả thẩm định có chính xác không?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSendHelpfulFeedback}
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
                      onClick={handleOpenInaccurateModal}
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
                      <span>Báo sai / Chưa đúng</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* EMPTY WAITING STATE - Khi chưa nhấn phân tích bệnh */
              <div className="rounded-2xl bg-white p-6 sm:p-10 shadow-xs border border-slate-200/80 flex flex-col items-center justify-center text-center space-y-5">
                <div className="size-16 sm:size-20 rounded-3xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#00b074] shadow-2xs">
                  <Sparkles size={32} className="sm:size-9" />
                </div>
                <div className="max-w-md space-y-2">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    Sẵn sàng thẩm định bệnh bằng AI
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    {imagePreviewUrl
                      ? 'Ảnh lá cây đã được chuẩn bị sẵn sàng. Nhấn nút "Phân tích bệnh bằng AI →" ở cột bên trái để mô hình Computer Vision tiến hành nhận diện mầm bệnh và trích xuất phác đồ điều trị.'
                      : 'Vui lòng chọn một cây trong vườn có ảnh (hệ thống sẽ tự động liên kết ảnh) hoặc tải lên ảnh chụp cận cảnh lá cây để bắt đầu phân tích.'}
                  </p>
                </div>

                {/* 3 Step Explanation Cards */}
                <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Camera size={14} className="text-[#00b074]" />
                      <span>1. Chuẩn bị ảnh</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Tự động lấy ảnh cây trong vườn hoặc tải ảnh rõ nét chụp cận cảnh phiến lá.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Scan size={14} className="text-[#0284c7]" />
                      <span>2. Quét AI Vision</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Mô hình MobileNetV2 & OpenCV định vị đốm bệnh và phân tích 38 loại bệnh cây.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <BriefcaseMedical size={14} className="text-emerald-600" />
                      <span>3. Phác đồ điều trị</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Nhận báo cáo chuẩn xác, phác đồ đa cấp và tự động đồng bộ sức khỏe cây vào vườn.
                    </p>
                  </div>
                </div>

                {/* Recent History Quick Picker */}
                {loadingHistory ? (
                  <div className="w-full pt-6 border-t border-slate-100 flex items-center justify-center text-xs text-slate-400 gap-1.5 py-4">
                    <RefreshCw size={13} className="animate-spin text-[#00b074]" />
                    <span>Đang tải lịch sử các ca chẩn đoán gần đây...</span>
                  </div>
                ) : historyList.length > 0 ? (
                  <div className="w-full pt-6 border-t border-slate-100 text-left space-y-3">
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

          {/* 3. BOTTOM SECTION: Các ca bệnh tương tự - Chỉ hiển thị khi đã chẩn đoán và phát hiện bệnh */}
          {diagnosisResult && !isHealthyDiagnosis && (
            <div className="space-y-4 pt-4 animate-in fade-in duration-300">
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
          )}

          {/* 4. Modal Chi tiết ca bệnh tương tự */}
          {selectedSimilar && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
                <button
                  type="button"
                  onClick={() => setSelectedSimilar(null)}
                  className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  aria-label="Đóng chi tiết"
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
                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 transition cursor-pointer"
                  >
                    Đã hiểu
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. Modal Chi tiết bệnh dự đoán từ API */}
          {detailModalDisease && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
                <button
                  type="button"
                  onClick={() => setDetailModalDisease(null)}
                  className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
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
                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 transition cursor-pointer"
                  >
                    Đã hiểu
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 6. Modal Inaccurate Feedback */}
          {feedbackModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
                <button
                  type="button"
                  onClick={() => setFeedbackModalOpen(false)}
                  className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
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
                      className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none cursor-pointer"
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
                    className="px-3.5 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    disabled={submittingFeedback}
                    onClick={handleSubmitInaccurateFeedback}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold transition cursor-pointer disabled:opacity-50"
                  >
                    {submittingFeedback ? (
                      <RefreshCw size={13} className="animate-spin" />
                    ) : (
                      <Send size={13} />
                    )}
                    <span>Gửi báo sai</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 7. Modal Chọn cây trong vườn để lưu vào hồ sơ (khi Chẩn đoán tự do) */}
          {linkPlantModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
                <button
                  type="button"
                  onClick={() => setLinkPlantModalOpen(false)}
                  className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  aria-label="Đóng"
                >
                  <X size={16} />
                </button>

                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-emerald-100 text-[#00b074] flex items-center justify-center shrink-0">
                    <Sprout size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Lưu vào hồ sơ cây trồng
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Chọn cây trong Vườn của bạn để gán ca chẩn đoán này
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-800 block">
                      Chọn cây trong vườn:
                    </label>
                    <select
                      value={chosenPlantIdToLink}
                      onChange={(e) => setChosenPlantIdToLink(Number(e.target.value))}
                      className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00b074]/30 cursor-pointer"
                    >
                      {plants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.plantName} {p.location ? `(${p.location})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3 text-slate-600 leading-relaxed text-[11px]">
                    Hệ thống sẽ lưu hình ảnh, mầm bệnh và phác đồ điều trị vào hồ sơ cây đã chọn, đồng thời cập nhật tình trạng sức khỏe sang{' '}
                    <strong>{isHealthyDiagnosis ? 'Khỏe mạnh (HEALTHY)' : 'Nhiễm bệnh (DISEASED)'}</strong>.
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setLinkPlantModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    disabled={isSavingRecord || !chosenPlantIdToLink}
                    onClick={handleConfirmLinkPlant}
                    className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl bg-[#00b074] hover:bg-[#009b66] active:scale-98 text-white font-semibold shadow-xs transition cursor-pointer disabled:opacity-50"
                  >
                    {isSavingRecord ? (
                      <RefreshCw size={13} className="animate-spin" />
                    ) : (
                      <BookmarkCheck size={14} />
                    )}
                    <span>Xác nhận lưu vào cây</span>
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
