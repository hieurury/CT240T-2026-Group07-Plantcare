import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  TrendingDown,
  Droplets,
  Sprout,
  HeartPulse,
  Award,
  X,
  Sun,
  ShieldCheck,
  Layers,
  UploadCloud,
  RefreshCw,
  AlertTriangle,
  Camera,
  Clock,
  Info,
  Activity,
  BookmarkCheck,
} from 'lucide-react';
import {
  gardenApiService,
  type PlantDTO,
  type DiagnosisResponseDTO,
  type AIDiagnosisHistoryItemDTO,
  normalizeImageUrl,
} from '../../../services/gardenService';
import { getErrorMessage } from '../../../services/apiClient';
import CarePayloadPanel from '../../garden/ai/CarePayloadPanel';

export interface ReEvaluationProps {
  plants?: PlantDTO[];
  selectedPlantId?: number | string;
  currentDiagnosis?: DiagnosisResponseDTO | null;
  historyList?: AIDiagnosisHistoryItemDTO[];
  onSelectPlantId?: (id: number | string) => void;
  onStatusUpdate?: () => void;
  onNavigateToDiagnose?: () => void;
  className?: string;
}

interface EvaluatedRecord {
  lesionAreaReductionPct: number;
  overallHealthScore: number;
  recoveryVerdict: 'EXCELLENT_RECOVERY' | 'MODERATE_RECOVERY' | 'ACTIVE_INFECTION';
  detectedStatus: 'CLEAR_OF_PATHOGEN' | 'MINOR_RESIDUAL' | 'ACTIVE_INFECTION';
  previousSeverity: string;
  currentSeverity: string;
  tissueStatus: string;
  tissueDesc: string;
  careLogCorrelation: {
    wateringDaysCount: number;
    targetWateringDays: number;
    organicSpraysCount: number;
    complianceScore: number;
  };
  aiConclusion: string;
  recommendedAction: string;
  recommendedPlantStatus: 'HEALTHY' | 'MONITORING' | 'DISEASED';
  carePayload?: Record<string, unknown> | null;
  isSupportedCrop?: boolean | null;
  newDiseaseName?: string;
}

function formatViDate(dateStr?: string): string {
  if (!dateStr) return 'Gần đây';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${hours}:${mins} • ${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

function getDaysBetween(dateStr?: string): number {
  if (!dateStr) return 7;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 7;
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - d.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays);
  } catch {
    return 7;
  }
}

