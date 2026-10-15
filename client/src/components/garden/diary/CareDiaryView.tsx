import React, { useState, useMemo, useEffect } from 'react';
import DiaryFilterBar from './DiaryFilterBar';
import DiaryTimelineFeed from './DiaryTimelineFeed';
import Diary30DaysStatsWidget from './Diary30DaysStatsWidget';
import type { DiaryActivityType, DiaryDateGroup, DiaryItem, Diary30DaysStats } from '../../../types/garden';
import { mockDiaryDateGroups, mockDiary30DaysStats } from '../../../data/mockGardenData';
import { apiClient } from '../../../services/apiClient';
import { Loader2 } from 'lucide-react';

interface CareLogResponse {
  id: number;
  performedAt: string;
  healthNote?: string;
  logImageUrl?: string;
  createdAt?: string;
}

interface CareDiaryViewProps {
  onViewItemDetail?: (item: DiaryItem) => void;
}

export const CareDiaryView: React.FC<CareDiaryViewProps> = ({ onViewItemDetail }) => {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<DiaryActivityType>('all');
  const [diaryGroups, setDiaryGroups] = useState<DiaryDateGroup[]>(mockDiaryDateGroups);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get<CareLogResponse[]>('/care-logs');
        if (Array.isArray(res.data) && res.data.length > 0) {
          // Nhóm các logs theo ngày
          const groupsMap = new Map<string, DiaryItem[]>();

          res.data.forEach((log) => {
            const date = log.performedAt || log.createdAt || '2026-10-15';
            const item: DiaryItem = {
              id: `log-${log.id}`,
              type: 'water',
              typeLabel: 'Tưới nước',
              time: '08:00',
              statusLabel: 'Đã hoàn thành',
              statusType: 'completed',
              plantName: 'Vườn cây',
              scientificName: 'Chăm sóc chu kỳ',
              description: log.healthNote || 'Đã hoàn thành chăm sóc cây',
              location: 'Khu vườn',
              thumbnailUrl:
                log.logImageUrl ||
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
              dateTitle: `Ngày ${dateKey}`,
              badgeLabel: `${items.length} hoạt động hoàn thành`,
              badgeType: 'default',
              items,
            })
          );

          setDiaryGroups(groups);
        }
      } catch (err) {
        console.warn('Dùng dữ liệu mẫu do chưa tải được nhật ký từ máy chủ:', err);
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

  const calculated30DaysStats: Diary30DaysStats = {
    waterCount: diaryGroups.reduce((acc, g) => acc + g.items.length, 0),
    fertilizerCount: mockDiary30DaysStats.fertilizerCount,
    pruneCount: mockDiary30DaysStats.pruneCount,
    aiCheckCount: mockDiary30DaysStats.aiCheckCount,
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <p className="text-xs text-ink-muted">Đang tải nhật ký chăm sóc từ máy chủ...</p>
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
