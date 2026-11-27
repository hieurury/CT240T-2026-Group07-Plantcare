import React, { useState, useMemo, useEffect } from 'react';
import DiaryFilterBar from './DiaryFilterBar';
import DiaryTimelineFeed from './DiaryTimelineFeed';
import Diary30DaysStatsWidget from './Diary30DaysStatsWidget';
import type { DiaryActivityType, DiaryDateGroup, DiaryItem, Diary30DaysStats } from '../../../types/garden';
import {
  gardenApiService,
  normalizeImageUrl,
  type CareScheduleDTO,
  type PlantDTO,
} from '../../../services/gardenService';
import { Loader2 } from 'lucide-react';
import { mapCareNotesToDiaryActivity, toLocalDateString } from '../schedule/scheduleDateUtils';

interface CareDiaryViewProps {
  onViewItemDetail?: (item: DiaryItem) => void;
}

const DEFAULT_PLANT_IMAGE =
  'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=400&q=80';

export const CareDiaryView: React.FC<CareDiaryViewProps> = ({ onViewItemDetail }) => {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<DiaryActivityType>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [diaryGroups, setDiaryGroups] = useState<DiaryDateGroup[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        // 1. Lấy danh sách cây và lịch chăm sóc thuộc sở hữu của người dùng hiện tại
        const [userPlants, allSchedules, allLogs] = await Promise.all([
          gardenApiService.getMyPlants(),
          gardenApiService.getCareSchedules(),
          gardenApiService.getAllCareLogs().catch(() => null),
        ]);

        if (userPlants.length === 0) {
          setDiaryGroups([]);
          return;
        }

        const plantMap = new Map<number, PlantDTO>(userPlants.map((p) => [p.id, p]));
        const userSchedules = allSchedules.filter((s) => plantMap.has(s.plantId));
        const scheduleMap = new Map<number, CareScheduleDTO>(userSchedules.map((s) => [s.id, s]));

        if (userSchedules.length === 0) {
          setDiaryGroups([]);
          return;
        }

        // 2. Ghép log với lịch và cây (ưu tiên dùng kết quả GET /care-logs; fallback theo từng lịch nếu thiếu careScheduleId)
        let flattened: Array<{ log: Awaited<ReturnType<typeof gardenApiService.getCareLogsBySchedule>>[number]; plant: PlantDTO; schedule: CareScheduleDTO }> = [];

        if (Array.isArray(allLogs) && allLogs.every((l) => typeof l.careScheduleId === 'number')) {
          flattened = allLogs
            .map((log) => {
              const schedule = scheduleMap.get(log.careScheduleId!);
              const plant = schedule ? plantMap.get(schedule.plantId) : undefined;
              return schedule && plant ? { log, plant, schedule } : null;
            })
            .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
        } else {
          const scheduleLogs = await Promise.all(
            userSchedules.map(async (schedule) => {
              try {
                const logs = await gardenApiService.getCareLogsBySchedule(schedule.id);
                const plant = plantMap.get(schedule.plantId)!;
                return logs.map((log) => ({ log, plant, schedule }));
              } catch {
                return [];
              }
            })
          );
          flattened = scheduleLogs.flat();
        }

        if (flattened.length === 0) {
          setDiaryGroups([]);
          return;
        }

        // 3. Nhóm các logs theo ngày, phân loại đúng theo dosageNotes của lịch
        const groupsMap = new Map<string, DiaryItem[]>();

        flattened.forEach(({ log, plant, schedule }) => {
          const date = log.performedAt || log.createdAt || '';
          const { type, typeLabel } = mapCareNotesToDiaryActivity(schedule.dosageNotes);
          const item: DiaryItem = {
            id: `log-${log.id}`,
            plantId: plant.id,
            plantingDate: plant.plantingDate,
            healthStatus: plant.healthStatus,
            wateringIntervalLabel: `Định kỳ ${schedule.intervalDay} ngày/lần`,
            type,
            typeLabel,
            time: schedule.reminderTime ? schedule.reminderTime.substring(0, 5) : '08:00',
            statusLabel: 'Đã hoàn thành',
            statusType: 'completed',
            plantName: plant.plantName,
            scientificName: plant.notes ? plant.notes.split('.')[0] : 'Cây trong vườn',
            description:
              log.healthNote || schedule.dosageNotes || 'Đã hoàn thành chăm sóc cây đúng lịch chu kỳ',
            location: plant.location || 'Trong nhà',
            thumbnailUrl: normalizeImageUrl(log.logImageUrl || plant.imageUrl) || DEFAULT_PLANT_IMAGE,
          };

          if (!groupsMap.has(date)) {
            groupsMap.set(date, []);
          }
          groupsMap.get(date)!.push(item);
        });

        // 4. Sắp xếp ngày mới nhất lên đầu và các hoạt động trong ngày giảm dần theo giờ
        const groups: DiaryDateGroup[] = Array.from(groupsMap.entries())
          .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
          .map(([dateKey, items], idx) => {
            const sortedItems = [...items].sort((a, b) => b.time.localeCompare(a.time));
            return {
              id: `group-${dateKey || idx}`,
              dateKey,
              dateTitle: dateKey ? `Ngày ${dateKey}` : 'Gần đây',
              badgeLabel: `${sortedItems.length} hoạt động hoàn thành`,
              badgeType: 'default',
              items: sortedItems,
            };
          });

        setDiaryGroups(groups);
      } catch (err) {
        console.warn('Lỗi khi tải nhật ký chăm sóc từ máy chủ:', err);
        setDiaryGroups([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const availableMonths = useMemo<string[]>(() => {
    const months = new Set<string>();
    diaryGroups.forEach((group) => {
      if (group.dateKey && group.dateKey.length >= 7) {
        months.add(group.dateKey.slice(0, 7));
      }
    });
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [diaryGroups]);

  const monthFilteredGroups = useMemo<DiaryDateGroup[]>(() => {
    if (selectedMonth === 'all') return diaryGroups;
    return diaryGroups.filter((group) => group.dateKey.startsWith(selectedMonth));
  }, [diaryGroups, selectedMonth]);

  // Lọc các hoạt động nhật ký theo loại & từ khóa
  const filteredGroups = useMemo<DiaryDateGroup[]>(() => {
    return monthFilteredGroups
      .map((group) => {
        const matchingItems = group.items.filter((item) => {
          if (selectedType !== 'all' && item.type !== selectedType) {
            return false;
          }
          if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            return (
              item.plantName.toLowerCase().includes(q) ||
              item.scientificName.toLowerCase().includes(q) ||
              item.typeLabel.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q) ||
              item.location.toLowerCase().includes(q)
            );
          }
          return true;
        });

        return {
          ...group,
          items: matchingItems,
        };
      })
      .filter((group) => group.items.length > 0);
  }, [monthFilteredGroups, searchQuery, selectedType]);

  const monthScopedItems = useMemo(
    () => monthFilteredGroups.flatMap((g) => g.items),
    [monthFilteredGroups]
  );

  const dynamicCounts = useMemo<Partial<Record<DiaryActivityType, number>>>(() => {
    return {
      all: monthScopedItems.length,
      water: monthScopedItems.filter((i) => i.type === 'water').length,
      fertilizer: monthScopedItems.filter((i) => i.type === 'fertilizer').length,
      prune: monthScopedItems.filter((i) => i.type === 'prune').length,
      fungus: monthScopedItems.filter((i) => i.type === 'fungus').length,
      'health-check': monthScopedItems.filter((i) => i.type === 'health-check').length,
      repot: monthScopedItems.filter((i) => i.type === 'repot').length,
    };
  }, [monthScopedItems]);

  const calculated30DaysStats = useMemo<Diary30DaysStats>(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    const cutoffStr = toLocalDateString(cutoff);
    const recentItems = diaryGroups
      .filter((g) => !g.dateKey || g.dateKey >= cutoffStr)
      .flatMap((g) => g.items);

    return {
      waterCount: recentItems.filter((i) => i.type === 'water').length,
      fertilizerCount: recentItems.filter((i) => i.type === 'fertilizer').length,
      pruneCount: recentItems.filter((i) => i.type === 'prune').length,
      aiCheckCount: recentItems.filter(
        (i) => i.type === 'health-check' || i.type === 'fungus'
      ).length,
    };
  }, [diaryGroups]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <p className="text-xs text-ink-muted">Đang tải nhật ký chăm sóc của vườn cây...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Thanh lọc và tìm kiếm */}
      <DiaryFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        selectedMonth={selectedMonth}
        availableMonths={availableMonths}
        onMonthChange={setSelectedMonth}
        counts={dynamicCounts}
      />

      {/* 2. Dòng thời gian nhật ký */}
      {filteredGroups.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-surface py-16 px-4 text-center shadow-sm border border-surface-muted">
          <p className="text-base font-bold text-ink">Chưa có nhật ký nào phù hợp</p>
          <p className="mt-1 text-xs text-ink-muted">
            Vui lòng thử tìm kiếm với từ khóa khác hoặc hoàn tất một lịch chăm sóc để tạo nhật ký.
          </p>
        </div>
      ) : (
        <DiaryTimelineFeed
          groups={filteredGroups}
          onViewItemDetail={onViewItemDetail}
        />
      )}

      {/* 3. Thống kê hoạt động 30 ngày */}
      <Diary30DaysStatsWidget stats={calculated30DaysStats} />
    </div>
  );
};

export default CareDiaryView;