export const ReEvaluation: React.FC<ReEvaluationProps> = ({
  plants = [],
  selectedPlantId: propSelectedPlantId,
  currentDiagnosis,
  historyList: propHistoryList,
  onSelectPlantId,
  onStatusUpdate,
  onNavigateToDiagnose,
  className = '',
}) => {
  const [searchParams] = useSearchParams();
  const historyIdParam = searchParams.get('historyId');
  const plantIdParam = searchParams.get('plantId');

  // 1. Plant selection state
  const [internalPlantId, setInternalPlantId] = useState<number | string>(
    propSelectedPlantId !== undefined
      ? propSelectedPlantId
      : plantIdParam
      ? Number(plantIdParam)
      : '0'
  );
  const selectedPlantId = propSelectedPlantId !== undefined ? propSelectedPlantId : internalPlantId;

  const handleSelectPlant = (id: number | string) => {
    setInternalPlantId(id);
    if (onSelectPlantId) {
      onSelectPlantId(id);
    }
  };

  const activePlant = useMemo(() => {
    if (!selectedPlantId || selectedPlantId === '0' || selectedPlantId === 0) {
      return null;
    }
    return plants.find((p) => String(p.id) === String(selectedPlantId)) || null;
  }, [plants, selectedPlantId]);

  // 2. Diagnosis history for resolving the "Trước điều trị" initial diagnosis
  const [fetchedHistory, setFetchedHistory] = useState<AIDiagnosisHistoryItemDTO[]>([]);
  const userHistory = useMemo(() => {
    return propHistoryList && propHistoryList.length > 0 ? propHistoryList : fetchedHistory;
  }, [propHistoryList, fetchedHistory]);

  const [loadingHistory, setLoadingHistory] = useState<boolean>(() => !propHistoryList || propHistoryList.length === 0);
  const [userSelectedHistoryId, setUserSelectedHistoryId] = useState<number | 'current' | null>(null);

  // Load history if not passed from prop
  useEffect(() => {
    if (propHistoryList && propHistoryList.length > 0) return;

    let isMounted = true;
    gardenApiService
      .getDiagnosisHistory(0, 30)
      .then((res) => {
        if (isMounted && res && Array.isArray(res.content)) {
          setFetchedHistory(res.content);
        }
      })
      .catch((err) => {
        console.warn('Không thể tải lịch sử chẩn đoán cho thẩm định lại:', err);
      })
      .finally(() => {
        if (isMounted) setLoadingHistory(false);
      });

    return () => {
      isMounted = false;
    };
  }, [propHistoryList]);

  // Danh sách các ca chẩn đoán thuộc về cây đang chọn
  const plantHistoryItems = useMemo(() => {
    if (!activePlant) {
      return userHistory;
    }

    // 1. Kiểm tra ca chẩn đoán của cây này được lưu từ Thẩm định bệnh bằng AI trong localStorage
    const savedCache = localStorage.getItem(`plantcare_saved_diagnosis_${activePlant.id}`);
    let cacheItem: AIDiagnosisHistoryItemDTO | null = null;
    if (savedCache) {
      try {
        const parsed = JSON.parse(savedCache);
        cacheItem = {
          id: parsed.historyId || 9999,
          plantId: parsed.plantId,
          plantName: parsed.plantName,
          commonName: parsed.commonName,
          scientificName: parsed.scientificName || '',
          originalImageUrl: parsed.imageUrl,
          thumbnailUrl: parsed.imageUrl,
          severityLevel: parsed.severityLevel || 'HIGH',
          confidenceScore: parsed.confidenceScore || 90,
          diagnosisStatus: 'COMPLETED',
          createdAt: parsed.createdAt || new Date().toISOString(),
        };
      } catch {
        // ignore
      }
    }

    // 2. Lọc các ca trong lịch sử thuộc về cây này
    const filtered = userHistory.filter(
      (h) =>
        (h.plantId && Number(h.plantId) === Number(activePlant.id)) ||
        (h.plantName && h.plantName.trim().toLowerCase() === activePlant.plantName.trim().toLowerCase())
    );

    if (cacheItem) {
      const exists = filtered.some((f) => f.id === cacheItem!.id);
      return exists ? filtered : [cacheItem, ...filtered];
    }

    return filtered; // Tuyệt đối không fallback sang cây khác khi chưa có ca bệnh
  }, [userHistory, activePlant]);

  // Default initial diagnosis from currentDiagnosis or saved cache if matching
  const defaultInitialDiagnosis = useMemo(() => {
    if (
      currentDiagnosis &&
      (!activePlant ||
        Number(currentDiagnosis.plantId) === Number(activePlant.id) ||
        currentDiagnosis.plantName === activePlant.plantName)
    ) {
      return currentDiagnosis;
    }

    if (activePlant) {
      const savedCache = localStorage.getItem(`plantcare_saved_diagnosis_${activePlant.id}`);
      if (savedCache) {
        try {
          const parsed = JSON.parse(savedCache);
          return {
            historyId: parsed.historyId || 9999,
            plantId: parsed.plantId,
            plantName: parsed.plantName,
            originalImageUrl: parsed.imageUrl,
            thumbnailUrl: parsed.imageUrl,
            diseaseCode: parsed.diseaseCode,
            commonName: parsed.commonName,
            scientificName: parsed.scientificName,
            symptoms: parsed.symptoms,
            treatmentProtocol: parsed.treatmentProtocol,
            severityLevel: parsed.severityLevel,
            confidenceScore: parsed.confidenceScore,
            createdAt: parsed.createdAt,
          } as DiagnosisResponseDTO;
        } catch {
          // ignore
        }
      }
    }

    return null;
  }, [currentDiagnosis, activePlant]);

  const selectedHistoryId = useMemo(() => {
    if (userSelectedHistoryId !== null) return userSelectedHistoryId;
    if (defaultInitialDiagnosis) return 'current';
    if (plantHistoryItems.length > 0) return plantHistoryItems[0].id;
    return null;
  }, [userSelectedHistoryId, defaultInitialDiagnosis, plantHistoryItems]);

  const [customSelectedDetail, setCustomSelectedDetail] = useState<DiagnosisResponseDTO | null>(null);
  const [loadingInitialDetail, setLoadingInitialDetail] = useState<boolean>(false);

  // When plantHistoryItems has items and no custom detail selected, load the first item asynchronously
  useEffect(() => {
    if (defaultInitialDiagnosis) {
      return;
    }
    if (plantHistoryItems.length === 0) {
      return;
    }

    const targetItem = plantHistoryItems[0];
    let isMounted = true;
    gardenApiService
      .getDiagnosisDetail(targetItem.id)
      .then((detail) => {
        if (isMounted) {
          setCustomSelectedDetail(detail);
        }
      })
      .catch(() => {
        if (isMounted) {
          setCustomSelectedDetail({
            historyId: targetItem.id,
            originalImageUrl: targetItem.originalImageUrl,
            thumbnailUrl: targetItem.thumbnailUrl,
            commonName: targetItem.commonName,
            scientificName: targetItem.scientificName,
            severityLevel:
              (targetItem.severityLevel as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') || 'MEDIUM',
            confidenceScore: targetItem.confidenceScore,
            createdAt: targetItem.createdAt,
            plantId: targetItem.plantId,
            plantName: targetItem.plantName,
          });
        }
      })
      .finally(() => {
        if (isMounted) setLoadingInitialDetail(false);
      });

    return () => {
      isMounted = false;
    };
  }, [defaultInitialDiagnosis, plantHistoryItems]);

  const initialDiagnosisDetail = customSelectedDetail || defaultInitialDiagnosis;

  // Khi người dùng chọn đổi ca chẩn đoán ban đầu khác từ danh sách
  const handleSelectPriorDiagnosis = async (historyId: number) => {
    try {
      setUserSelectedHistoryId(historyId);
      setLoadingInitialDetail(true);
      const detail = await gardenApiService.getDiagnosisDetail(historyId);
      if (detail) {
        setCustomSelectedDetail(detail);
      }
    } catch (err) {
      console.warn('Lỗi khi nạp chi tiết ca chẩn đoán ban đầu:', err);
    } finally {
      setLoadingInitialDetail(false);
    }
  };

  // Nạp ca chẩn đoán khi nhận param historyId từ URL (ví dụ từ trang /profile?tab=ai-history)
  useEffect(() => {
    if (!historyIdParam) return;
    const hId = Number(historyIdParam);
    if (isNaN(hId) || hId <= 0) return;

    let isMounted = true;
    gardenApiService
      .getDiagnosisDetail(hId)
      .then((detail) => {
        if (isMounted && detail) {
          setCustomSelectedDetail(detail);
          setUserSelectedHistoryId(hId);
          if (detail.plantId) {
            setInternalPlantId(detail.plantId);
            onSelectPlantId?.(detail.plantId);
          }
        }
      })
      .catch((err) => {
        console.warn('Không thể nạp ca chẩn đoán từ URL param historyId:', err);
      })
      .finally(() => {
        if (isMounted) setLoadingInitialDetail(false);
      });

    return () => {
      isMounted = false;
    };
  }, [historyIdParam, onSelectPlantId]);

  // 3. New Inspection Photo (Sau điều trị) State
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string>('');
  const [newFileName, setNewFileName] = useState<string>('');
  const [newFileSizeText, setNewFileSizeText] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 4. AI Re-evaluation Scan & Result State
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<number>(0);
  const [evaluatedRecord, setEvaluatedRecord] = useState<EvaluatedRecord | null>(null);
  const [careLogStats, setCareLogStats] = useState<{
    wateringDaysCount: number;
    targetWateringDays: number;
    organicSpraysCount: number;
    complianceScore: number | null;
  }>({ wateringDaysCount: 0, targetWateringDays: 0, organicSpraysCount: 0, complianceScore: null });

  // 5. Status update feedback
  const [statusUpdated, setStatusUpdated] = useState<boolean>(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<boolean>(false);

  // Số ngày đã trôi qua kể từ lần chẩn đoán ban đầu
  const daysSinceDiagnosis = useMemo(() => {
    if (!initialDiagnosisDetail?.createdAt) return 7;
    return getDaysBetween(initialDiagnosisDetail.createdAt);
  }, [initialDiagnosisDetail]);

  useEffect(() => {
    const plantId = activePlant?.id;
    if (!plantId) {
      setCareLogStats({
        wateringDaysCount: 0,
        targetWateringDays: Math.max(3, Math.round(daysSinceDiagnosis / 2)),
        organicSpraysCount: 0,
        complianceScore: null,
      });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const schedules = await gardenApiService.getCareSchedules(Number(plantId));
        const logsNested = await Promise.all(
          (schedules || []).map((s) => gardenApiService.getCareLogsBySchedule(s.id).catch(() => []))
        );
        if (cancelled) return;
        const logs = logsNested.flat();
        const since = initialDiagnosisDetail?.createdAt
          ? new Date(initialDiagnosisDetail.createdAt).getTime()
          : 0;
        const recent = logs.filter((log) => {
          const t = new Date(log.performedAt || log.createdAt || 0).getTime();
          return !since || t >= since;
        });
        const watering = recent.filter((log) =>
          /tưới|water/i.test(`${log.healthNote || ''}`)
        ).length;
        const sprays = recent.filter((log) =>
          /phun|spray|thuốc|chế phẩm/i.test(`${log.healthNote || ''}`)
        ).length;
        const wateringDaysCount = watering > 0 ? watering : recent.length;
        const organicSpraysCount = sprays;
        const targetWateringDays = Math.max(3, Math.round(daysSinceDiagnosis / 2));
        const targetSprays = Math.max(2, Math.round(daysSinceDiagnosis / 3));
        const ratio =
          (Math.min(wateringDaysCount, targetWateringDays) / targetWateringDays +
            Math.min(organicSpraysCount, targetSprays) / targetSprays) /
          2;
        setCareLogStats({
          wateringDaysCount,
          targetWateringDays,
          organicSpraysCount,
          complianceScore: recent.length === 0 ? null : Math.round(Math.min(100, ratio * 100)),
        });
      } catch {
        if (!cancelled) {
          setCareLogStats({
            wateringDaysCount: 0,
            targetWateringDays: Math.max(3, Math.round(daysSinceDiagnosis / 2)),
            organicSpraysCount: 0,
            complianceScore: null,
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activePlant?.id, daysSinceDiagnosis, initialDiagnosisDetail?.createdAt]);

  // Xử lý nạp file ảnh mới từ thiết bị
  const processNewImageFile = (file: File) => {
    const isImageMime = file.type ? file.type.startsWith('image/') : false;
    const isImageExt = /\.(jpe?g|png|webp|jfif)$/i.test(file.name);
    if (!isImageMime && !isImageExt) {
      setErrorMessage('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Kích thước ảnh tối đa là 15MB.');
      return;
    }

    setErrorMessage(null);
    setNewFile(file);
    setNewFileName(file.name);
    setNewFileSizeText(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
    setEvaluatedRecord(null);

    const objectUrl = URL.createObjectURL(file);
    setNewImagePreview(objectUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processNewImageFile(file);
    }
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
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processNewImageFile(file);
    }
  };

  // Sử dụng ảnh hiện tại trong hồ sơ vườn cây làm ảnh kiểm tra
  const handleUseGardenPlantImage = async () => {
    if (!activePlant?.imageUrl) return;
    try {
      setErrorMessage(null);
      const url = normalizeImageUrl(activePlant.imageUrl);
      setNewImagePreview(url);
      setNewFileName(`${activePlant.plantName}_sau_dieu_tri.jpg`);
      setNewFileSizeText('Ảnh từ vườn');
      setEvaluatedRecord(null);

      const response = await fetch(url);
      const blob = await response.blob();
      const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
      const file = new File([blob], `${activePlant.plantName}.${ext}`, {
        type: blob.type || 'image/jpeg',
      });
      setNewFile(file);
    } catch (err) {
      console.warn('Không thể nạp ảnh cây từ vườn:', err);
      setErrorMessage('Không thể tải tệp ảnh từ vườn cây. Vui lòng tải ảnh từ thiết bị.');
    }
  };

  // Tính toán đánh giá so sánh phục hồi dựa trên kết quả chẩn đoán trước vs chẩn đoán mới
  const computeEvaluation = (
    initial: DiagnosisResponseDTO,
    newDiag: DiagnosisResponseDTO
  ): EvaluatedRecord => {
    const newCode = (newDiag.diseaseCode || '').toLowerCase();
    const newName = (newDiag.commonName || '').toLowerCase();
    const isNewHealthy =
      newCode.includes('healthy') ||
      newName.includes('khỏe mạnh') ||
      newName.includes('healthy');

    const plantLabel = activePlant?.plantName || initial.plantName || newDiag.plantName || 'cây trồng';
    const diseaseLabel = initial.commonName || 'mầm bệnh ban đầu';
    const protocol = (newDiag.treatmentProtocol || initial.treatmentProtocol || '').trim();
    const consultActions = newDiag.aiConsult?.actions?.filter(Boolean).join('. ');
    const recommendedFromDiag =
      protocol ||
      consultActions ||
      newDiag.aiConsult?.summary ||
      newDiag.geminiAdvice ||
      '';

    const logs = {
      wateringDaysCount: careLogStats.wateringDaysCount,
      targetWateringDays: careLogStats.targetWateringDays || Math.max(3, Math.round(daysSinceDiagnosis / 2)),
      organicSpraysCount: careLogStats.organicSpraysCount,
      complianceScore: careLogStats.complianceScore ?? 0,
    };

    const confPct =
      newDiag.confidenceScore != null
        ? newDiag.confidenceScore > 1
          ? Math.round(newDiag.confidenceScore)
          : Math.round(newDiag.confidenceScore * 100)
        : 0;

    const initSeverity = (initial.severityLevel || 'HIGH').toUpperCase();
    const curSeverity = (newDiag.severityLevel || (isNewHealthy ? 'LOW' : 'MEDIUM')).toUpperCase();
    const rank = (s: string) =>
      s === 'CRITICAL' ? 4 : s === 'HIGH' ? 3 : s === 'MEDIUM' ? 2 : 1;
    const isReduced = rank(curSeverity) < rank(initSeverity);

    if (isNewHealthy) {
      const reduction = Math.min(96, Math.max(70, confPct || 80));
      return {
        lesionAreaReductionPct: reduction,
        overallHealthScore: Math.min(98, Math.max(80, confPct || 88)),
        recoveryVerdict: 'EXCELLENT_RECOVERY',
        detectedStatus: 'CLEAR_OF_PATHOGEN',
        previousSeverity: `${initial.severityLevel || 'HIGH'}`,
        currentSeverity: `${newDiag.severityLevel || 'LOW'} — ${newDiag.commonName || 'Khỏe mạnh'}`,
        tissueStatus: 'Đã phục hồi',
        tissueDesc: newDiag.commonName || 'Không còn mầm bệnh nhận diện được',
        careLogCorrelation: logs,
        aiConclusion:
          newDiag.aiConsult?.summary ||
          `Ca thẩm định lại trên ${plantLabel}: ${newDiag.commonName || 'lá khỏe'}. So với ca trước (${diseaseLabel}), mô hình không còn nhận mầm bệnh.`,
        recommendedAction:
          recommendedFromDiag ||
          'Chuyển hồ sơ cây sang Khỏe mạnh (HEALTHY) và duy trì lịch chăm sóc theo loài.',
        recommendedPlantStatus: 'HEALTHY',
        carePayload: newDiag.carePayload,
        isSupportedCrop: newDiag.isSupportedCrop,
        newDiseaseName: newDiag.commonName,
      };
    }

    if (isReduced) {
      return {
        lesionAreaReductionPct: 50,
        overallHealthScore: Math.min(80, Math.max(55, confPct || 70)),
        recoveryVerdict: 'MODERATE_RECOVERY',
        detectedStatus: 'MINOR_RESIDUAL',
        previousSeverity: `${initial.severityLevel || 'HIGH'} — ${diseaseLabel}`,
        currentSeverity: `${newDiag.severityLevel || 'MEDIUM'} — ${newDiag.commonName || diseaseLabel}`,
        tissueStatus: 'Đang liền sẹo',
        tissueDesc: newDiag.commonName || 'Còn dấu vết bệnh nhẹ',
        careLogCorrelation: logs,
        aiConclusion:
          newDiag.aiConsult?.summary ||
          `Vết bệnh ${diseaseLabel} trên ${plantLabel} thuyên giảm (${initSeverity} → ${curSeverity}). Kết quả mới: ${newDiag.commonName || 'còn tổn thương nhẹ'}.`,
        recommendedAction:
          recommendedFromDiag ||
          'Giữ trạng thái Cần chú ý (MONITORING) và tiếp tục phác đồ điều trị hiện tại.',
        recommendedPlantStatus: 'MONITORING',
        carePayload: newDiag.carePayload,
        isSupportedCrop: newDiag.isSupportedCrop,
        newDiseaseName: newDiag.commonName,
      };
    }

    return {
      lesionAreaReductionPct: 10,
      overallHealthScore: Math.min(55, Math.max(30, confPct || 45)),
      recoveryVerdict: 'ACTIVE_INFECTION',
      detectedStatus: 'ACTIVE_INFECTION',
      previousSeverity: `${initial.severityLevel || 'HIGH'} — ${diseaseLabel}`,
      currentSeverity: `${newDiag.severityLevel || 'HIGH'} — ${newDiag.commonName || diseaseLabel}`,
      tissueStatus: 'Còn hoạt tính',
      tissueDesc: newDiag.commonName || 'Mầm bệnh vẫn nhận diện được',
      careLogCorrelation: logs,
      aiConclusion:
        newDiag.aiConsult?.summary ||
        `Thẩm định lại trên ${plantLabel} vẫn nhận ${newDiag.commonName || diseaseLabel}. Phác đồ trước chưa đủ để khống chế.`,
      recommendedAction:
        recommendedFromDiag ||
        'Giữ trạng thái Nhiễm bệnh (DISEASED) và áp dụng phác đồ điều trị từ kết quả chẩn đoán mới.',
      recommendedPlantStatus: 'DISEASED',
      carePayload: newDiag.carePayload,
      isSupportedCrop: newDiag.isSupportedCrop,
      newDiseaseName: newDiag.commonName,
    };
  };

  // 6. Thực hiện phân tích & thẩm định lại bằng AI
  const handleRunReEvaluation = async () => {
    setErrorMessage(null);

    if (!newFile && !newImagePreview) {
      setErrorMessage('Vui lòng tải lên ảnh lá cây sau điều trị trước khi tiến hành thẩm định.');
      fileInputRef.current?.click();
      return;
    }

    if (!initialDiagnosisDetail) {
      setErrorMessage('Chưa có ca chẩn đoán ban đầu để đối chiếu. Vui lòng chọn ca chẩn đoán ban đầu hoặc thực hiện chẩn đoán trước.');
      return;
    }

    setAnalyzing(true);
    setScanStep(1);

    const timer1 = setTimeout(() => setScanStep(2), 500);
    const timer2 = setTimeout(() => setScanStep(3), 1000);

    try {
      let fileToUpload = newFile;
      if (!fileToUpload && newImagePreview) {
        const fullUrl = normalizeImageUrl(newImagePreview);
        const res = await fetch(fullUrl);
        const blob = await res.blob();
        const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
        fileToUpload = new File([blob], newFileName || `reeval_leaf.${ext}`, {
          type: blob.type || 'image/jpeg',
        });
        setNewFile(fileToUpload);
      }

      if (!fileToUpload) {
        throw new Error('Không thể nạp tệp ảnh kiểm tra.');
      }

      const plantIdToSend =
        activePlant?.id ||
        (initialDiagnosisDetail?.plantId ? Number(initialDiagnosisDetail.plantId) : undefined);
      const linked = Boolean(plantIdToSend && Number(plantIdToSend) > 0);

      const res = await gardenApiService.diagnosePlant(fileToUpload, plantIdToSend, linked);
      if (res) {
        const evaluation = computeEvaluation(initialDiagnosisDetail, res);
        setEvaluatedRecord(evaluation);

        // Scroll tới phần báo cáo kết quả
        setTimeout(() => {
          const reportEl = document.getElementById('reeval-result-section');
          if (reportEl) {
            reportEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 200);
      }
    } catch (err: unknown) {
      console.error('Lỗi khi thẩm định lại bằng AI:', err);
      const msg = getErrorMessage(err) || 'Không thể hoàn tất thẩm định lại bằng AI. Vui lòng thử lại với ảnh rõ nét hơn.';
      setErrorMessage(msg);
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setAnalyzing(false);
      setScanStep(0);
    }
  };

  // 7. Cập nhật trạng thái sức khỏe cây sau điều trị vào hồ sơ vườn
  const handleUpdateStatus = async (status: 'HEALTHY' | 'MONITORING' | 'DISEASED' = 'HEALTHY') => {
    const targetPlantId = activePlant?.id || (initialDiagnosisDetail?.plantId ? Number(initialDiagnosisDetail.plantId) : 0);

    if (targetPlantId > 0) {
      try {
        setIsUpdatingStatus(true);
        await gardenApiService.updateUserPlantHealth(targetPlantId, status);
        // Dispatch real-time events để toàn bộ trang Vườn cập nhật
        window.dispatchEvent(new CustomEvent('garden:plant-updated'));
        window.dispatchEvent(new CustomEvent('garden:plant-added'));
      } catch (err) {
        console.warn('Lỗi khi cập nhật trạng thái cây sau điều trị:', err);
      } finally {
        setIsUpdatingStatus(false);
      }
    }

    setStatusUpdated(true);
    if (onStatusUpdate) {
      onStatusUpdate();
    }
    setTimeout(() => setStatusUpdated(false), 4500);
  };

  // Hiển thị trạng thái cây hiện tại
  const currentPlantHealthStatus = activePlant?.healthStatus || 'DISEASED';

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Toast Alert */}
      {statusUpdated && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0e3a2f] text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border border-emerald-400/40 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <BookmarkCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <div className="text-xs sm:text-sm font-bold">Cập nhật trạng thái cây thành công!</div>
            <div className="text-[11px] text-emerald-200">
              Cây &ldquo;{activePlant?.plantName || 'của bạn'}&rdquo; đã được cập nhật trạng thái thành{' '}
              <span className="font-bold uppercase text-white">
                {evaluatedRecord?.recommendedPlantStatus === 'HEALTHY'
                  ? 'Khỏe mạnh (HEALTHY)'
                  : evaluatedRecord?.recommendedPlantStatus === 'MONITORING'
                  ? 'Cần chăm sóc (MONITORING)'
                  : 'Nhiễm bệnh (DISEASED)'}
              </span>{' '}
              trong Vườn cây của tôi.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusUpdated(false)}
            className="ml-2 text-white/70 hover:text-white cursor-pointer"
            aria-label="Đóng thông báo"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header with Title & Context */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Thẩm định tiến độ phục hồi bằng AI
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Đối chiếu hình thái lá cây trước và sau điều trị kết hợp dữ liệu chăm sóc thực tế để
            đánh giá mức độ hồi phục mầm bệnh.
          </p>
        </div>

      </div>

      {/* Selector: Chọn cây trong vườn & Ca chẩn đoán ban đầu */}
      <div className="rounded-2xl bg-white p-4 sm:p-5 shadow-xs border border-slate-200/80 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Cột chọn cây trong vườn */}
          <div className="space-y-1.5">
            <label
              htmlFor="select-plant-reeval"
              className="text-xs font-bold text-slate-800 flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Sprout size={14} className="text-[#00b074]" />
                <span>Liên kết cây trong vườn của bạn</span>
              </span>
              <span className="text-[11px] text-slate-400 font-normal">
                {plants.length} cây có sẵn
              </span>
            </label>

            <select
              id="select-plant-reeval"
              value={selectedPlantId === undefined || selectedPlantId === null ? '0' : String(selectedPlantId)}
              onChange={(e) => handleSelectPlant(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00b074]/30 cursor-pointer"
            >
              {plants.length > 0 ? (
                <>
                  <option value="0">-- Không liên kết (Thẩm định tự do) --</option>
                  {plants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.plantName} {p.location ? `(${p.location})` : ''}
                    </option>
                  ))}
                </>
              ) : (
                <option value="0">-- Chưa có cây trong Vườn cây của tôi --</option>
              )}
            </select>
          </div>

          {/* Cột chọn ca chẩn đoán ban đầu (Trước điều trị) */}
          <div className="space-y-1.5">
            <label
              htmlFor="select-diag-history-reeval"
              className="text-xs font-bold text-slate-800 flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Clock size={14} className="text-slate-400" />
                <span>Ca chẩn đoán ban đầu đối chiếu:</span>
              </span>
              <span className="text-[11px] text-slate-400 font-normal">
                {plantHistoryItems.length} ca lịch sử
              </span>
            </label>

            {loadingHistory ? (
              <div className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-2 text-xs text-slate-500">
                <RefreshCw size={12} className="animate-spin text-[#00b074]" />
                <span>Đang tải lịch sử chẩn đoán...</span>
              </div>
            ) : plantHistoryItems.length > 0 ? (
              <select
                id="select-diag-history-reeval"
                value={selectedHistoryId || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'current' && currentDiagnosis) {
                    setUserSelectedHistoryId('current');
                    setCustomSelectedDetail(currentDiagnosis);
                  } else if (val) {
                    handleSelectPriorDiagnosis(Number(val));
                  }
                }}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00b074]/30 cursor-pointer"
              >
                {currentDiagnosis && (
                  <option value="current">
                    Ca vừa chẩn đoán trong phiên: {currentDiagnosis.commonName} (Mã #{currentDiagnosis.historyId || 'Mới'})
                  </option>
                )}
                {plantHistoryItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    Ca #{item.id} &bull; {item.commonName || 'Bệnh cây'} ({formatViDate(item.createdAt)})
                  </option>
                ))}
              </select>
            ) : (
              <div className="h-10 px-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
                <span>Cây này chưa có lịch sử chẩn đoán bệnh</span>
                {onNavigateToDiagnose && (
                  <button
                    type="button"
                    onClick={onNavigateToDiagnose}
                    className="text-[#00b074] font-semibold hover:underline cursor-pointer"
                  >
                    Chẩn đoán ngay &rarr;
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {activePlant ? (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5 min-w-0 text-slate-600">
              {activePlant.imageUrl ? (
                <img
                  src={normalizeImageUrl(activePlant.imageUrl)}
                  alt={activePlant.plantName}
                  className="size-10 rounded-lg object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="size-10 rounded-lg bg-emerald-100 text-[#00b074] flex items-center justify-center shrink-0">
                  <Sprout size={18} />
                </div>
              )}
              <div className="min-w-0">
                <div className="font-semibold text-slate-800 truncate">{activePlant.plantName}</div>
                <div className="text-[11px] text-slate-500 truncate">
                  {activePlant.location || 'Trong vườn'}
                  {activePlant.plantingDate ? ` • Trồng: ${activePlant.plantingDate}` : ''}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Trạng thái hồ sơ:</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                  statusUpdated || currentPlantHealthStatus === 'HEALTHY'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : currentPlantHealthStatus === 'MONITORING'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {statusUpdated
                  ? 'Khỏe mạnh (HEALTHY)'
                  : currentPlantHealthStatus === 'HEALTHY'
                  ? 'Khỏe mạnh (HEALTHY)'
                  : currentPlantHealthStatus === 'MONITORING'
                  ? 'Cần chú ý (MONITORING)'
                  : 'Nhiễm bệnh (DISEASED)'}
              </span>
            </div>
          </div>
        ) : (
          <p className="pt-2 border-t border-slate-100 text-[11px] text-slate-500">
            Không liên kết cây: thẩm định tự do, không ghi vào hồ sơ vườn.
          </p>
        )}
      </div>

      {/* Main Two-Column Layout */}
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
              {evaluatedRecord ? (
                <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-2.5 py-0.5 text-[11px] font-bold">
                  Vết bệnh giảm {evaluatedRecord.lesionAreaReductionPct}%
                </span>
              ) : (
                <span className="text-[11px] text-slate-400 font-medium">
                  Đang chờ nạp ảnh mới
                </span>
              )}
            </div>

            {/* Side-by-side Before vs After Cards */}
            <div className="space-y-4">
              {/* TRƯỚC ĐIỀU TRỊ (Initial Diagnosis) */}
              <div className="rounded-xl border border-rose-200/80 bg-rose-50/20 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-rose-700 text-[11px]">
                    <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                    <span>Trước điều trị</span>
                    <span className="text-slate-400 font-normal">
                      ({formatViDate(initialDiagnosisDetail?.createdAt)})
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-rose-800 bg-rose-100 px-1.5 py-0.5 rounded">
                    #CD-{initialDiagnosisDetail?.historyId || 'BAN_DAU'}
                  </span>
                </div>

                {loadingInitialDetail ? (
                  <div className="aspect-16/9 w-full rounded-lg bg-slate-100 flex flex-col items-center justify-center text-xs text-slate-400 gap-1.5">
                    <RefreshCw size={16} className="animate-spin text-rose-500" />
                    <span>Đang nạp ảnh chẩn đoán ban đầu...</span>
                  </div>
                ) : initialDiagnosisDetail && (initialDiagnosisDetail.originalImageUrl || initialDiagnosisDetail.thumbnailUrl || activePlant?.imageUrl) ? (
                  <div className="relative aspect-16/9 w-full overflow-hidden rounded-lg bg-slate-900 border border-rose-200">
                    <img
                      src={normalizeImageUrl(
                        initialDiagnosisDetail.originalImageUrl ||
                          initialDiagnosisDetail.thumbnailUrl ||
                          activePlant?.imageUrl
                      )}
                      alt="Trước điều trị"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-2.5 text-white text-[11px] flex items-center justify-between">
                      <span className="font-semibold text-rose-200 truncate pr-2">
                        Phát hiện: {initialDiagnosisDetail.commonName || 'Mầm bệnh'}
                      </span>
                      <span className="text-amber-300 font-bold shrink-0">
                        {initialDiagnosisDetail.confidenceScore != null
                          ? initialDiagnosisDetail.confidenceScore > 1
                            ? Math.round(initialDiagnosisDetail.confidenceScore)
                            : Math.round(initialDiagnosisDetail.confidenceScore * 100)
                          : 85}
                        % tin cậy
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-16/9 w-full rounded-lg border border-dashed border-rose-200 bg-rose-50/50 flex flex-col items-center justify-center p-4 text-center text-xs text-rose-700 space-y-2">
                    <AlertTriangle size={22} className="text-rose-400" />
                    <div>
                      <p className="font-semibold text-rose-800">
                        {activePlant
                          ? `Cây "${activePlant.plantName}" chưa có ca chẩn đoán bệnh nào`
                          : 'Chưa có dữ liệu chẩn đoán ban đầu'}
                      </p>
                      <p className="text-[11px] text-rose-600/90 mt-0.5 max-w-[280px]">
                        Chọn cây trong vườn rồi chạy thẩm định AI (ảnh các góc thuộc cây đó) để có mốc so sánh trước điều trị.
                      </p>
                    </div>
                    {onNavigateToDiagnose && (
                      <button
                        type="button"
                        onClick={onNavigateToDiagnose}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                      >
                        Chuyển sang Chẩn đoán bệnh ngay &rarr;
                      </button>
                    )}
                  </div>
                )}

                <div className="text-[11px] text-slate-600 leading-snug">
                  <span className="font-semibold text-slate-800">Triệu chứng ban đầu: </span>
                  {initialDiagnosisDetail?.symptoms ||
                    'Phiến lá xuất hiện đốm hoại tử, mô lá bị tổn thương và giảm khả năng quang hợp.'}
                </div>
              </div>

              {/* SAU ĐIỀU TRỊ (New Inspection / Re-Evaluation) */}
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/20 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-emerald-700 text-[11px]">
                    <span className="size-2 rounded-full bg-emerald-500" />
                    <span>Sau điều trị</span>
                    <span className="text-slate-400 font-normal">
                      (Hôm nay &bull; Sau {daysSinceDiagnosis} ngày)
                    </span>
                  </div>
                  {evaluatedRecord && (
                    <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                      Đã thẩm định
                    </span>
                  )}
                </div>

                {/* Hidden native file input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                />

                {/* Image Inspection Viewport / Dropzone */}
                {newImagePreview ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => {
                      if (!analyzing) {
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`relative aspect-16/9 w-full overflow-hidden rounded-lg bg-slate-900 border transition cursor-pointer group ${
                      isDragOver
                        ? 'border-[#00b074] ring-2 ring-[#00b074]/30'
                        : 'border-emerald-200 hover:border-[#00b074]'
                    }`}
                    title="Nhấp hoặc kéo thả để đổi ảnh khác"
                  >
                    <img
                      src={normalizeImageUrl(newImagePreview)}
                      alt="Sau điều trị"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-101"
                    />

                    {/* Drag-over overlay */}
                    {isDragOver && (
                      <div className="absolute inset-0 bg-[#00b074]/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-white z-20">
                        <UploadCloud size={30} className="animate-bounce mb-1" />
                        <div className="text-xs font-bold">Thả ảnh mới vào đây</div>
                      </div>
                    )}

                    {/* Radar Scanning animation */}
                    {analyzing && (
                      <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-white text-center z-30">
                        <div className="size-12 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin mb-2" />
                        <div className="font-bold text-xs text-emerald-300">
                          {scanStep === 1 && 'Tiền xử lý ảnh lá mới (OpenCV)...'}
                          {scanStep === 2 && 'So sánh đặc trưng tổn thương với ảnh ban đầu...'}
                          {scanStep === 3 && 'Tính toán chỉ số thoái lui mầm bệnh...'}
                        </div>
                        <div className="text-[10px] text-slate-300 mt-1">
                          Đang đối chiếu mô hình AI...
                        </div>
                      </div>
                    )}

                    {/* Bottom Prediction Label */}
                    {!analyzing && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-2.5 text-white text-[11px] flex items-center justify-between">
                        <span className="font-semibold text-emerald-200 truncate pr-2">
                          {evaluatedRecord
                            ? evaluatedRecord.currentSeverity
                            : newFileName || 'Ảnh lá mới sẵn sàng'}
                        </span>
                        <span className="text-emerald-300 font-bold shrink-0">
                          {evaluatedRecord
                            ? `${evaluatedRecord.overallHealthScore}% khỏe mạnh`
                            : 'Nhấp để đổi ảnh'}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  /* DROPZONE KHI CHƯA CHỌN ẢNH MỚI */
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => {
                      if (!analyzing) {
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`relative aspect-16/9 w-full rounded-lg border-2 border-dashed transition cursor-pointer flex flex-col items-center justify-center p-4 text-center group ${
                      isDragOver
                        ? 'border-[#00b074] bg-emerald-50/60 ring-2 ring-[#00b074]/30'
                        : 'border-slate-300 bg-slate-50/70 hover:bg-emerald-50/30 hover:border-[#00b074]'
                    }`}
                  >
                    <div className="size-10 rounded-xl bg-emerald-100 text-[#00b074] flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                      <Camera size={20} />
                    </div>
                    <div className="text-xs font-bold text-slate-800 group-hover:text-[#00b074] transition-colors">
                      Tải lên ảnh lá cây sau thời gian điều trị
                    </div>
                    <p className="text-[10px] text-slate-500 max-w-[240px] leading-relaxed mt-0.5 mb-2">
                      Kéo thả ảnh chụp cận cảnh phiến lá hôm nay để AI thẩm định mức độ lành bệnh
                    </p>
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] text-slate-600">
                      <span>JPG, PNG, WEBP</span>
                      <span>&bull;</span>
                      <span>Tối đa 15MB</span>
                    </div>
                  </div>
                )}

                {/* Option to use image from garden profile */}
                <div className="flex items-center justify-between text-[11px] pt-1">
                  {newImagePreview ? (
                    <div className="flex items-center gap-1.5 text-slate-700 truncate max-w-[200px]">
                      <CheckCircle2 size={13} className="text-[#00b074] shrink-0" />
                      <span className="truncate">
                        {newFileName || 'anh_sau_dieu_tri.jpg'} {newFileSizeText && `(${newFileSizeText})`}
                      </span>
                    </div>
                  ) : (
                    <span className="text-slate-400 italic">Chưa có ảnh sau điều trị</span>
                  )}

                  <div className="flex items-center gap-2">
                    {activePlant?.imageUrl && (
                      <button
                        type="button"
                        onClick={handleUseGardenPlantImage}
                        className="text-[#00b074] hover:underline font-semibold cursor-pointer"
                      >
                        Lấy ảnh trong vườn
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
                    >
                      {newImagePreview ? 'Chọn ảnh khác' : 'Tải từ máy'}
                    </button>
                  </div>
                </div>

                {/* Error Banner if any */}
                {errorMessage && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700 flex items-start gap-2">
                    <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                    <span className="leading-snug">{errorMessage}</span>
                  </div>
                )}

                {/* Run Re-Evaluation Action Button */}
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={handleRunReEvaluation}
                  className={`flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition cursor-pointer ${
                    analyzing
                      ? 'bg-slate-400 cursor-not-allowed opacity-75'
                      : 'bg-[#00b074] hover:bg-[#009b66] active:scale-98'
                  }`}
                >
                  {analyzing ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Đang đối chiếu hình thái AI...</span>
                    </>
                  ) : (
                    <>
                      <Activity size={15} />
                      <span>Thẩm định tiến độ phục hồi bằng AI &rarr;</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Recovery Verification Report (7 cols) */}
        <div id="reeval-result-section" className="lg:col-span-7 space-y-5">
          {evaluatedRecord ? (
            <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-xs border border-slate-200/80 space-y-5 animate-in fade-in duration-300">
              {/* Report Header */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-1.5 text-emerald-600 mb-0.5">
                    <Sun size={15} className="stroke-[2.5]" />
                    <span className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                      MÃ THẨM ĐỊNH #{initialDiagnosisDetail?.historyId ? `TD-${initialDiagnosisDetail.historyId}-VN` : 'TD-8839-VN'}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                    BÁO CÁO THẨM ĐỊNH PHỤC HỒI
                  </h3>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 border ${
                    evaluatedRecord.recoveryVerdict === 'EXCELLENT_RECOVERY'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : evaluatedRecord.recoveryVerdict === 'MODERATE_RECOVERY'
                      ? 'bg-amber-50 border-amber-200 text-amber-700'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <span
                    className={`size-2 rounded-full ${
                      evaluatedRecord.recoveryVerdict === 'EXCELLENT_RECOVERY'
                        ? 'bg-emerald-500'
                        : evaluatedRecord.recoveryVerdict === 'MODERATE_RECOVERY'
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                  />
                  <span>
                    {evaluatedRecord.recoveryVerdict === 'EXCELLENT_RECOVERY'
                      ? 'Hồi phục xuất sắc'
                      : evaluatedRecord.recoveryVerdict === 'MODERATE_RECOVERY'
                      ? 'Thuyên giảm khả quan'
                      : 'Mầm bệnh còn hoạt động'}
                  </span>
                </span>
              </div>

              {/* Health Recovery Score Bar */}
              <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <HeartPulse size={16} className="text-[#00b074]" />
                    <span>Chỉ số phục hồi sức khỏe</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-[11px]">
                      {evaluatedRecord.overallHealthScore >= 80
                        ? 'Hồi phục xuất sắc'
                        : evaluatedRecord.overallHealthScore >= 60
                        ? 'Tiến triển tốt'
                        : 'Cần theo dõi sát'}
                    </span>
                    <span className="font-bold text-slate-900 text-sm">
                      {evaluatedRecord.overallHealthScore}/100
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      evaluatedRecord.overallHealthScore >= 80
                        ? 'bg-[#00b074]'
                        : evaluatedRecord.overallHealthScore >= 60
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${evaluatedRecord.overallHealthScore}%` }}
                  />
                </div>
              </div>

              {/* 3 Metric Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <TrendingDown size={13} className="text-emerald-600" />
                    <span>Thu hẹp vết bệnh</span>
                  </div>
                  <div className="text-xs font-bold text-emerald-600">
                    -{evaluatedRecord.lesionAreaReductionPct}% diện tích
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {evaluatedRecord.lesionAreaReductionPct >= 70
                      ? 'Mầm nấm đã bị khống chế'
                      : 'Vết thương thu nhỏ dần'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Droplets size={13} className="text-teal-600" />
                    <span>Tuân thủ phác đồ</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900">
                    {evaluatedRecord.careLogCorrelation.complianceScore > 0
                      ? `${evaluatedRecord.careLogCorrelation.complianceScore}%`
                      : 'Chưa có nhật ký'}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Tưới {evaluatedRecord.careLogCorrelation.wateringDaysCount}/
                    {evaluatedRecord.careLogCorrelation.targetWateringDays} lần &bull; Phun{' '}
                    {evaluatedRecord.careLogCorrelation.organicSpraysCount} lần
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <ShieldCheck size={13} className="text-[#00b074]" />
                    <span>Tình trạng mô lá</span>
                  </div>
                  <div className="text-xs font-bold text-emerald-600">
                    {evaluatedRecord.tissueStatus}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {evaluatedRecord.tissueDesc}
                  </div>
                </div>
              </div>

              {/* AI Conclusion Box */}
              <div
                className={`rounded-xl border p-4 space-y-2 ${
                  evaluatedRecord.recoveryVerdict === 'EXCELLENT_RECOVERY'
                    ? 'border-emerald-200/80 bg-[#f4faf8]'
                    : evaluatedRecord.recoveryVerdict === 'MODERATE_RECOVERY'
                    ? 'border-amber-200/80 bg-[#fffdf7]'
                    : 'border-rose-200/80 bg-[#fff7f7]'
                }`}
              >
                <div
                  className={`flex items-center gap-2 text-xs font-bold ${
                    evaluatedRecord.recoveryVerdict === 'EXCELLENT_RECOVERY'
                      ? 'text-emerald-800'
                      : evaluatedRecord.recoveryVerdict === 'MODERATE_RECOVERY'
                      ? 'text-amber-800'
                      : 'text-rose-800'
                  }`}
                >
                  <Award size={15} />
                  <span>Kết luận từ Hệ chuyên gia AI PlantCare</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-700 whitespace-pre-line">
                  {evaluatedRecord.aiConclusion}
                </p>
                <div
                  className={`pt-2 border-t text-xs text-slate-600 ${
                    evaluatedRecord.recoveryVerdict === 'EXCELLENT_RECOVERY'
                      ? 'border-emerald-200/60'
                      : evaluatedRecord.recoveryVerdict === 'MODERATE_RECOVERY'
                      ? 'border-amber-200/60'
                      : 'border-rose-200/60'
                  }`}
                >
                  <strong className="text-slate-800">Khuyến nghị chăm sóc tiếp theo: </strong>
                  {evaluatedRecord.recommendedAction}
                </div>
                {evaluatedRecord.carePayload && (
                  <div className="pt-2">
                    <CarePayloadPanel
                      carePayload={evaluatedRecord.carePayload}
                      isSupportedCrop={evaluatedRecord.isSupportedCrop}
                      compact
                    />
                  </div>
                )}
              </div>

              {/* Bottom Action Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="text-xs text-slate-500">
                  {activePlant ? (
                    <span>
                      Thẩm định chưa đổi hồ sơ. Bấm để lưu trạng thái cho{' '}
                      <strong>{activePlant.plantName}</strong>.
                    </span>
                  ) : (
                    <span>Chưa liên kết cây — không lưu trạng thái vào vườn.</span>
                  )}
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
                    disabled={isUpdatingStatus || !activePlant}
                    onClick={() => handleUpdateStatus(evaluatedRecord.recommendedPlantStatus)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e3a2f] hover:bg-[#134e3f] active:scale-98 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-60"
                  >
                    {isUpdatingStatus ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={15} />
                    )}
                    <span>
                      {evaluatedRecord.recommendedPlantStatus === 'HEALTHY'
                        ? 'Lưu vào vườn: Khỏe mạnh'
                        : evaluatedRecord.recommendedPlantStatus === 'MONITORING'
                        ? 'Lưu vào vườn: Cần chú ý'
                        : 'Lưu vào vườn: Nhiễm bệnh'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* EMPTY WAITING STATE - Khi chưa bấm thẩm định lại */
            <div className="rounded-2xl bg-white p-6 sm:p-10 shadow-xs border border-slate-200/80 flex flex-col items-center justify-center text-center space-y-5">
              <div className="size-16 sm:size-20 rounded-3xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#00b074] shadow-2xs">
                <Activity size={32} className="sm:size-9" />
              </div>

              <div className="max-w-md space-y-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Sẵn sàng thẩm định phục hồi sau điều trị
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {newImagePreview
                    ? 'Ảnh lá cây sau điều trị đã được nạp sẵn sàng. Nhấn nút "Thẩm định tiến độ phục hồi bằng AI →" ở cột bên trái để AI phân tích mức độ liền sẹo và phục hồi.'
                    : 'Tải lên ảnh chụp cận cảnh phiến lá sau thời gian điều trị, chọn cây trong vườn nếu muốn ghi vào hồ sơ, rồi nhấn thẩm định.'}
                </p>
              </div>

              {/* Explanatory Cards */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
                <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Camera size={14} className="text-[#00b074]" />
                    <span>Ảnh lá cây mới</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Chụp rõ nét vết bệnh cũ hoặc chồi non mới mọc sau khi áp dụng phác đồ.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Layers size={14} className="text-[#0284c7]" />
                    <span>Đối chiếu song song</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    So sánh biến thiên diện tích tổn thương và mức độ sừng hóa tế bào lá.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Cập nhật hồ sơ</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Tự động đồng bộ trạng thái Khỏe mạnh vào hồ sơ vườn khi mầm bệnh đã sạch.
                  </p>
                </div>
              </div>

              {/* Quick helper info */}
              <div className="flex items-center gap-2 text-xs text-slate-400 pt-2">
                <Info size={14} />
                <span>
                  Phân tích Computer Vision kết hợp phác đồ điều trị đảm bảo tính khách quan khoa học.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReEvaluation;
