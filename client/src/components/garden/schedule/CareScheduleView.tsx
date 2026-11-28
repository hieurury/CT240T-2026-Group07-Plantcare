import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Droplets,
  FlaskConical,
  Plus,
  Radio,
  Coffee,
  Loader2,
  MapPin,
  RotateCcw,
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import {
  gardenApiService,
  normalizeImageUrl,
  type AIDiagnosisHistoryItemDTO,
  type CareScheduleDTO,
  type PlantDTO,
  type PlantTypeDTO,
} from '../../../services/gardenService';
import { apiClient, getErrorMessage } from '../../../services/apiClient';
import { plantHealthService } from '../../../services/plantHealthService';
import UpdateCareScheduleModal from '../../users/plant-health/UpdateCareScheduleModal';
import type { CareScheduleResponse } from '../../../types/care';
import type { CareScheduleFormValues } from '../../../types/plantHealth';
import { toCareScheduleRequest } from '../../../utils/plantHealth';
import type { ScheduleDay, ScheduleTask } from './scheduleTypes';
import WeekDndBoard from './WeekDndBoard';
import DroppableDayColumn from './DroppableDayColumn';
import DraggableTaskCard from './DraggableTaskCard';
import DefaultSchedulePicker from './DefaultSchedulePicker';
import {
  inferCareTaskType,
  stripActionPrefix,
  type CareActionCategory,
  type DefaultScheduleTemplate,
  type DiseaseReferenceItem,
} from './defaultSchedulePresets';
import { deleteCareLogsForDate, isScheduleDueOnDate, toLocalDateString } from './scheduleDateUtils';

