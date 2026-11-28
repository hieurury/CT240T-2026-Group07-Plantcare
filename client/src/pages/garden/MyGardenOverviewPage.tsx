import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AddPlantModal,
  GardenOverviewView,
  PlantDetailModal,
} from '../../components/garden';
import type { PlantDetailModalPlant } from '../../components/garden/common/PlantDetailModal';
import type { WaterNowResult } from '../../components/garden/overview/SelectedPlantWidget';
import type {
  AiDiagnosisAlert,
  GardenPlantItem,
  CareTaskItem,
  GardenStats,
} from '../../types/garden';
import {
  gardenApiService,
  type AIDiagnosisHistoryItemDTO,
  type CareLogDTO,
  type PlantDTO,
  type PlantTypeDTO,
  type CareScheduleDTO,
} from '../../services/gardenService';
import { Loader2, Plus, X } from 'lucide-react';
import {
  inferCareTaskType,
  stripActionPrefix,
} from '../../components/garden/schedule/defaultSchedulePresets';
import {
  deleteCareLogsForDate,
  isScheduleDueOnDate,
  toLocalDateString,
} from '../../components/garden/schedule/scheduleDateUtils';

const normalizeText = (value?: string | null): string =>
  (value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

const inferPlantCategory = (
  plant: PlantDTO
): { category: GardenPlantItem['category']; categoryLabel: string } => {
  const combined = normalizeText(`${plant.location ?? ''} ${plant.plantName} ${plant.notes ?? ''}`);
  if (/(ban cong|san vuon|san thuong|ngoai troi|hien nha)/.test(combined)) {
    return { category: 'balcony', categoryLabel: 'Cây ban công' };
  }
  if (/(thuy sinh|be ca|nuoc)/.test(normalizeText(plant.location))) {
    return { category: 'aquatic', categoryLabel: 'Cây thủy sinh' };
  }
  if (/(sen da|xuong rong|mong nuoc|succulent)/.test(combined)) {
    return { category: 'succulent', categoryLabel: 'Sen đá & Mọng nước' };
  }
  return { category: 'indoor', categoryLabel: 'Trong nhà' };
};

const formatRelativeTime = (isoDate?: string): string => {
  if (!isoDate) return 'Gần đây';
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return 'Gần đây';
  const diffHours = Math.floor(Math.max(0, Date.now() - ts) / (1000 * 60 * 60));
  if (diffHours < 1) return 'Vừa xong';
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} ngày trước`;
};

export const MyGardenOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [realPlants, setRealPlants] = useState<PlantDTO[]>([]);
  const [realSchedules, setRealSchedules] = useState<CareScheduleDTO[]>([]);
  const [plantTypes, setPlantTypes] = useState<PlantTypeDTO[]>([]);
  const [diagnosisHistory, setDiagnosisHistory] = useState<AIDiagnosisHistoryItemDTO[]>([]);
  const [tasks, setTasks] = useState<CareTaskItem[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<GardenPlantItem | null>(null);
  const [editingPlant, setEditingPlant] = useState<PlantDTO | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const todayLogIdsByScheduleRef = useRef<Map<number, number[]>>(new Map());
  const pendingTaskIdsRef = useRef<Set<string>>(new Set());

  // Tải dữ liệu thực từ server
  const loadGardenData = useCallback(async (showFullLoader = true) => {
    try {
      if (showFullLoader) {
        setLoading(true);
      }
      const [plantsData, schedulesData, careLogsData, typesData, historyData] = await Promise.all([
        gardenApiService.getMyPlants(),
        gardenApiService.getCareSchedules(),
        gardenApiService.getAllCareLogs().catch((): CareLogDTO[] => []),
        gardenApiService.getPlantTypes().catch((): PlantTypeDTO[] => []),
        gardenApiService
          .getDiagnosisHistory(0, 20)
          .catch(() => ({ content: [] as AIDiagnosisHistoryItemDTO[], totalElements: 0 })),
      ]);

      const activePlants = plantsData.filter((p) => !p.isDeleted);

      setRealPlants(activePlants);
      setRealSchedules(schedulesData);
      setPlantTypes(typesData);
      setDiagnosisHistory(Array.isArray(historyData?.content) ? historyData.content : []);

      const todayStr = toLocalDateString(new Date());
      const plantMap = new Map<number, PlantDTO>(activePlants.map((p) => [p.id, p]));
      const logIdsBySchedule = new Map<number, number[]>();
      careLogsData.forEach((log) => {
        if (log.performedAt === todayStr && log.careScheduleId && log.id) {
          const existing = logIdsBySchedule.get(log.careScheduleId) ?? [];
          existing.push(log.id);
          logIdsBySchedule.set(log.careScheduleId, existing);
        }
      });
      todayLogIdsByScheduleRef.current = logIdsBySchedule;

      // Chỉ lấy các lịch đang bật và đến hạn thực hiện trong ngày hôm nay
      const todaySchedules = schedulesData.filter(
        (s) => plantMap.has(s.plantId) && isScheduleDueOnDate(s, todayStr)
      );

      const todayTasks: CareTaskItem[] = todaySchedules.map((s) => {
        const p = plantMap.get(s.plantId)!;
        const { type } = inferCareTaskType(s.dosageNotes);
        const cleanTitle = stripActionPrefix(s.dosageNotes);
        return {
          id: String(s.id),
          type,
          title: cleanTitle || 'Tưới nước định kỳ cho cây',
          plantName: p.plantName,
          time: s.reminderTime ? s.reminderTime.substring(0, 5) : '08:00',
          location: p.location || 'Trong nhà',
          completed: (logIdsBySchedule.get(s.id)?.length ?? 0) > 0,
        };
      });

      setTasks(todayTasks);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu vườn cây:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGardenData();

    const handlePlantChanged = () => {
      loadGardenData(false);
    };

    window.addEventListener('garden:plant-added', handlePlantChanged);
    window.addEventListener('garden:plant-updated', handlePlantChanged);
    return () => {
      window.removeEventListener('garden:plant-added', handlePlantChanged);
      window.removeEventListener('garden:plant-updated', handlePlantChanged);
    };
  }, [loadGardenData]);

  // Đánh dấu hoàn thành hoặc hoàn tác task hôm nay và đồng bộ CareLog với máy chủ
  const handleToggleTask = async (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || pendingTaskIdsRef.current.has(taskId)) return;

    const scheduleId = Number(taskId);
    const todayStr = toLocalDateString(new Date());
    const nextCompleted = !task.completed;
    const previousLogIds = todayLogIdsByScheduleRef.current.get(scheduleId) ?? [];

    pendingTaskIdsRef.current.add(taskId);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: nextCompleted } : t))
    );

    try {
      if (nextCompleted) {
        const created = await gardenApiService.createCareLog({
          careScheduleId: scheduleId,
          performedAt: todayStr,
          healthNote: 'Đã hoàn thành chăm sóc cây đúng lịch chu kỳ',
        });
        if (created?.id) {
          todayLogIdsByScheduleRef.current.set(scheduleId, [...previousLogIds, created.id]);
        }
      } else {
        await deleteCareLogsForDate(scheduleId, todayStr, previousLogIds);
        todayLogIdsByScheduleRef.current.delete(scheduleId);
      }
    } catch (err) {
      console.warn('Không thể đồng bộ nhật ký chăm sóc với máy chủ:', err);
      todayLogIdsByScheduleRef.current.set(scheduleId, previousLogIds);
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, completed: !nextCompleted } : t))
      );
    } finally {
      pendingTaskIdsRef.current.delete(taskId);
    }
  };

  // Ghi nhận tưới nước nhanh từ widget Hồ sơ cây trồng
  const handleWaterNow = async (plantItem: GardenPlantItem): Promise<WaterNowResult> => {
    const plantId = Number(plantItem.id);
    const activeSchedules = realSchedules.filter((s) => s.plantId === plantId && s.isActive);
    const targetSchedule =
      activeSchedules.find((s) => inferCareTaskType(s.dosageNotes).type === 'water') ??
      activeSchedules[0];

    if (!targetSchedule) {
      return {
        ok: false,
        message: 'Cây chưa có lịch chăm sóc. Hãy tạo lịch ở tab "Lịch chăm sóc".',
      };
    }

    const todayStr = toLocalDateString(new Date());
    try {
      const created = await gardenApiService.createCareLog({
        careScheduleId: targetSchedule.id,
        performedAt: todayStr,
        healthNote: 'Đã tưới nước nhanh từ hồ sơ cây trồng',
      });
      if (created?.id) {
        const existing = todayLogIdsByScheduleRef.current.get(targetSchedule.id) ?? [];
        todayLogIdsByScheduleRef.current.set(targetSchedule.id, [...existing, created.id]);
      }
      setTasks((prev) =>
        prev.map((t) => (t.id === String(targetSchedule.id) ? { ...t, completed: true } : t))
      );
      return { ok: true, message: 'Đã ghi nhận tưới nước vào nhật ký!' };
    } catch {
      return { ok: false, message: 'Không thể ghi nhận tưới nước. Vui lòng thử lại.' };
    }
  };

  const plantTypeMap = new Map<number, PlantTypeDTO>(plantTypes.map((pt) => [pt.id, pt]));
  const plantByIdMap = new Map<number, PlantDTO>(realPlants.map((p) => [p.id, p]));

  // Chẩn đoán bệnh mới nhất (không tính ca Healthy) cho từng cây thuộc sở hữu của user
  const latestNonHealthyByPlantId = new Map<number, AIDiagnosisHistoryItemDTO>();
  diagnosisHistory.forEach((item) => {
    const isHealthy = (item.diseaseCode ?? '').toLowerCase().includes('healthy');
    if (isHealthy) return;
    let matchedPlantId = item.plantId;
    if (!matchedPlantId && item.plantName) {
      const matched = realPlants.find(
        (p) => p.plantName.toLowerCase() === item.plantName!.toLowerCase()
      );
      matchedPlantId = matched?.id;
    }
    if (matchedPlantId && plantByIdMap.has(matchedPlantId) && !latestNonHealthyByPlantId.has(matchedPlantId)) {
      latestNonHealthyByPlantId.set(matchedPlantId, item);
    }
  });

  // Tính nhãn tần suất tưới thực tế của từng cây
  const getWateringLabelForPlant = (plant: PlantDTO): string => {
    const activeForPlant = realSchedules.filter((s) => s.plantId === plant.id && s.isActive);
    const waterSchedule =
      activeForPlant.find((s) => inferCareTaskType(s.dosageNotes).type === 'water') ??
      activeForPlant[0];
    if (waterSchedule) {
      return `Định kỳ ${waterSchedule.intervalDay} ngày/lần`;
    }
    const pt = plant.plantTypeId ? plantTypeMap.get(plant.plantTypeId) : undefined;
    if (pt?.wateringIntervalDay) {
      return `Tham khảo ${pt.wateringIntervalDay} ngày/lần`;
    }
    return 'Chưa thiết lập lịch';
  };

  // Chuyển đổi dữ liệu Plants từ server sang GardenPlantItem
  const uiPlants: GardenPlantItem[] = realPlants.map((plant) => {
    const isDiseased = plant.healthStatus === 'DISEASED';
    const isNeedCare = plant.healthStatus === 'MONITORING';
    const healthStatus = isDiseased ? 'infected' : isNeedCare ? 'attention' : 'healthy';
    const healthBadge = isDiseased
      ? 'Cần xử lý bệnh'
      : isNeedCare
      ? 'Cần chú ý'
      : 'Khoẻ mạnh';
    const healthPercent = isDiseased ? 45 : isNeedCare ? 75 : 95;
    const { category, categoryLabel } = inferPlantCategory(plant);
    const latestDiag = latestNonHealthyByPlantId.get(plant.id);
    const wateringIntervalLabel = getWateringLabelForPlant(plant);

    return {
      id: String(plant.id),
      name: plant.plantName,
      scientificName: plant.notes ? plant.notes.split('.')[0] : 'Cây cảnh nội thất',
      category,
      categoryLabel,
      location: plant.location || 'Trong nhà',
      imageUrl:
        plant.imageUrl ||
        'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80',
      healthStatus,
      healthPercent,
      aiHealthScore: healthPercent,
      healthBadgeLabel: healthBadge,
      growthScore: isDiseased ? 50 : isNeedCare ? 75 : 90,
      nextActionType: isDiseased ? 'treatment' : 'water',
      nextActionLabel: isDiseased ? 'Cần xử lý phác đồ' : wateringIntervalLabel,
      diseaseName: isDiseased ? latestDiag?.commonName : undefined,
      treatmentLink:
        isDiseased || latestDiag
          ? `/my-garden?tab=health-assessment&plantId=${plant.id}`
          : undefined,
      age: plant.plantingDate ? `Trồng ngày ${plant.plantingDate}` : 'Đang phát triển',
      plantingDate: plant.plantingDate,
      notes: plant.notes,
      wateringIntervalLabel,
      leafCount: '8 - 12 lá',
      soilMoisture: '65% Đạt chuẩn',
      leafStatus: isDiseased ? 'Có đốm lá hoặc dấu hiệu bệnh' : 'Xanh tươi, phát triển tốt',
    };
  });

  // Widget Cảnh báo AI mới nhất từ chẩn đoán thực tế của vườn
  const latestAlertEntry = Array.from(latestNonHealthyByPlantId.entries())[0];
  const aiAlert: AiDiagnosisAlert | null = latestAlertEntry
    ? (() => {
        const [plantId, diag] = latestAlertEntry;
        const plant = plantByIdMap.get(plantId)!;
        const plantHistoryCount = diagnosisHistory.filter(
          (h) =>
            h.plantId === plantId ||
            (h.plantName && h.plantName.toLowerCase() === plant.plantName.toLowerCase())
        ).length;
        return {
          id: String(diag.id),
          plantId,
          diseaseCode: diag.diseaseCode,
          plantName: plant.plantName,
          location: plant.location || 'Trong nhà',
          diseaseName: diag.commonName || 'Cần theo dõi bệnh lá',
          timeAgo: formatRelativeTime(diag.createdAt),
          confidenceScore: Math.round(diag.confidenceScore ?? 0),
          description: `Phát hiện dấu hiệu ${diag.commonName || 'bệnh lá'} trên ${plant.plantName}. Hãy mở phác đồ điều trị chi tiết để xử lý kịp thời.`,
          treatmentProtocolLabel: 'Xem phác đồ điều trị chi tiết',
          historyCount: plantHistoryCount || 1,
          thumbnailUrl: diag.thumbnailUrl || diag.originalImageUrl || plant.imageUrl || '',
        };
      })()
    : null;

  // Lọc lịch chăm sóc của các cây thực sự thuộc sở hữu của người dùng này
  const userActiveSchedulesCount = realSchedules.filter(
    (s) => s.isActive && realPlants.some((p) => p.id === s.plantId)
  ).length;

  const healthyCount = realPlants.filter((p) => p.healthStatus === 'HEALTHY').length;
  const attentionCount = realPlants.filter((p) => p.healthStatus === 'MONITORING').length;
  const infectedCount = realPlants.filter((p) => p.healthStatus === 'DISEASED').length;

  // Thống kê thực tế từ dữ liệu (chỉ đếm đúng số cây theo từng trạng thái)
  const calculatedStats: GardenStats = {
    totalPlants: realPlants.length,
    totalSubtypesLabel: `${realPlants.length} cây trong vườn`,
    healthyCount: healthyCount,
    healthyRateLabel:
      realPlants.length > 0
        ? `${Math.round((healthyCount / realPlants.length) * 100)}% Khỏe mạnh`
        : 'Chưa có cây',
    attentionCount: attentionCount,
    attentionNote:
      attentionCount > 0
        ? `${attentionCount} cây cần theo dõi · ${userActiveSchedulesCount} lịch hoạt động`
        : userActiveSchedulesCount > 0
        ? `${userActiveSchedulesCount} lịch chu kỳ đang hoạt động`
        : 'Chưa có lịch chăm sóc nào',
    infectedCount: infectedCount,
    infectedNote:
      infectedCount > 0 ? `${infectedCount} cây cần theo dõi` : 'Không phát hiện mầm bệnh',
  };

  const selectedRawPlant = selectedPlant
    ? realPlants.find((p) => p.id === Number(selectedPlant.id))
    : undefined;

  const handleOpenEditPlant = () => {
    if (!selectedRawPlant) return;
    setSelectedPlant(null);
    setEditingPlant(selectedRawPlant);
  };

  const handlePlantUpdated = async (updated: PlantDTO) => {
    setEditingPlant(null);
    await loadGardenData(false);
    setNotice(`Đã cập nhật thông tin "${updated.plantName}".`);
    window.dispatchEvent(new CustomEvent('garden:plant-updated', { detail: updated }));
  };

  const handleDeletePlant = async () => {
    if (!selectedRawPlant) return;
    const target = selectedRawPlant;
    await gardenApiService.deletePlant(target.id);
    setSelectedPlant(null);
    await loadGardenData(false);
    setNotice(`Đã xóa "${target.plantName}" khỏi vườn cây.`);
    window.dispatchEvent(new CustomEvent('garden:plant-updated'));
  };

  const modalPlant: PlantDetailModalPlant | null = selectedPlant
    ? {
        id: Number(selectedPlant.id),
        plantName: selectedRawPlant?.plantName ?? selectedPlant.name,
        location: selectedRawPlant?.location ?? selectedPlant.location,
        plantingDate: selectedRawPlant?.plantingDate ?? selectedPlant.plantingDate,
        notes: selectedRawPlant?.notes ?? selectedPlant.notes,
        imageUrl: selectedRawPlant?.imageUrl ?? selectedPlant.imageUrl,
        healthStatus: selectedRawPlant?.healthStatus,
        wateringIntervalLabel: selectedPlant.wateringIntervalLabel,
      }
    : null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <p className="text-xs text-ink-muted">Đang kết nối vườn cây và lịch chăm sóc thực tế...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Nút thao tác nhanh Thêm cây */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
            <span>Tổng quan Vườn cây</span>
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Dữ liệu giám sát sinh trưởng thực tế và lịch tưới định kỳ
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('garden:open-add-plant'))}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold shadow-sm transition active:scale-98 cursor-pointer"
        >
          <Plus size={15} />
          <span>Thêm cây vào vườn</span>
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-md bg-primary-50 px-4 py-3 text-xs font-medium text-primary-800 shadow-xs"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Đóng thông báo"
            className="shrink-0 rounded p-0.5 text-primary-700 hover:bg-primary-100 transition cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <GardenOverviewView
        stats={calculatedStats}
        tasks={tasks}
        plants={uiPlants}
        selectedPlant={selectedPlant}
        aiAlert={aiAlert}
        onToggleTask={handleToggleTask}
        onSelectPlant={setSelectedPlant}
        onOpenTreatment={(plant) =>
          navigate(`/my-garden?tab=health-assessment&plantId=${plant.id}`)
        }
        onWaterNow={handleWaterNow}
      />

      <PlantDetailModal
        plant={modalPlant}
        onClose={() => setSelectedPlant(null)}
        onUpdateDiary={() => {
          // Sang tab "Đánh giá sức khỏe" với cây này được chọn sẵn để thêm ghi chú nhật ký
          const plantId = selectedPlant?.id;
          setSelectedPlant(null);
          if (plantId) {
            navigate(`/my-garden?tab=health-assessment&plantId=${plantId}&action=add-note`);
          }
        }}
        onEdit={selectedRawPlant ? handleOpenEditPlant : undefined}
        onDelete={selectedRawPlant ? handleDeletePlant : undefined}
      />

      <AddPlantModal
        isOpen={Boolean(editingPlant)}
        editingPlant={editingPlant}
        onClose={() => setEditingPlant(null)}
        onPlantUpdated={handlePlantUpdated}
      />
    </div>
  );
};

export default MyGardenOverviewPage;
