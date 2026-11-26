import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Info,
  Lightbulb,
  RefreshCw,
  Scan,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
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
import { assessImageQuality, mergeQualityHints } from '../../../utils/imageQualityHint';
import {
  createDiagnosisSession,
  createDiagnosisSnapshot,
  createLatestRequest,
  diagnosisSessionReducer,
  getDiagnosisImages,
  getDiagnosisMainImage,
  resolveDiagnosisFiles,
  type DiagnosisImage,
  type DiagnosisSessionAction,
} from './diagnosisSession';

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

function getPlantProfileImage(plant?: PlantDTO | null): DiagnosisImage | null {
  const url = normalizeImageUrl(plant?.imageUrl);
  return url ? {
    file: null,
    previewUrl: url,
    name: `${plant?.plantName || 'anh_cay'}.jpg`,
    sizeText: 'Ảnh hồ sơ cây',
    source: 'plant',
  } : null;
}

function diagnosisErrorMessage(error: unknown): string {
  return isAxiosError(error) ? getErrorMessage(error)
    : error instanceof Error ? error.message : getErrorMessage(error);
}

export const AiDiagnosisView: React.FC = () => {
  const navigate = useNavigate();
  // 0. Sub-view state: Chẩn đoán AI vs Thẩm định lại sau điều trị
  const [searchParams, setSearchParams] = useSearchParams();
  const viewParam = searchParams.get('view');
  const activeView = viewParam === 're-evaluation' ? 're-evaluation' : 'diagnosis';

  const searchParamsRef = useRef(searchParams);
  const activeViewRef = useRef(activeView);

  // 1. Data state - Lấy dữ liệu thực từ Vườn cây của tôi
  const [plants, setPlants] = useState<PlantDTO[]>([]);
  const plantsRef = useRef<PlantDTO[]>([]);
  const [hasLoadedPlants, setHasLoadedPlants] = useState(false);
  const hasLoadedPlantsRef = useRef(false);
  const [loadingPlants, setLoadingPlants] = useState<boolean>(true);
  const [gardenError, setGardenError] = useState<string | null>(null);
  const plantIdParam = searchParams.get('plantId');
  const [session, setSession] = useState(() => createDiagnosisSession(plantIdParam));
  const sessionRef = useRef(session);
  const selectedPlantId = session.plantId;
  const diagnosisResult = session.result;
  const errorMessage = session.error;
  const ANGLE_SLOTS = [
    { key: 'front', label: 'Mặt trước lá', hint: 'Góc chụp gợi ý' },
    { key: 'back', label: 'Mặt sau lá', hint: 'Góc chụp gợi ý' },
  ] as const;
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const requestScope = useMemo(() => createLatestRequest(), []);
  const gardenRequestScope = useMemo(() => createLatestRequest(), []);
  const consultRequestScope = useMemo(() => createLatestRequest(), []);
  const detailRequestScope = useMemo(() => createLatestRequest(), []);
  const feedbackRequestScope = useMemo(() => createLatestRequest(), []);
  const analyzingRef = useRef(false);
  const ownedPreviewUrls = useRef(new Set<string>());

  // 2. Scan & Diagnosis State
  const [analyzing, setAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState<number>(0);
  const [showImageResult, setShowImageResult] = useState<boolean>(false);
  const [uploadQualityWarning, setUploadQualityWarning] = useState<string | null>(null);

  // 4. History list
  const [historyList, setHistoryList] = useState<AIDiagnosisHistoryItemDTO[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);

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
  const geminiAdvice = diagnosisResult?.geminiAdvice;
  const aiConsult = diagnosisResult?.aiConsult;
  const consultError = diagnosisResult?.consultError;

  // Prediction detail modal (real API data only).
  const [detailModalDisease, setDetailModalDisease] = useState<Pick<DiagnosisResponseDTO,
    'diseaseCode' | 'commonName' | 'scientificName' | 'symptoms' | 'treatmentProtocol'> | null>(null);
  const [loadingDiseaseDetail, setLoadingDiseaseDetail] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const quickRequestRef = useRef<string | null>(null);
  const pendingPickerRef = useRef<{ target: 'main' | 'angle'; slot: number; revision: number } | null>(null);

  useLayoutEffect(() => {
    const input = fileInputRef.current;
    if (!input) return;
    // Input chỉ tồn tại ở màn chẩn đoán; gắn lại listener khi quay về màn này.
    const handleCancel = () => { pendingPickerRef.current = null; };
    input.addEventListener('cancel', handleCancel);
    return () => { input.removeEventListener('cancel', handleCancel); };
  }, [activeView]);

  // A synchronous ref lets async callbacks and same-tick events see the latest
  // intent before React commits. The reducer resets plant/images/result atomically.
  const updateSession = useCallback((action: DiagnosisSessionAction) => {
    const previous = sessionRef.current;
    const next = diagnosisSessionReducer(previous, action);
    if (action.type === 'start') {
      consultRequestScope.invalidate();
      detailRequestScope.invalidate();
      feedbackRequestScope.invalidate();
      setConsultingGemini(false);
      setDetailModalDisease(null);
      setFeedbackModalOpen(false);
      setSubmittingFeedback(false);
    }
    if (next.revision !== previous.revision) {
      requestScope.invalidate();
      consultRequestScope.invalidate();
      detailRequestScope.invalidate();
      feedbackRequestScope.invalidate();
      analyzingRef.current = false;
      pendingPickerRef.current = null;
      setAnalyzing(false);
      setScanStep(0);
      setShowImageResult(false);
      setUploadQualityWarning(null);
      setConsultingGemini(false);
      setSubmittingFeedback(false);
      setLoadingDiseaseDetail(false);
      setFeedback(null);
      setFeedbackSubmitted(false);
      setFeedbackModalOpen(false);
      setFeedbackComment('');
      setDetailModalDisease(null);
      setShowToast(false);
    }
    sessionRef.current = next;
    setSession(next);
    return next;
  }, [requestScope, consultRequestScope, detailRequestScope, feedbackRequestScope]);

  const setErrorMessage = useCallback((message: string | null) => {
    updateSession({ type: 'error', message });
  }, [updateSession]);

  // Callback bất đồng bộ không dùng query được đóng gói từ lần render cũ.
  const updateSearchParams = useCallback((mutate: (params: URLSearchParams) => void, replace = true) => {
    const params = new URLSearchParams(searchParamsRef.current);
    mutate(params);
    searchParamsRef.current = params;
    setSearchParams(params, { replace });
  }, [setSearchParams]);

  const handleViewChange = (view: 'diagnosis' | 're-evaluation') => {
    if (view === activeViewRef.current) return;
    activeViewRef.current = view;
    requestScope.invalidate();
    pendingPickerRef.current = null;
    updateSearchParams((params) => {
      if (view === 're-evaluation') params.set('view', 're-evaluation');
      else params.delete('view');
      params.delete('quick');
    }, false);
  };

  const syncPlantToUrl = useCallback((id: number | string) => {
    updateSearchParams((params) => {
      params.set('plantId', String(id)); // Giữ rõ lựa chọn "Không liên kết" bằng plantId=0.
      params.delete('quick');
      params.delete('historyId');
    });
  }, [updateSearchParams]);

  const choosePlant = useCallback((id: number | string) => {
    if (analyzingRef.current || sessionRef.current.plantId === String(id)) return;
    const next = updateSession({ type: 'select-plant', plantId: id });
    syncPlantToUrl(next.plantId);
  }, [syncPlantToUrl, updateSession]);

  // Đồng bộ URL từ điều hướng ngoài trước khi nhận phản hồi bất đồng bộ.
  useLayoutEffect(() => {
    searchParamsRef.current = searchParams;
    if (activeViewRef.current !== activeView) {
      activeViewRef.current = activeView;
      requestScope.invalidate();
      pendingPickerRef.current = null;
      analyzingRef.current = false;
      setAnalyzing(false);
      setScanStep(0);
    }
    // Không cho quick thiếu cây tự chọn cây đầu tiên khi vườn tải xong.
    if (searchParams.get('quick') === 'true' && !plantIdParam) {
      // Đồng bộ ý định điều hướng trước paint, tránh tự chọn cây ngoài ý muốn.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      updateSession({ type: 'keep-selection' });
    }
    // Không coi danh sách chưa tải được là bằng chứng cây đã bị xóa.
    updateSession({ type: 'navigate', plantId: plantIdParam, availablePlantIds: hasLoadedPlants ? plants.map((p) => p.id) : undefined });
  }, [searchParams, activeView, plantIdParam, hasLoadedPlants, plants, requestScope, updateSession]);

  const refreshPlants = useCallback(async () => {
    const request = gardenRequestScope.begin();
    try {
      const userPlants = await gardenApiService.getUserPlants(undefined, { throwOnError: true });
      if (!request.isCurrent()) return;
      plantsRef.current = userPlants;
      hasLoadedPlantsRef.current = true;
      setPlants(userPlants);
      setHasLoadedPlants(true);
      setGardenError(null);
      updateSession({ type: 'garden-loaded', plantIds: userPlants.map((plant) => plant.id) });
    } catch (err) {
      if (request.isCurrent()) {
        setGardenError(`Không thể tải danh sách cây. ${diagnosisErrorMessage(err)}`);
      }
    } finally {
      if (request.isCurrent()) setLoadingPlants(false);
    }
  }, [gardenRequestScope, updateSession]);

  useEffect(() => {
    // Initial network load shares the same latest-only guard as event refreshes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshPlants();
    const handlePlantAdded = () => { setLoadingPlants(true); void refreshPlants(); };
    window.addEventListener('garden:plant-added', handlePlantAdded);
    return () => {
      gardenRequestScope.invalidate();
      window.removeEventListener('garden:plant-added', handlePlantAdded);
    };
  }, [gardenRequestScope, refreshPlants]);

  useEffect(() => {
    let cancelled = false;
    gardenApiService.getDiagnosisHistory(0, 6)
      .then((history) => {
        if (!cancelled && Array.isArray(history?.content)) setHistoryList(history.content);
      })
      .catch((err) => console.warn('Không thể tải lịch sử chẩn đoán:', err))
      .finally(() => { if (!cancelled) setLoadingHistory(false); });
    return () => { cancelled = true; };
  }, []);

  // Cây đang được chọn từ vườn của người dùng
  const selectedPlant = useMemo(() => {
    if (selectedPlantId === '0') {
      return null;
    }
    return plants.find((p) => String(p.id) === String(selectedPlantId)) || null;
  }, [plants, selectedPlantId]);

  // No eager fetch writes into a shared selectedFile: resolve a reference only
  // inside the diagnosis request, using that request's immutable input snapshot.
  const profileImage = useMemo(() => getPlantProfileImage(selectedPlant), [selectedPlant]);

  const diagnosisImages = useMemo(() => getDiagnosisImages(session, profileImage), [session, profileImage]);
  const displayedImage = getDiagnosisMainImage(session, profileImage);
  const imagePreviewUrl = displayedImage?.previewUrl || '';
  const fileName = displayedImage?.name || '';
  const fileSizeText = displayedImage?.sizeText || '';
  const imageSource = displayedImage?.source || 'none';
  const activeAngleSlot = session.activeSlot;

  useEffect(() => {
    const inUse = new Set([session.mainImage?.previewUrl, session.referenceImage?.previewUrl, ...session.uploads.map((image) => image?.previewUrl)]);
    for (const url of ownedPreviewUrls.current) {
      if (!inUse.has(url)) {
        URL.revokeObjectURL(url);
        ownedPreviewUrls.current.delete(url);
      }
    }
  }, [session.mainImage, session.referenceImage, session.uploads]);

  useLayoutEffect(() => {
    const urls = ownedPreviewUrls.current;
    return () => {
      requestScope.invalidate();
      consultRequestScope.invalidate();
      detailRequestScope.invalidate();
      feedbackRequestScope.invalidate();
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, [requestScope, consultRequestScope, detailRequestScope, feedbackRequestScope]);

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
    const score = diagnosisResult?.confidenceScore;
    if (score == null || !Number.isFinite(score)) return 0;
    return Math.max(0, Math.min(100, Math.round(score > 1 ? score : score * 100)));
  }, [diagnosisResult]);

  const isValidImageFile = (file: File): boolean => {
    const isImageMime = file.type ? file.type.startsWith('image/') : false;
    const isImageExt = /\.(jpe?g|png|webp|jfif)$/i.test(file.name);
    if (!isImageMime && !isImageExt) {
      setErrorMessage('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP).');
      return false;
    }
    if (file.size === 0) {
      setErrorMessage('Tệp ảnh trống. Vui lòng chọn ảnh khác.');
      return false;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Kích thước ảnh tối đa là 15MB.');
      return false;
    }
    return true;
  };

  const processImageFiles = (files: File[], target: 'main' | 'angle', startSlot = 0) => {
    if (analyzingRef.current || !files.length) return;
    const current = sessionRef.current;
    const currentPlant = plantsRef.current.find((plant) => String(plant.id) === current.plantId);
    const mainImage = getDiagnosisMainImage(current, getPlantProfileImage(currentPlant));
    if (target === 'main') {
      if (files.length > 3) {
        setErrorMessage('Chỉ được gửi tối đa 3 ảnh, bao gồm ảnh chính.');
        return;
      }
    } else {
      const nextAngles = current.uploads.map(Boolean);
      if (startSlot < 0 || startSlot + files.length > nextAngles.length) {
        setErrorMessage('Chỉ được gửi tối đa 3 ảnh. Hãy chọn lại số ảnh phù hợp với các ô còn lại.');
        return;
      }
      files.forEach((_file, index) => { nextAngles[startSlot + index] = true; });
      const occupied = nextAngles.filter(Boolean).length;
      if (occupied + (mainImage ? 1 : 0) > 3) {
        setErrorMessage('Chỉ được gửi tối đa 3 ảnh, bao gồm ảnh chính. Hãy xóa bớt ảnh góc trước khi thêm.');
        return;
      }
    }
    if (!files.every(isValidImageFile)) return;
    const images = files.map((file): DiagnosisImage => {
      const previewUrl = URL.createObjectURL(file);
      ownedPreviewUrls.current.add(previewUrl);
      return { file, previewUrl, name: file.name, sizeText: `${(file.size / (1024 * 1024)).toFixed(1)} MB`, source: 'upload' };
    });
    if (target === 'main') {
      updateSession({ type: 'upload-main', images });
      syncPlantToUrl('0');
    } else {
      updateSession({ type: 'upload', startSlot, images, mainImage });
    }
  };

  useEffect(() => {
    const files = diagnosisImages.map((image) => image.file).filter((file): file is File => file !== null);
    const revision = session.revision;
    let cancelled = false;
    const isCurrent = () => !cancelled && revision === sessionRef.current.revision;
    if (files.length) {
      Promise.all(files.map(assessImageQuality))
        .then((hints) => { if (isCurrent()) setUploadQualityWarning(mergeQualityHints(hints).message); })
        .catch(() => { if (isCurrent()) setUploadQualityWarning(null); });
    }
    return () => { cancelled = true; };
  }, [diagnosisImages, session.revision]);

  const cancelPendingQuick = () => {
    if (searchParamsRef.current.get('quick') !== 'true') return;
    quickRequestRef.current = searchParamsRef.current.get('plantId') || 'missing';
    updateSearchParams((params) => { params.delete('quick'); });
  };

  const openSlotPicker = (slot: number) => {
    if (analyzingRef.current) return;
    // Không để chi tiết lịch sử đang tải hay quick tự chạy khi chủ động chọn ảnh.
    requestScope.invalidate();
    cancelPendingQuick();
    updateSession({ type: 'activate-slot', slot });
    pendingPickerRef.current = { target: 'angle', slot, revision: sessionRef.current.revision };
    fileInputRef.current?.click();
  };

  const openMainPicker = () => {
    if (analyzingRef.current) return;
    requestScope.invalidate();
    cancelPendingQuick();
    updateSession({ type: 'keep-selection' });
    pendingPickerRef.current = { target: 'main', slot: 0, revision: sessionRef.current.revision };
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const picker = pendingPickerRef.current;
    pendingPickerRef.current = null;
    e.target.value = '';
    // A native picker may finish after URL navigation; never attach its old
    // selection to the new plant/session.
    if (!picker || picker.revision !== sessionRef.current.revision) return;
    processImageFiles(files, picker.target, picker.slot);
  };

  const clearAngleSlot = (slot: number) => {
    if (!analyzingRef.current) updateSession({ type: 'clear-slot', slot });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!analyzingRef.current) setIsDragOver(true);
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
    processImageFiles(Array.from(e.dataTransfer.files), 'main');
  };

  // Nút dùng lại ảnh hồ sơ thay ảnh chính, không ảnh hưởng các góc đã chọn.
  const handleUsePlantImage = () => {
    if (analyzingRef.current || !profileImage) return;
    updateSession({ type: 'use-profile', image: profileImage });
  };

  // Manual and quick diagnosis share one path: snapshot before the first await,
  // lock every input, abort/invalidate on navigation, check again before effects.
  const handleRunDiagnosis = useCallback(async () => {
    if (analyzingRef.current || loadingPlants) return;
    const current = sessionRef.current;
    if (current.plantId !== '0' && !hasLoadedPlantsRef.current) {
      setErrorMessage('Chưa thể xác nhận cây đã chọn vì danh sách vườn chưa tải được. Vui lòng tải lại.');
      return;
    }
    const plant = plantsRef.current.find((p) => String(p.id) === current.plantId);
    const snapshot = createDiagnosisSnapshot(current, getPlantProfileImage(plant), plant?.plantName);
    if (!snapshot.images.length) {
      setErrorMessage('Vui lòng tải lên ảnh lá cây hoặc chọn cây có ảnh trong vườn trước khi chẩn đoán.');
      return;
    }
    if (snapshot.plantId && !plant) {
      setErrorMessage('Cây đã chọn không còn trong vườn. Vui lòng chọn lại cây.');
      return;
    }

    updateSession({ type: 'start', image: snapshot.images[0] });
    const request = requestScope.begin();
    const isCurrent = () => request.isCurrent() && sessionRef.current.revision === snapshot.revision;
    analyzingRef.current = true;
    setAnalyzing(true);
    setShowImageResult(false);
    setFeedback(null);
    setFeedbackSubmitted(false);
    setScanStep(1);
    const timer1 = setTimeout(() => { if (isCurrent()) setScanStep(2); }, 400);
    const timer2 = setTimeout(() => { if (isCurrent()) setScanStep(3); }, 900);

    try {
      const files = await resolveDiagnosisFiles(snapshot, request.signal);
      if (!isCurrent()) return;
      const result = await gardenApiService.diagnosePlant(files, snapshot.plantId, true, request.signal);
      if (!isCurrent()) return;
      if (!result || result.diagnosisStatus === 'FAILED') {
        throw new Error(result?.warningMessage || 'Không thể hoàn thành chẩn đoán. Vui lòng thử lại với ảnh mới.');
      }
      if (result.plantId && result.plantId !== snapshot.plantId) {
        throw new Error('Kết quả trả về không khớp cây đã chọn. Vui lòng thử lại.');
      }
      const resWithPlant = { ...result, plantId: snapshot.plantId, plantName: snapshot.plantName };
      updateSession({ type: 'result', revision: snapshot.revision, result: resWithPlant });
      setShowImageResult(true);

      const healthy = (result.diseaseCode || '').toLowerCase().includes('healthy') ||
        (result.commonName || '').toLowerCase().includes('khỏe mạnh');
      if (snapshot.plantId) {
        const healthStatus: PlantDTO['healthStatus'] = healthy ? 'HEALTHY' : 'DISEASED';
        const updatedPlants = plantsRef.current.map((p) => p.id === snapshot.plantId ? { ...p, healthStatus } : p);
        plantsRef.current = updatedPlants;
        setPlants(updatedPlants);
        window.dispatchEvent(new CustomEvent('garden:plant-updated'));
      }
      // Persist only a durable server image URL, not a revoked upload blob URL.
      try {
        localStorage.setItem(snapshot.plantId ? `plantcare_saved_diagnosis_${snapshot.plantId}` : 'plantcare_latest_free_diagnosis',
          JSON.stringify({
            ...resWithPlant,
            plantName: snapshot.plantName || 'Chẩn đoán tự do',
            imageUrl: result.originalImageUrl,
            createdAt: result.createdAt || new Date().toISOString(),
          }));
      } catch (err) {
        console.warn('Không thể lưu bộ nhớ chẩn đoán trên thiết bị:', err);
      }
      // History refresh must not keep the input controls locked or update a
      // session that has since moved to another plant/image/history entry.
      void gardenApiService.getDiagnosisHistory(0, 6)
        .then((history) => { if (isCurrent() && Array.isArray(history?.content)) setHistoryList(history.content); })
        .catch(() => { /* The diagnosis itself has already succeeded. */ });
    } catch (err) {
      if (isCurrent()) updateSession({ type: 'error', revision: snapshot.revision, message: diagnosisErrorMessage(err) });
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      if (isCurrent()) {
        analyzingRef.current = false;
        setAnalyzing(false);
        setScanStep(0);
      }
    }
  }, [loadingPlants, requestScope, setErrorMessage, updateSession]);

  const quickParam = searchParams.get('quick');
  useEffect(() => {
    if (quickParam !== 'true') {
      quickRequestRef.current = null;
      return;
    }
    if (searchParamsRef.current.get('quick') !== 'true') return;
    if (activeView !== 'diagnosis' || loadingPlants || session.urlPlantId !== plantIdParam) return;
    if (pendingPickerRef.current) {
      quickRequestRef.current = plantIdParam || 'missing';
      updateSearchParams((params) => { params.delete('quick'); });
      return;
    }
    const key = plantIdParam || 'missing';
    if (quickRequestRef.current === key) return;
    quickRequestRef.current = key;
    updateSearchParams((params) => { params.delete('quick'); });
    // Chẩn đoán nhanh phải có cây cụ thể, không âm thầm lấy cây đầu danh sách.
    if (!plantIdParam || !hasLoadedPlants || !selectedPlant || String(selectedPlant.id) !== plantIdParam) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setErrorMessage(hasLoadedPlants
        ? 'Không tìm thấy cây cần chẩn đoán trong vườn. Vui lòng chọn lại cây và ảnh.'
        : 'Chưa tải được danh sách cây để chẩn đoán nhanh. Vui lòng tải lại.');
      return;
    }
    void handleRunDiagnosis();
  }, [quickParam, activeView, loadingPlants, hasLoadedPlants, session.urlPlantId, plantIdParam, selectedPlant, handleRunDiagnosis, updateSearchParams, setErrorMessage]);

  const handleSelectHistoryItem = async (historyId: number) => {
    if (analyzingRef.current || activeViewRef.current !== 'diagnosis') return;
    // Giữ ý định xem lịch sử ngay cả khi danh sách vườn đầu tiên về muộn.
    updateSession({ type: 'keep-selection' });
    const request = requestScope.begin();
    const revision = sessionRef.current.revision;
    try {
      setErrorMessage(null);
      const detail = await gardenApiService.getDiagnosisDetail(historyId, request.signal);
      if (!request.isCurrent() || revision !== sessionRef.current.revision || !detail) return;
      // Trước lần tải vườn thành công, chưa thể kết luận cây lịch sử bị xóa.
      const linkedPlantId = detail.plantId && (!hasLoadedPlantsRef.current || plantsRef.current.some((p) => p.id === detail.plantId))
        ? String(detail.plantId) : '0';
      updateSession({
        type: 'history',
        result: detail,
        plantId: linkedPlantId,
        image: detail.originalImageUrl ? {
          file: null,
          previewUrl: normalizeImageUrl(detail.originalImageUrl),
          name: `Lần quét #${detail.historyId || historyId}`,
          sizeText: 'Lịch sử đã lưu',
          source: 'history',
        } : null,
      });
      syncPlantToUrl(linkedPlantId);
      setShowImageResult(true);
    } catch (err) {
      if (request.isCurrent() && revision === sessionRef.current.revision) setErrorMessage(diagnosisErrorMessage(err));
    }
  };

  // Gửi phản hồi hữu ích (Helpful feedback)
  const handleSendHelpfulFeedback = async () => {
    if (feedbackSubmitted) return;
    const request = feedbackRequestScope.begin();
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
        if (request.isCurrent()) setErrorMessage(diagnosisErrorMessage(err));
        return;
      }
    }
    if (!request.isCurrent()) return;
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
    const request = feedbackRequestScope.begin();
    try {
      setSubmittingFeedback(true);
      await gardenApiService.submitFeedback({
        diagnosisHistoryId: diagnosisResult.historyId,
        isAccurate: false,
        feedbackType,
        userComment: feedbackComment.trim() || undefined,
      });
      if (!request.isCurrent()) return;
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
      if (!request.isCurrent()) return;
      console.error('Lỗi khi gửi báo sai:', err);
      setToastContent({
        title: 'Không thể gửi phản hồi',
        desc: getErrorMessage(err),
      });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    } finally {
      if (request.isCurrent()) setSubmittingFeedback(false);
    }
  };

  // Xem chi tiết bệnh dự đoán khác từ API
  const handleViewPredictionDetail = async (diseaseCode: string) => {
    const request = detailRequestScope.begin();
    const result = sessionRef.current.result;
    const isCurrent = () => request.isCurrent() && sessionRef.current.result === result;
    try {
      setLoadingDiseaseDetail(true);
      const diseaseData = await gardenApiService.getDiseaseByCode(diseaseCode);
      if (isCurrent()) setDetailModalDisease(diseaseData);
    } catch (err) {
      if (isCurrent()) setErrorMessage(diagnosisErrorMessage(err));
    } finally {
      if (request.isCurrent()) setLoadingDiseaseDetail(false);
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
    const current = sessionRef.current;
    const result = current.result;
    if (!result?.historyId || analyzingRef.current) return;
    const request = consultRequestScope.begin();
    const isCurrent = () => request.isCurrent() && current.revision === sessionRef.current.revision &&
      sessionRef.current.result?.historyId === result.historyId;
    try {
      setConsultingGemini(true);
      const updated = await gardenApiService.consultGemini(result.historyId, request.signal);
      if (!isCurrent()) return;
      updateSession({ type: 'result', revision: current.revision, result: {
        ...result,
        geminiAdvice: updated.consultError ? undefined : updated.geminiAdvice,
        aiConsult: updated.consultError ? undefined : updated.aiConsult,
        consultError: updated.consultError,
      } });
    } catch (err) {
      if (isCurrent()) updateSession({ type: 'result', revision: current.revision, result: {
        ...result, geminiAdvice: undefined, aiConsult: undefined, consultError: diagnosisErrorMessage(err),
      } });
    } finally {
      if (isCurrent()) setConsultingGemini(false);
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
          disabled={analyzing}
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
          disabled={analyzing}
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
          onSelectPlantId={choosePlant}
          onNavigateToDiagnose={() => handleViewChange('diagnosis')}
          onStatusUpdate={() => { void refreshPlants(); }}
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
              Bạn có thể gửi tối đa 3 ảnh của cùng một cây để AI đối chiếu nhiều góc;
              nhãn ô chỉ là gợi ý, không bắt buộc đúng vị trí.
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
                  disabled={analyzing}
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                />

                <p className="text-[11px] font-semibold text-slate-700">Ảnh góc chụp bổ sung</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {ANGLE_SLOTS.map((slot, idx) => {
                    const preview = session.uploads[idx]?.previewUrl;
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
                            disabled={analyzing}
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
                          disabled={analyzing}
                          onClick={() => openSlotPicker(idx)}
                          className="w-full text-left cursor-pointer disabled:cursor-not-allowed"
                          aria-label={filled ? `Thay ${slot.label}` : `Tải ${slot.label}`}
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

                <p className="text-[11px] font-semibold text-slate-700">Ảnh chính</p>
                {/* Inspection viewport with drag-and-drop and classification summary. */}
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
                      key={imagePreviewUrl}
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
                          {scanStep === 1 && 'Đang chuẩn bị ảnh đã chọn...'}
                          {scanStep === 2 && 'Đang phân tích hình thái lá cây...'}
                          {scanStep === 3 && 'Đang tổng hợp kết quả từ mô hình AI...'}
                        </div>
                        <div className="text-[11px] text-slate-300 mt-1">
                          Giữ nguyên cây và ảnh trong khi chờ kết quả
                        </div>
                      </div>
                    )}

                    {/* Classification result only: no fabricated bounding box or plant count. */}
                    {diagnosisResult && showImageResult && !analyzing && (
                      <>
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
                            {fileName || 'Ảnh đã sẵn sàng'}
                          </div>
                          <div className="text-[10px] text-emerald-300 font-medium">
                            {imageSource === 'plant' ? 'Ảnh hồ sơ cây đã chọn'
                              : imageSource === 'history' ? 'Ảnh của ca chẩn đoán đã lưu'
                              : 'Ảnh tải lên • Chưa chẩn đoán'}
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
                    {diagnosisImages.length > 0 && (
                      <p className="text-[11px] text-slate-600 mb-3">Các ảnh góc phía trên vẫn sẽ được gửi nếu bạn không chọn ảnh chính.</p>
                    )}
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
                        disabled={analyzing}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition cursor-pointer"
                      >
                        <RefreshCw size={12} />
                        <span>Chọn ảnh khác</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs pt-0.5 text-slate-500">
                    <span className="text-[11px] italic">Chưa chọn ảnh chính</span>
                    <button
                      type="button"
                      onClick={() => openMainPicker()}
                      disabled={analyzing}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 text-[#00b074] hover:bg-emerald-100 px-3 py-1 text-xs font-semibold transition cursor-pointer"
                    >
                      <UploadCloud size={13} />
                      <span>Chọn ảnh từ máy</span>
                    </button>
                  </div>
                )}

                <p className="text-[11px] text-slate-500 leading-snug">
                  Tải ảnh chính mới sẽ bắt đầu chẩn đoán tự do và xóa các ảnh góc của ca trước. Nếu chọn nhiều tệp, ảnh đầu là ảnh chính, các ảnh sau được đưa vào ô góc. Để gắn ảnh với cây trong vườn, hãy chọn cây sau khi tải ảnh.
                </p>

                {uploadQualityWarning && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl border border-amber-200 bg-[#fffbeb] p-3 text-[11px] text-amber-900"
                  >
                    <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-600" />
                    <p className="leading-snug">{uploadQualityWarning}</p>
                  </div>
                )}

                {gardenError && (
                  <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-start gap-2">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                    <span className="leading-snug">{gardenError}</span>
                    <button type="button" className="ml-auto shrink-0 underline" onClick={() => {
                      setLoadingPlants(true);
                      void refreshPlants();
                    }}>
                      Thử lại
                    </button>
                  </div>
                )}

                {/* Error banner if any */}
                {errorMessage && (
                  <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-start gap-2">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                    <span className="leading-snug flex-1">{errorMessage}</span>
                    <button
                      type="button"
                      onClick={() => setErrorMessage(null)}
                      className="shrink-0 text-rose-500 hover:text-rose-800 cursor-pointer"
                      aria-label="Đóng thông báo lỗi"
                    >
                      <X size={14} />
                    </button>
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
                      {hasLoadedPlants ? `${plants.length} cây có sẵn` : 'Chưa xác định danh sách cây'}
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
                      disabled={analyzing}
                      onChange={(e) => choosePlant(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00b074]/30 cursor-pointer"
                    >
                      {!hasLoadedPlants ? (
                        <>
                          <option value="0">-- Không liên kết (Chẩn đoán tự do) --</option>
                          {selectedPlantId !== '0' && <option value={selectedPlantId}>-- Chưa tải được cây đã chọn --</option>}
                        </>
                      ) : plants.length > 0 ? (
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
                              key={`${selectedPlant.id}:${selectedPlant.imageUrl}`}
                              src={normalizeImageUrl(selectedPlant.imageUrl)}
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
                            <span>{imageSource === 'plant' ? 'Đang dùng ảnh hồ sơ làm ảnh chính' : 'Có thể dùng ảnh hồ sơ làm ảnh chính'}</span>
                          </span>
                          <button
                            type="button"
                            onClick={handleUsePlantImage}
                            disabled={analyzing}
                            className="text-[11px] font-semibold text-[#00b074] hover:underline cursor-pointer disabled:opacity-50"
                          >
                            Dùng ảnh hồ sơ làm ảnh chính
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
                    hasLoadedPlants && !loadingPlants && (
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
                    {selectedPlantId !== '0' && !selectedPlant
                      ? 'Chưa xác minh được cây đã chọn. Vui lòng tải lại danh sách vườn trước khi chẩn đoán.'
                      : selectedPlant
                        ? 'Ảnh chính và các góc gửi lên được hiểu là của cây đã chọn; kết quả ghi vào lịch sử cây đó và đồng bộ sức khỏe.'
                        : 'Không chọn cây: chẩn đoán tự do, kết quả lưu lịch sử cá nhân, không gán hồ sơ cây.'}
                  </p>
                </div>

                <p className="text-[11px] text-slate-600" aria-live="polite">
                  {diagnosisImages.length ? `Sẽ gửi ${diagnosisImages.length} ảnh: ${diagnosisImages.map((image) => image.name).join(', ')}` : 'Chưa có ảnh để gửi.'}
                </p>

                {/* Run Analysis Button */}
                <button
                  type="button"
                  disabled={analyzing || loadingPlants}
                  onClick={handleRunDiagnosis}
                  className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition cursor-pointer ${
                    analyzing || loadingPlants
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
                      <span className="text-slate-500 text-[11px]">Điểm mô hình phân loại</span>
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
                      <strong>{diagnosisResult.plantName || 'cây này'}</strong>?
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

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                  <div className="text-xs text-slate-500 w-full sm:w-auto">
                    {diagnosisResult.plantId ? (
                      <span>
                        Lịch sử cây <strong>{diagnosisResult.plantName || `#${diagnosisResult.plantId}`}</strong>
                      </span>
                    ) : (
                      <span>Chẩn đoán tự do — đã lưu lịch sử cá nhân</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleViewChange('re-evaluation')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-98 px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition cursor-pointer"
                  >
                    <Activity size={14} className="text-[#00b074]" />
                    <span>Thẩm định lại sau điều trị &rarr;</span>
                  </button>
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
                      <span>Chuẩn bị ảnh</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Tự động lấy ảnh cây trong vườn hoặc tải ảnh rõ nét. Nên chụp cận lá để kết quả tốt nhất.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Scan size={14} className="text-[#0284c7]" />
                      <span>Phân tích hình ảnh</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Mô hình AI phân loại ảnh theo các nhóm bệnh được hỗ trợ; không đếm cây trong ảnh.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <BriefcaseMedical size={14} className="text-emerald-600" />
                      <span>Hướng dẫn chăm sóc</span>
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
                      onChange={(e) => setFeedbackType(e.target.value as typeof feedbackType)}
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

        </>
      )}
    </div>
  );
};

export default AiDiagnosisView;