const PlantThumb: React.FC<{ plant: PlantDTO; sizeClass?: string; iconSize?: number }> = ({
  plant,
  sizeClass = 'size-11',
  iconSize = 18,
}) => {
  const [failed, setFailed] = useState(false);
  const src = normalizeImageUrl(plant.imageUrl);

  if (!src || failed) {
    return (
      <span
        className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-600`}
      >
        <Sprout size={iconSize} />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={plant.plantName}
      onError={() => setFailed(true)}
      className={`${sizeClass} shrink-0 rounded-md object-cover bg-surface-muted`}
    />
  );
};

const getHealthBadge = (status?: PlantDTO['healthStatus']) => {
  switch (status) {
    case 'DISEASED':
      return { label: 'Đang bệnh', badgeClass: 'bg-danger-bg text-danger', dotClass: 'bg-danger' };
    case 'MONITORING':
      return { label: 'Cần theo dõi', badgeClass: 'bg-warning-bg text-warning', dotClass: 'bg-warning' };
    default:
      return { label: 'Khỏe mạnh', badgeClass: 'bg-primary-100 text-primary-800', dotClass: 'bg-primary-500' };
  }
};

type CreateModalMode = 'preset' | 'custom';

interface DraftScheduleItem {
  key: string;
  templateId?: string;
  title: string;
  actionType: CareActionCategory;
  intervalDay: number;
  reminderTime: string;
  dosageNotes: string;
}

const ACTION_TYPE_OPTIONS: Array<{
  value: CareActionCategory;
  label: string;
  prefix: string;
  defaultTitle: string;
}> = [
  { value: 'water', label: 'Tưới nước', prefix: '[Tưới nước]', defaultTitle: 'Lịch tưới nước' },
  { value: 'fertilizer', label: 'Dinh dưỡng', prefix: '[Dinh dưỡng]', defaultTitle: 'Lịch dinh dưỡng' },
  { value: 'prune', label: 'Cắt tỉa', prefix: '[Cắt tỉa]', defaultTitle: 'Lịch cắt tỉa' },
  { value: 'general', label: 'Phòng & Trị bệnh', prefix: '[Phòng bệnh]', defaultTitle: 'Lịch phòng bệnh' },
];

const createManualDraft = (actionType: CareActionCategory = 'water'): DraftScheduleItem => {
  const opt = ACTION_TYPE_OPTIONS.find((o) => o.value === actionType) ?? ACTION_TYPE_OPTIONS[0];
  return {
    key: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: opt.defaultTitle,
    actionType,
    intervalDay: 3,
    reminderTime: '08:00',
    dosageNotes: `${opt.prefix} `,
  };
};

const templateToDraft = (tpl: DefaultScheduleTemplate): DraftScheduleItem => ({
  key: `tpl-${tpl.id}`,
  templateId: tpl.id,
  title: tpl.title,
  actionType: tpl.actionType,
  intervalDay: tpl.intervalDay,
  reminderTime: tpl.reminderTime.slice(0, 5),
  dosageNotes: tpl.dosageNotes,
});

const renderDraftActionIcon = (actionType: CareActionCategory) => {
  switch (actionType) {
    case 'fertilizer':
      return <FlaskConical size={14} className="text-warning shrink-0" />;
    case 'prune':
      return <Scissors size={14} className="text-primary-700 shrink-0" />;
    case 'general':
      return <ShieldCheck size={14} className="text-primary-600 shrink-0" />;
    default:
      return <Droplets size={14} className="text-primary-600 shrink-0" />;
  }
};

const swapActionPrefix = (notes: string, newAction: CareActionCategory): string => {
  const opt = ACTION_TYPE_OPTIONS.find((o) => o.value === newAction) ?? ACTION_TYPE_OPTIONS[0];
  const stripped = stripActionPrefix(notes);
  return stripped ? `${opt.prefix} ${stripped}` : `${opt.prefix} `;
};

export const CareScheduleView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [plants, setPlants] = useState<PlantDTO[]>([]);
  const [schedules, setSchedules] = useState<CareScheduleDTO[]>([]);
  const [plantTypes, setPlantTypes] = useState<PlantTypeDTO[]>([]);
  const [diseases, setDiseases] = useState<DiseaseReferenceItem[]>([]);
  const [aiHistory, setAiHistory] = useState<AIDiagnosisHistoryItemDTO[]>([]);
  // Tuần đang xem so với tuần này: 0 = tuần này, -1 = tuần trước, 1 = tuần sau
  const [weekOffset, setWeekOffset] = useState(0);
  // Ánh xạ `task-<scheduleId>-<yyyy-MM-dd>` -> danh sách ID nhật ký đã ghi (hỗ trợ đồng bộ & hoàn tác)
  const [completedLogIdsByTask, setCompletedLogIdsByTask] = useState<Map<string, number[]>>(
    () => new Map()
  );
  // Khóa các thẻ đang gửi API tạo/xóa log để tránh bấm đúp
  const [pendingTaskIds, setPendingTaskIds] = useState<Set<string>>(() => new Set());

  // Modal tạo lịch mới (2 tab lớn: Lịch mặc định & Tự cấu hình)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createMode, setCreateMode] = useState<CreateModalMode>('preset');
  const [newPlantId, setNewPlantId] = useState<number>(0);
  const [newStartDate, setNewStartDate] = useState<string>(() => toLocalDateString(new Date()));
  const [presetDrafts, setPresetDrafts] = useState<DraftScheduleItem[]>([]);
  const [customDrafts, setCustomDrafts] = useState<DraftScheduleItem[]>(() => [
    createManualDraft('water'),
  ]);
  const [createModalError, setCreateModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal sửa lịch (2.1.7.2): id lịch đang sửa, null khi đóng
  const [editingScheduleId, setEditingScheduleId] = useState<number | null>(null);

  // Lỗi của thao tác xóa lịch, hiện ngay trên bảng thay vì chỉ ghi console
  const [actionError, setActionError] = useState<string | null>(null);
  // Thông báo thành công của thao tác kéo thả dời lịch
  const [notice, setNotice] = useState<string | null>(null);
  // Cờ "vừa thả xong": trình duyệt vẫn bắn "click" sau khi kéo xong, cần bỏ qua để không đánh dấu xong nhầm
  const justDragged = useRef(false);
  const markDragEnded = () => {
    justDragged.current = true;
    setTimeout(() => {
      justDragged.current = false;
    }, 150);
  };

  // Thứ 2 của tuần đang xem (tuần này + weekOffset tuần)
  const monday = useMemo(() => {
    const now = new Date();
    const currentDay = now.getDay();
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const start = new Date(now);
    start.setDate(now.getDate() + distanceToMonday + weekOffset * 7);
    return start;
  }, [weekOffset]);

  // Sinh 7 ngày của tuần đang xem từ lịch đã tải; đổi tuần không cần gọi lại API
  const scheduleDays = useMemo<ScheduleDay[]>(() => {
    const plantMap = new Map<number, PlantDTO>(plants.map((p) => [p.id, p]));
    const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];
    const todayStr = toLocalDateString(new Date());
    const days: ScheduleDay[] = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const fullDate = toLocalDateString(d);
      const mm = fullDate.slice(5, 7);
      const dd = fullDate.slice(8, 10);
      const dateStr = `${dd}/${mm}`;

      // Lọc các lịch trùng ngày đến hạn hoặc theo chu kỳ (parse theo giờ cục bộ)
      const dayTasks: ScheduleTask[] = [];

      schedules.forEach((sch) => {
        const p = plantMap.get(sch.plantId);
        if (!p) return; // Chỉ lấy lịch chăm sóc cho các cây thuộc sở hữu của người dùng hiện tại

        if (isScheduleDueOnDate(sch, fullDate)) {
          const taskId = `task-${sch.id}-${fullDate}`;
          const { type, typeLabel } = inferCareTaskType(sch.dosageNotes);
          const cleanNote = stripActionPrefix(sch.dosageNotes);
          dayTasks.push({
            id: taskId,
            scheduleId: sch.id,
            plantId: sch.plantId,
            type,
            typeLabel,
            time: sch.reminderTime ? sch.reminderTime.substring(0, 5) : '08:00',
            plantName: p.plantName,
            note: cleanNote || 'Tưới ẩm gốc và kiểm tra lá',
            completed: (completedLogIdsByTask.get(taskId)?.length ?? 0) > 0,
          });
        }
      });

      days.push({
        dayName: dayNames[i],
        dateStr,
        fullDate,
        isPast: fullDate < todayStr,
        isFuture: fullDate > todayStr,
        badgeCount: dayTasks.length > 0 ? `${dayTasks.length} việc` : undefined,
        isRestDay: dayTasks.length === 0,
        tasks: dayTasks,
      });
    }

    return days;
  }, [monday, schedules, plants, completedLogIdsByTask]);

  // Nhãn khoảng ngày của tuần đang xem, ví dụ "02/11 – 08/11/2026"
  const weekRangeLabel = useMemo(() => {
    const first = scheduleDays[0];
    const last = scheduleDays[scheduleDays.length - 1];
    if (!first || !last) return '';
    return `${first.dateStr} – ${last.dateStr}/${last.fullDate.slice(0, 4)}`;
  }, [scheduleDays]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [allPlants, allSchedules, allLogs] = await Promise.all([
        gardenApiService.getMyPlants(),
        gardenApiService.getCareSchedules(),
        gardenApiService.getAllCareLogs().catch(() => []),
      ]);

      setPlants(allPlants);
      setSchedules(allSchedules);
      setNewPlantId((prev) =>
        prev && allPlants.some((p) => p.id === prev) ? prev : (allPlants[0]?.id ?? 0)
      );

      // Đồng bộ trạng thái "Đã xong" và danh sách ID nhật ký từ máy chủ
      const doneMap = new Map<string, number[]>();
      allLogs.forEach((log) => {
        if (log.careScheduleId && log.performedAt && log.id) {
          const key = `task-${log.careScheduleId}-${log.performedAt}`;
          const existing = doneMap.get(key) ?? [];
          existing.push(log.id);
          doneMap.set(key, existing);
        }
      });
      setCompletedLogIdsByTask(doneMap);

      // Nạp thêm dữ liệu gợi ý lịch mặc định (nếu lỗi mạng vẫn fallback dùng bộ preset tích hợp sẵn)
      const [typesRes, diseasesRes, historyRes] = await Promise.allSettled([
        gardenApiService.getPlantTypes(),
        apiClient.get<DiseaseReferenceItem[]>('/disease'),
        gardenApiService.getDiagnosisHistory(0, 30),
      ]);
      if (typesRes.status === 'fulfilled') setPlantTypes(typesRes.value);
      if (diseasesRes.status === 'fulfilled' && Array.isArray(diseasesRes.value.data)) {
        setDiseases(diseasesRes.value.data);
      }
      if (historyRes.status === 'fulfilled' && Array.isArray(historyRes.value?.content)) {
        setAiHistory(historyRes.value.content);
      }
    } catch (err) {
      console.error('Lỗi khi tải lịch chăm sóc:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    const handlePlantChanged = () => {
      loadData();
    };
    window.addEventListener('garden:plant-added', handlePlantChanged);
    window.addEventListener('garden:plant-updated', handlePlantChanged);
    return () => {
      window.removeEventListener('garden:plant-added', handlePlantChanged);
      window.removeEventListener('garden:plant-updated', handlePlantChanged);
    };
  }, [loadData]);

  // Đánh dấu hoàn thành (ngày đã tới/quá khứ) hoặc hoàn tác (xóa log đã ghi nhầm)
  const toggleTask = async (dayIndex: number, taskId: string, scheduleId: number) => {
    // Bỏ qua cú click do trình duyệt bắn ngay sau khi thả thẻ hoặc khi đang xử lý request
    if (justDragged.current || pendingTaskIds.has(taskId)) return;
    const day = scheduleDays[dayIndex];
    const task = day?.tasks.find((t) => t.id === taskId);
    if (!day || !task) return;

    const todayStr = toLocalDateString(new Date());
    if (!task.completed && (day.isFuture || day.fullDate > todayStr)) {
      return;
    }

    setActionError(null);
    setPendingTaskIds((prev) => {
      const next = new Set(prev);
      next.add(taskId);
      return next;
    });

    if (!task.completed) {
      setCompletedLogIdsByTask((prev) => {
        const next = new Map(prev);
        next.set(taskId, [-1]);
        return next;
      });

      try {
        const created = await gardenApiService.createCareLog({
          careScheduleId: scheduleId,
          performedAt: day.fullDate,
          healthNote: `Hoàn tất chăm sóc theo lịch ngày ${day.dateStr}`,
        });
        setCompletedLogIdsByTask((prev) => {
          const next = new Map(prev);
          next.set(taskId, created?.id ? [created.id] : []);
          return next;
        });
      } catch (err) {
        console.warn('Lỗi khi tạo nhật ký:', err);
        setCompletedLogIdsByTask((prev) => {
          const next = new Map(prev);
          next.delete(taskId);
          return next;
        });
        setActionError(`Không thể lưu nhật ký chăm sóc. ${getErrorMessage(err)}`);
      } finally {
        setPendingTaskIds((prev) => {
          const next = new Set(prev);
          next.delete(taskId);
          return next;
        });
      }
      return;
    }

    const previousIds = completedLogIdsByTask.get(taskId) ?? [];
    setCompletedLogIdsByTask((prev) => {
      const next = new Map(prev);
      next.delete(taskId);
      return next;
    });

    try {
      await deleteCareLogsForDate(scheduleId, day.fullDate, previousIds);
    } catch (err) {
      console.warn('Lỗi khi hoàn tác nhật ký:', err);
      setCompletedLogIdsByTask((prev) => {
        const next = new Map(prev);
        next.set(taskId, previousIds);
        return next;
      });
      setActionError(`Không thể hoàn tác trạng thái chăm sóc. ${getErrorMessage(err)}`);
    } finally {
      setPendingTaskIds((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  // Kéo một việc sang ngày khác: dời cả lịch bằng cách đặt lại nextDueDate = ngày thả (giữ nguyên chu kỳ)
  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    markDragEnded();
    if (!over) return;

    const sourceDay = scheduleDays.find((d) => d.tasks.some((t) => t.id === active.id));
    const task = sourceDay?.tasks.find((t) => t.id === active.id);
    const targetDay = scheduleDays.find((d) => d.fullDate === over.id);
    if (!sourceDay || !task || !targetDay) return;
    if (targetDay.isPast || targetDay.fullDate === sourceDay.fullDate) return;

    const schedule = schedules.find((s) => s.id === task.scheduleId);
    if (!schedule) return;

    const previousDueDate = schedule.nextDueDate;
    const setDueDate = (dueDate: string) =>
      setSchedules((prev) =>
        prev.map((s) => (s.id === schedule.id ? { ...s, nextDueDate: dueDate } : s))
      );

    setActionError(null);
    setNotice(null);
    // Cập nhật lạc quan: thẻ chuyển ngày ngay, lỗi thì trả về chỗ cũ
    setDueDate(targetDay.fullDate);
    try {
      await plantHealthService.updateCareSchedule(schedule.id, {
        intervalDay: schedule.intervalDay,
        reminderTime: schedule.reminderTime,
        dosageNotes: schedule.dosageNotes ?? '',
        nextDueDate: targetDay.fullDate,
        isActive: schedule.isActive,
        plantId: schedule.plantId,
      });
      setNotice(
        `Đã dời lịch ${task.plantName} sang ${targetDay.dayName} (${targetDay.dateStr}), lặp mỗi ${schedule.intervalDay} ngày.`
      );
    } catch (err) {
      console.error('Lỗi khi dời lịch chăm sóc:', err);
      setDueDate(previousDueDate);
      setActionError(`Không thể dời lịch chăm sóc. ${getErrorMessage(err)}`);
    }
  };

  const findLatestDiagnosisForPlant = (plant?: PlantDTO): AIDiagnosisHistoryItemDTO | null => {
    if (!plant) return null;
    return (
      aiHistory.find(
        (h) =>
          (h.plantId && h.plantId === plant.id) ||
          (h.plantName && h.plantName.toLowerCase() === plant.plantName.toLowerCase())
      ) ?? null
    );
  };

  const openCreateModal = () => {
    setCreateModalError(null);
    setCreateMode('preset');
    setNewStartDate(toLocalDateString(new Date()));
    setPresetDrafts([]);
    setCustomDrafts([createManualDraft('water')]);
    setIsCreateModalOpen(true);
  };

  const handleSelectPlantInCreate = (plantId: number) => {
    setNewPlantId(plantId);
    setCreateModalError(null);
    setPresetDrafts([]);
  };

  const handleToggleDefaultTemplate = (template: DefaultScheduleTemplate) => {
    setCreateModalError(null);
    setPresetDrafts((prev) => {
      const exists = prev.some((item) => item.templateId === template.id);
      if (exists) {
        return prev.filter((item) => item.templateId !== template.id);
      }
      return [...prev, templateToDraft(template)];
    });
  };

  const handleTogglePresetGroup = (templates: DefaultScheduleTemplate[]) => {
    if (templates.length === 0) return;
    setCreateModalError(null);
    setPresetDrafts((prev) => {
      const allSelected = templates.every((t) =>
        prev.some((item) => item.templateId === t.id)
      );

      if (allSelected) {
        const templateIds = new Set(templates.map((t) => t.id));
        return prev.filter((item) => !item.templateId || !templateIds.has(item.templateId));
      }

      // Thay thế gọn bằng trọn bộ hiện tại để không cộng dồn với bộ khác
      return templates.map(templateToDraft);
    });
  };

  const handleAddCustomDraft = () => {
    setCreateModalError(null);
    setCustomDrafts((prev) => [...prev, createManualDraft('water')]);
  };

  const handleUpdateDraftInList = (
    mode: CreateModalMode,
    key: string,
    patch: Partial<Pick<DraftScheduleItem, 'actionType' | 'intervalDay' | 'reminderTime' | 'dosageNotes'>>
  ) => {
    const updater = (prev: DraftScheduleItem[]) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const next: DraftScheduleItem = { ...item, ...patch };
        if (patch.actionType && mode === 'custom') {
          const opt = ACTION_TYPE_OPTIONS.find((o) => o.value === patch.actionType);
          if (opt) next.title = opt.defaultTitle;
          next.dosageNotes = swapActionPrefix(item.dosageNotes, patch.actionType);
        }
        return next;
      });

    if (mode === 'preset') setPresetDrafts(updater);
    else setCustomDrafts(updater);
  };

  const handleRemoveDraftFromList = (mode: CreateModalMode, key: string) => {
    if (mode === 'preset') {
      setPresetDrafts((prev) => prev.filter((item) => item.key !== key));
    } else {
      setCustomDrafts((prev) => prev.filter((item) => item.key !== key));
    }
  };

  // Tạo một hoặc nhiều lịch chăm sóc đồng thời lên server theo tab đang chọn
  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeDrafts = createMode === 'preset' ? presetDrafts : customDrafts;
    if (!newPlantId || activeDrafts.length === 0) return;
    setCreateModalError(null);

    const invalidItem = activeDrafts.find(
      (item) => !Number.isFinite(item.intervalDay) || item.intervalDay < 1 || item.intervalDay > 365
    );
    if (invalidItem) {
      setCreateModalError(`Chu kỳ của "${invalidItem.title}" phải từ 1 đến 365 ngày.`);
      return;
    }

    try {
      setIsSubmitting(true);
      await Promise.all(
        activeDrafts.map((item) =>
          gardenApiService.createCareSchedule({
            plantId: Number(newPlantId),
            intervalDay: Number(item.intervalDay),
            reminderTime:
              item.reminderTime.length === 5 ? `${item.reminderTime}:00` : item.reminderTime,
            dosageNotes: item.dosageNotes.trim(),
            nextDueDate: newStartDate,
            isActive: true,
          })
        )
      );

      const targetPlant = plants.find((p) => p.id === Number(newPlantId));
      const createdCount = activeDrafts.length;
      setIsCreateModalOpen(false);
      await loadData();
      setNotice(
        createdCount > 1
          ? `Đã tạo ${createdCount} lịch chăm sóc mới cho ${targetPlant?.plantName ?? 'cây đã chọn'}.`
          : `Đã tạo lịch chăm sóc mới cho ${targetPlant?.plantName ?? 'cây đã chọn'}.`
      );
    } catch (err) {
      console.error('Không thể tạo lịch chăm sóc:', err);
      setCreateModalError(`Không thể lưu lịch chăm sóc. ${getErrorMessage(err)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xóa lịch chăm sóc
  const handleDeleteSchedule = async (scheduleId: number) => {
    if (
      !window.confirm(
        'Bạn có chắc chắn muốn xóa lịch chăm sóc này? Toàn bộ nhật ký của lịch này cũng sẽ bị xóa.'
      )
    )
      return;
    setActionError(null);
    setNotice(null);
    try {
      await gardenApiService.deleteCareSchedule(scheduleId);
      await loadData();
      setNotice('Đã xóa lịch chăm sóc thành công.');
    } catch (err) {
      console.error('Lỗi khi xóa lịch chăm sóc:', err);
      setActionError(`Không thể xóa lịch chăm sóc. ${getErrorMessage(err)}`);
    }
  };

  // Cập nhật lịch chăm sóc đã có (PUT /care-schedule/{id}); ném lỗi để modal giữ nguyên và báo lỗi
  const handleUpdateSchedule = async (
    scheduleId: number,
    plantId: number,
    values: CareScheduleFormValues
  ) => {
    await plantHealthService.updateCareSchedule(
      scheduleId,
      toCareScheduleRequest(values, plantId)
    );
    // Đóng modal trước khi tải lại: loadData() bật màn hình tải nên modal sẽ bị gỡ.
    setEditingScheduleId(null);
    await loadData();
    setNotice('Đã cập nhật lịch chăm sóc thành công.');
  };

  // Bật lại lịch đang tạm dừng (isActive = false -> true)
  const handleReactivateSchedule = async (schedule: CareScheduleDTO) => {
    setActionError(null);
    setNotice(null);
    try {
      await plantHealthService.updateCareSchedule(schedule.id, {
        intervalDay: schedule.intervalDay,
        reminderTime: schedule.reminderTime,
        dosageNotes: schedule.dosageNotes ?? '',
        nextDueDate: schedule.nextDueDate || toLocalDateString(new Date()),
        isActive: true,
        plantId: schedule.plantId,
      });
      await loadData();
      const targetPlant = plants.find((p) => p.id === schedule.plantId);
      setNotice(`Đã bật lại lịch chăm sóc cho ${targetPlant?.plantName ?? 'cây đã chọn'}.`);
    } catch (err) {
      console.error('Không thể bật lại lịch chăm sóc:', err);
      setActionError(`Không thể bật lại lịch chăm sóc. ${getErrorMessage(err)}`);
    }
  };

  // Lịch đang sửa, đổi từ CareScheduleDTO sang kiểu modal cần (dosageNotes bắt buộc là chuỗi)
  const editingSchedule: CareScheduleResponse | null = (() => {
    const found = schedules.find((s) => s.id === editingScheduleId);
    return found
      ? {
          id: found.id,
          plantId: found.plantId,
          intervalDay: found.intervalDay,
          reminderTime: found.reminderTime,
          dosageNotes: found.dosageNotes ?? '',
          nextDueDate: found.nextDueDate,
          isActive: found.isActive,
          createdAt: found.createdAt ?? '',
        }
      : null;
  })();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <p className="text-xs text-ink-muted">Đang tải bảng lịch chu kỳ chăm sóc từ máy chủ...</p>
      </div>
    );
  }

  const totalTasksInWeek = scheduleDays.reduce((acc, d) => acc + d.tasks.length, 0);
  const completedTasksInWeek = scheduleDays.reduce(
    (acc, d) => acc + d.tasks.filter((t) => t.completed).length,
    0
  );
  const completionPercent =
    totalTasksInWeek > 0 ? Math.round((completedTasksInWeek / totalTasksInWeek) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* 1. Tiêu đề và nút Tạo lịch mới */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
            <span>Lịch chăm sóc vườn cây</span>
            <Calendar size={20} className="text-primary-600" />
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Quản lý chu kỳ nước, dinh dưỡng & sức khỏe từng cây theo dữ liệu thực từ máy chủ
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 px-3.5 text-xs font-semibold text-white shadow-sm transition active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus size={15} />
          <span>Tạo lịch chăm sóc mới</span>
        </button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-danger/30 bg-danger-bg px-4 py-3 text-xs font-semibold text-danger"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Đóng thông báo lỗi"
            className="shrink-0 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-xs font-semibold text-primary-800"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Đóng thông báo"
            className="shrink-0 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 2. Bảng Lịch Tuần (Main Week Board) */}
      <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-surface-muted/60 space-y-4">
        {/* Navigation & Thống kê tuần */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-surface-muted pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-surface-muted bg-surface-muted/40 p-0.5">
              <button
                type="button"
                onClick={() => setWeekOffset((offset) => offset - 1)}
                className="flex size-7 items-center justify-center rounded text-ink-muted hover:bg-surface hover:text-ink transition cursor-pointer"
                aria-label="Tuần trước"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((offset) => offset + 1)}
                className="flex size-7 items-center justify-center rounded text-ink-muted hover:bg-surface hover:text-ink transition cursor-pointer"
                aria-label="Tuần sau"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-ink">
              {weekOffset === 0 ? 'Lịch trình 7 ngày tuần này' : 'Lịch trình 7 ngày'}
              <span className="ml-2 text-xs font-medium text-ink-muted">{weekRangeLabel}</span>
            </h3>
            {weekOffset !== 0 && (
              <button
                type="button"
                onClick={() => setWeekOffset(0)}
                className="rounded-lg border border-surface-muted px-2.5 py-1 text-[11px] font-semibold text-primary-700 hover:bg-primary-50 transition cursor-pointer"
              >
                Về tuần này
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-primary-600" />
              <span>Đang chờ thực hiện</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-surface-muted border border-ink-faint" />
              <span>Đã hoàn tất</span>
            </span>
          </div>
        </div>

        {/* 7 Cột Ngày */}
        <WeekDndBoard
          onDragEnd={handleDragEnd}
          onDragCancel={markDragEnded}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3"
        >
          {scheduleDays.map((day, dayIdx) => (
            <DroppableDayColumn key={day.dayName} day={day}>
              {/* Tiêu đề ngày */}
              <div className="flex items-center justify-between border-b border-surface-muted/70 pb-2 mb-2.5">
                <div>
                  <p className="text-xs font-semibold text-ink">{day.dayName}</p>
                  <p className="text-[11px] text-ink-faint font-medium">{day.dateStr}</p>
                </div>

                {day.badgeCount && (
                  <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold text-primary-800">
                    {day.badgeCount}
                  </span>
                )}

                {day.isRestDay && (
                  <span className="text-ink-faint">
                    <Coffee size={14} />
                  </span>
                )}
              </div>

              {/* Danh sách nhiệm vụ trong ngày */}
              <div className="flex-1 space-y-2">
                {day.isRestDay ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-3 text-ink-faint border border-dashed border-surface-muted rounded-lg">
                    <span className="flex size-7 items-center justify-center rounded-full bg-surface-muted mb-1 text-ink-muted">
                      <Coffee size={14} />
                    </span>
                    <p className="text-xs font-semibold text-ink">Ngày nghỉ</p>
                    <p className="text-[10px] text-ink-faint mt-0.5">
                      Đất thông thoáng tự nhiên.
                    </p>
                  </div>
                ) : (
                  day.tasks.map((task) => (
                    <DraggableTaskCard
                      key={task.id}
                      task={task}
                      fullDate={day.fullDate}
                      isFuture={day.isFuture}
                      isPending={pendingTaskIds.has(task.id)}
                      onToggle={() => toggleTask(dayIdx, task.id, task.scheduleId)}
                      onEdit={() => setEditingScheduleId(task.scheduleId)}
                      onDelete={() => handleDeleteSchedule(task.scheduleId)}
                    />
                  ))
                )}
              </div>
            </DroppableDayColumn>
          ))}
        </WeekDndBoard>
      </div>

      {/* 3. Khối tóm tắt tiến độ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-surface p-5 shadow-sm border border-surface-muted/60 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-bold text-ink flex items-center gap-1.5">
              <Calendar size={15} className="text-primary-600" />
              <span>Tiến độ chăm sóc tuần này</span>
            </h4>
            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[11px] font-bold text-primary-800">
              {completionPercent}% hoàn thành
            </span>
          </div>

          <div>
            <p className="text-2xl font-bold text-ink">
              {completedTasksInWeek}
              <span className="text-sm font-normal text-ink-faint">/{totalTasksInWeek}</span>{' '}
              <span className="text-xs font-medium text-ink-muted">
                Tác vụ đã hoàn tất và ghi log
              </span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full bg-primary-500 rounded-full transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-ink-faint">
              Còn {totalTasksInWeek - completedTasksInWeek} tác vụ đang chờ thực hiện
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-primary-50/40 p-5 shadow-sm border border-primary-200/50 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-bold text-primary-900 flex items-center gap-1.5">
              <Radio size={15} className="text-primary-600" />
              <span>Tổng số lịch đang hoạt động</span>
            </h4>
            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[11px] font-bold text-primary-800">
              {schedules.filter((s) => s.isActive && plants.some((p) => p.id === s.plantId)).length} chu kỳ
            </span>
          </div>

          <div>
            <p className="text-xs text-primary-950/90 leading-relaxed">
              Các lịch chăm sóc được đồng bộ tự động với máy chủ cơ sở dữ liệu. Bấm vào tác vụ đã đến ngày để đánh dấu hoàn thành, hoặc bấm lại để hoàn tác.
            </p>
          </div>
        </div>
      </div>

      {/* Danh sách lịch chăm sóc đang tạm dừng (isActive = false) */}
      {(() => {
        const plantMap = new Map<number, PlantDTO>(plants.map((p) => [p.id, p]));
        const inactiveSchedules = schedules.filter(
          (s) => !s.isActive && plantMap.has(s.plantId)
        );
        if (inactiveSchedules.length === 0) return null;
        return (
          <section
            aria-label="Lịch chăm sóc đang tạm dừng"
            className="rounded-xl bg-surface p-5 shadow-sm border border-surface-muted/60 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs sm:text-sm font-bold text-ink">
                Lịch chăm sóc đang tạm dừng ({inactiveSchedules.length})
              </h4>
              <span className="text-[11px] text-ink-muted">
                Bạn có thể bật lại bất kỳ lúc nào
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {inactiveSchedules.map((sch) => {
                const p = plantMap.get(sch.plantId)!;
                const { typeLabel } = inferCareTaskType(sch.dosageNotes);
                const cleanNote = stripActionPrefix(sch.dosageNotes);
                return (
                  <div
                    key={sch.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-surface-muted bg-surface-muted/35 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">
                        {p.plantName} · {typeLabel}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">
                        Mỗi {sch.intervalDay} ngày · {sch.reminderTime?.substring(0, 5) || '08:00'}
                        {cleanNote ? ` · ${cleanNote}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReactivateSchedule(sch)}
                        className="rounded-md bg-primary-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-primary-700 transition cursor-pointer"
                      >
                        Bật lại
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSchedule(sch.id)}
                        className="rounded-md bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-danger hover:bg-danger-bg transition cursor-pointer"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* 4. Modal Tạo Lịch Chăm Sóc Mới */}
      {isCreateModalOpen && (() => {
        const selectedCreatePlant = plants.find((p) => p.id === Number(newPlantId));
        const selectedHealth = getHealthBadge(selectedCreatePlant?.healthStatus);
        const selectedTemplateIds = presetDrafts
          .map((d) => d.templateId)
          .filter((id): id is string => Boolean(id));
        const activeDrafts = createMode === 'preset' ? presetDrafts : customDrafts;

        const renderDraftListSection = (mode: CreateModalMode, items: DraftScheduleItem[]) => (
          <section aria-label="Thông số lịch áp dụng" className="rounded-lg bg-surface-muted p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  {mode === 'preset' ? 'Điều chỉnh lịch đã chọn' : 'Danh sách lịch tự cấu hình'}
                </span>
                <span className="rounded-sm bg-primary-100 px-1.5 py-0.5 text-[10px] font-semibold text-primary-800 tabular-nums">
                  {items.length} lịch
                </span>
                <span className="relative inline-flex items-center group/hint">
                  <button
                    type="button"
                    aria-label="Giải thích cấu hình đồng thời"
                    className="inline-flex size-5 items-center justify-center rounded text-ink-faint hover:text-primary-700 outline-none cursor-pointer"
                  >
                    <CircleHelp size={14} />
                  </button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-0 mb-2 z-30 w-64 rounded-md bg-ink px-3 py-2 text-[11px] font-normal leading-relaxed text-white shadow-lg opacity-0 translate-y-1 transition duration-150 group-hover/hint:opacity-100 group-hover/hint:translate-y-0 group-focus-within/hint:opacity-100 group-focus-within/hint:translate-y-0"
                  >
                    Mọi lịch bên dưới bắt đầu từ Ngày bắt đầu chung và lặp theo chu kỳ riêng. Bạn có thể sửa giờ nhắc và ghi chú cho từng lịch trước khi lưu.
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  <span>Bắt đầu:</span>
                  <input
                    type="date"
                    required
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="rounded-md bg-surface px-2 py-1 text-xs font-medium text-ink shadow-xs focus:shadow-focus outline-none"
                  />
                </label>

                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      mode === 'preset'
                        ? setPresetDrafts([])
                        : setCustomDrafts([createManualDraft('water')])
                    }
                    className="inline-flex items-center gap-1 rounded-md bg-surface px-2.5 py-1.5 text-[11px] font-medium text-ink-muted shadow-xs hover:text-ink transition cursor-pointer"
                  >
                    <RotateCcw size={12} />
                    <span>Làm mới</span>
                  </button>
                )}

                {mode === 'custom' && (
                  <button
                    type="button"
                    onClick={handleAddCustomDraft}
                    className="inline-flex items-center gap-1 rounded-md bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-primary-700 shadow-xs hover:bg-primary-50 transition cursor-pointer"
                  >
                    <Plus size={12} />
                    <span>Thêm dòng lịch</span>
                  </button>
                )}
              </div>
            </div>

            {items.length === 0 ? (
              <div className="rounded-md bg-surface p-3.5 text-center space-y-2 shadow-xs">
                <p className="text-xs text-ink-muted">
                  {mode === 'preset'
                    ? 'Chọn 1 hoặc nhiều mẫu lịch ở trên để xem và chỉnh thông số tại đây.'
                    : 'Chưa có dòng lịch nào. Bấm Thêm dòng lịch để bắt đầu tự cấu hình.'}
                </p>
                {mode === 'custom' && (
                  <button
                    type="button"
                    onClick={handleAddCustomDraft}
                    className="inline-flex items-center gap-1 rounded-md bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100 transition cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Thêm dòng lịch</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {items.map((draft, index) => (
                  <div
                    key={draft.key}
                    className="rounded-md bg-surface p-3 shadow-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded bg-surface-muted">
                          {renderDraftActionIcon(draft.actionType)}
                        </span>
                        {mode === 'custom' ? (
                          <select
                            aria-label={`Loại công việc dòng ${index + 1}`}
                            value={draft.actionType}
                            onChange={(e) =>
                              handleUpdateDraftInList(mode, draft.key, {
                                actionType: e.target.value as CareActionCategory,
                              })
                            }
                            className="rounded bg-surface-muted px-2 py-1 text-xs font-semibold text-ink outline-none focus:bg-surface focus:shadow-focus"
                          >
                            {ACTION_TYPE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {items.length > 1 ? `${index + 1}. ` : ''}
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs font-semibold text-ink truncate">
                            {items.length > 1 ? `${index + 1}. ` : ''}
                            {draft.title}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1 text-[11px] text-ink-muted">
                          <span>Mỗi</span>
                          <input
                            type="number"
                            min="1"
                            max="365"
                            required
                            aria-label={`Chu kỳ của ${draft.title}`}
                            value={draft.intervalDay}
                            onChange={(e) =>
                              handleUpdateDraftInList(mode, draft.key, {
                                intervalDay: Number(e.target.value),
                              })
                            }
                            className="w-14 px-2 py-1 rounded bg-surface-muted text-ink text-xs font-semibold text-center focus:bg-surface focus:shadow-focus outline-none tabular-nums"
                          />
                          <span>ngày</span>
                        </label>

                        <label className="flex items-center gap-1 text-[11px] text-ink-muted">
                          <span>Lúc</span>
                          <input
                            type="time"
                            required
                            aria-label={`Giờ nhắc của ${draft.title}`}
                            value={draft.reminderTime}
                            onChange={(e) =>
                              handleUpdateDraftInList(mode, draft.key, {
                                reminderTime: e.target.value,
                              })
                            }
                            className="px-2 py-1 rounded bg-surface-muted text-ink text-xs font-medium focus:bg-surface focus:shadow-focus outline-none"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => handleRemoveDraftFromList(mode, draft.key)}
                          aria-label={`Bỏ ${draft.title}`}
                          className="p-1 text-ink-faint hover:text-danger rounded transition cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <textarea
                        rows={2}
                        maxLength={300}
                        aria-label={`Ghi chú cho ${draft.title}`}
                        value={draft.dosageNotes}
                        onChange={(e) =>
                          handleUpdateDraftInList(mode, draft.key, {
                            dosageNotes: e.target.value,
                          })
                        }
                        placeholder="Ví dụ: [Tưới nước] Tưới 200ml nước đều quanh chậu"
                        className="w-full px-2.5 py-1.5 rounded bg-surface-muted text-ink text-xs focus:bg-surface focus:shadow-focus outline-none resize-none leading-relaxed"
                      />
                      <div className="flex justify-end">
                        <span className="text-[10px] text-ink-faint tabular-nums">
                          {draft.dosageNotes.length}/300
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in">
            <div className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-surface rounded-lg shadow-lg overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 bg-surface shadow-xs shrink-0">
                <h3 className="text-base font-bold text-ink">Thiết lập lịch chăm sóc</h3>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  disabled={isSubmitting}
                  aria-label="Đóng"
                  className="p-1 text-ink-faint hover:text-ink rounded transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateSchedule} className="overflow-y-auto p-5 space-y-4 flex-1 custom-scrollbar">
                {createModalError && (
                  <div
                    role="alert"
                    className="rounded-md bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger"
                  >
                    {createModalError}
                  </div>
                )}

                {/* Khối 1: Chọn cây trực quan có ảnh */}
                <section aria-label="Chọn cây trồng" className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">Cây cần lập lịch</span>
                    {plants.length > 1 && (
                      <span className="text-[11px] text-ink-faint">
                        {plants.length} cây trong vườn
                      </span>
                    )}
                  </div>

                  {plants.length === 0 ? (
                    <p className="rounded-md bg-danger-bg px-3 py-2.5 text-xs text-danger">
                      Vườn chưa có cây nào. Hãy thêm cây vào vườn trước khi thiết lập lịch.
                    </p>
                  ) : (
                    <>
                      {selectedCreatePlant && (
                        <div className="flex items-center justify-between gap-3 rounded-lg bg-primary-50/70 p-2.5 shadow-xs">
                          <div className="flex items-center gap-3 min-w-0">
                            <PlantThumb plant={selectedCreatePlant} sizeClass="size-12" iconSize={20} />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-ink truncate">
                                {selectedCreatePlant.plantName}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted truncate">
                                <MapPin size={11} className="shrink-0 text-primary-600" />
                                <span>{selectedCreatePlant.location || 'Trong nhà'}</span>
                              </p>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[11px] font-medium shrink-0 ${selectedHealth.badgeClass}`}
                          >
                            <span className={`size-1.5 rounded-full ${selectedHealth.dotClass}`} />
                            {selectedHealth.label}
                          </span>
                        </div>
                      )}

                      {plants.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
                          {plants.map((p) => {
                            const active = p.id === Number(newPlantId);
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => handleSelectPlantInCreate(p.id)}
                                className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium shrink-0 transition cursor-pointer ${
                                  active
                                    ? 'bg-primary-100 text-primary-800 shadow-xs font-semibold'
                                    : 'bg-surface-muted text-ink-muted hover:bg-surface-sunken/50 hover:text-ink'
                                }`}
                              >
                                <PlantThumb plant={p} sizeClass="size-6" iconSize={13} />
                                <span className="max-w-[140px] truncate">{p.plantName}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </section>

                {/* 2 Tab lớn: Lịch mặc định | Tự cấu hình */}
                {plants.length > 0 && (
                  <>
                    <div
                      role="tablist"
                      aria-label="Chế độ tạo lịch"
                      className="grid grid-cols-2 gap-1.5 rounded-lg bg-surface-muted p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={createMode === 'preset'}
                        onClick={() => {
                          setCreateModalError(null);
                          setCreateMode('preset');
                        }}
                        className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                          createMode === 'preset'
                            ? 'bg-surface text-primary-700 shadow-sm'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        <Sparkles size={14} />
                        <span>Lịch mặc định</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={createMode === 'custom'}
                        onClick={() => {
                          setCreateModalError(null);
                          setCreateMode('custom');
                        }}
                        className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                          createMode === 'custom'
                            ? 'bg-surface text-primary-700 shadow-sm'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        <SlidersHorizontal size={14} />
                        <span>Tự cấu hình</span>
                      </button>
                    </div>

                    {createMode === 'preset' ? (
                      <>
                        <DefaultSchedulePicker
                          plant={selectedCreatePlant}
                          plantTypes={plantTypes}
                          diseases={diseases}
                          latestDiagnosis={findLatestDiagnosisForPlant(selectedCreatePlant)}
                          selectedTemplateIds={selectedTemplateIds}
                          onToggleTemplate={handleToggleDefaultTemplate}
                          onTogglePresetGroup={handleTogglePresetGroup}
                          onResetSelection={() => setPresetDrafts([])}
                        />
                        {renderDraftListSection('preset', presetDrafts)}
                      </>
                    ) : (
                      renderDraftListSection('custom', customDrafts)
                    )}
                  </>
                )}

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2 rounded-md bg-surface text-xs font-semibold text-ink-muted shadow-xs hover:bg-surface-muted transition cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || plants.length === 0 || activeDrafts.length === 0}
                    className="px-4 py-2 rounded-md bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting
                      ? 'Đang lưu...'
                      : activeDrafts.length > 1
                      ? `Lưu ${activeDrafts.length} lịch chăm sóc`
                      : 'Lưu lịch chăm sóc'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* 5. Modal Cập nhật lịch chăm sóc mới (2.1.7.2) */}
      {editingSchedule && (
        <UpdateCareScheduleModal
          open
          plantName={
            plants.find((p) => p.id === editingSchedule.plantId)?.plantName ?? 'cây này'
          }
          schedule={editingSchedule}
          onClose={() => setEditingScheduleId(null)}
          onSubmit={(values) =>
            handleUpdateSchedule(editingSchedule.id, editingSchedule.plantId, values)
          }
        />
      )}
    </div>
  );
};

export default CareScheduleView;
