import React, { useState, useMemo, useEffect } from 'react';
import DiaryFilterBar from './DiaryFilterBar';
import DiaryTimelineFeed from './DiaryTimelineFeed';
import Diary30DaysStatsWidget from './Diary30DaysStatsWidget';
import type { DiaryActivityType, DiaryDateGroup, DiaryItem, Diary30DaysStats } from '../../../types/garden';
import { gardenApiService, type PlantDTO } from '../../../services/gardenService';
import { Loader2 } from 'lucide-react';

interface CareDiaryViewProps {
  onViewItemDetail?: (item: DiaryItem) => void;
}

export const CareDiaryView: React.FC<CareDiaryViewProps> = ({ onViewItemDetail }) => {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<DiaryActivityType>('all');
  const [diaryGroups, setDiaryGroups] = useState<DiaryDateGroup[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        // 1. Lấy danh sách cây thuộc sở hữu của người dùng hiện tại
        const [userPlants, allSchedules] = await Promise.all([
          gardenApiService.getUserPlants(),
          gardenApiService.getCareSchedules(),
        ]);

        if (userPlants.length === 0) {
          setDiaryGroups([]);
          return;
        }

        const plantMap = new Map<number, PlantDTO>(userPlants.map((p) => [p.id, p]));
        const userSchedules = allSchedules.filter((s) => plantMap.has(s.plantId));

        if (userSchedules.length === 0) {
          setDiaryGroups([]);
          return;
        }

        // 2. Lấy logs của các lịch thuộc cây của người dùng này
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

        const flattened = scheduleLogs.flat();

        if (flattened.length === 0) {
          setDiaryGroups([]);
          return;
        }

        // 3. Nhóm các logs theo ngày
        const groupsMap = new Map<string, DiaryItem[]>();

        flattened.forEach(({ log, plant, schedule }) => {
          const date = log.performedAt || log.createdAt || '';
          const item: DiaryItem = {
            id: `log-${log.id}`,
            type: 'water',
            typeLabel: 'Tưới nước',
            time: schedule.reminderTime ? schedule.reminderTime.substring(0, 5) : '08:00',
            statusLabel: 'Đã hoàn thành',
            statusType: 'completed',
            plantName: plant.plantName,
            scientificName: plant.notes ? plant.notes.split('.')[0] : 'Cây trong vườn',
            description: log.healthNote || schedule.dosageNotes || 'Đã hoàn thành chăm sóc cây đúng lịch chu kỳ',
            location: plant.location || 'Trong nhà',
            thumbnailUrl:
              log.logImageUrl ||
              plant.imageUrl ||
              'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=400&q=80',
          };

          if (!groupsMap.has(date)) {
            groupsMap.set(date, []);
          }
          groupsMap.get(date)!.push(item);
        });

        const groups: DiaryDateGroup[] = Array.from(groupsMap.entries()).map(
          ([dateKey, items], idx) => ({
            id: `group-${idx}`,
            dateKey,
            dateTitle: dateKey ? `Ngày ${dateKey}` : 'Gần đây',
            badgeLabel: `${items.length} hoạt động hoàn thành`,
            badgeType: 'default',
            items,
          })
        );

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

  // Lọc các hoạt động nhật ký
  const filteredGroups = useMemo<DiaryDateGroup[]>(() => {
    return diaryGroups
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
  }, [diaryGroups, searchQuery, selectedType]);

  const allDiaryItems = useMemo(() => diaryGroups.flatMap((g) => g.items), [diaryGroups]);

  const dynamicCounts = useMemo<Partial<Record<DiaryActivityType, number>>>(() => {
    return {
      all: allDiaryItems.length,
      water: allDiaryItems.filter((i) => i.type === 'water').length,
      fertilizer: allDiaryItems.filter((i) => i.type === 'fertilizer').length,
      prune: allDiaryItems.filter((i) => i.type === 'prune').length,
      fungus: allDiaryItems.filter((i) => i.type === 'fungus').length,
      'health-check': allDiaryItems.filter((i) => i.type === 'health-check').length,
      repot: allDiaryItems.filter((i) => i.type === 'repot').length,
    };
  }, [allDiaryItems]);

  const calculated30DaysStats: Diary30DaysStats = {
    waterCount: allDiaryItems.filter((i) => i.type === 'water').length,
    fertilizerCount: allDiaryItems.filter((i) => i.type === 'fertilizer').length,
    pruneCount: allDiaryItems.filter((i) => i.type === 'prune').length,
    aiCheckCount: allDiaryItems.filter((i) => i.type === 'health-check').length,
  };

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
