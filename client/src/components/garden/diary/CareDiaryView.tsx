import React, { useState, useMemo } from 'react';
import DiaryFilterBar from './DiaryFilterBar';
import DiaryTimelineFeed from './DiaryTimelineFeed';
import Diary30DaysStatsWidget from './Diary30DaysStatsWidget';
import type { DiaryActivityType, DiaryDateGroup, DiaryItem } from '../../../types/garden';
import { mockDiaryDateGroups, mockDiary30DaysStats } from '../../../data/mockGardenData';

interface CareDiaryViewProps {
  onViewItemDetail?: (item: DiaryItem) => void;
}

export const CareDiaryView: React.FC<CareDiaryViewProps> = ({ onViewItemDetail }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<DiaryActivityType>('all');

  // Filter diary groups and items based on search and selected activity type
  const filteredGroups = useMemo<DiaryDateGroup[]>(() => {
    return mockDiaryDateGroups
      .map((group) => {
        const matchingItems = group.items.filter((item) => {
          // Category filter
          if (selectedType !== 'all' && item.type !== selectedType) {
            return false;
          }
          // Search query filter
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
  }, [searchQuery, selectedType]);

  return (
    <div className="space-y-6">
      {/* 1. Filter Bar with Search and Activity Chips */}
      <DiaryFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
      />

      {/* 2. Timeline Feed */}
      {filteredGroups.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-surface py-16 px-4 text-center shadow-sm">
          <p className="text-base font-bold text-ink">Không có nhật ký nào phù hợp</p>
          <p className="mt-1 text-xs text-ink-muted">
            Vui lòng thử tìm kiếm với từ khóa hoặc bộ lọc phân loại khác.
          </p>
        </div>
      ) : (
        <DiaryTimelineFeed
          groups={filteredGroups}
          onViewItemDetail={onViewItemDetail}
        />
      )}

      {/* 3. 30-Day Activity Summary Widget */}
      <Diary30DaysStatsWidget stats={mockDiary30DaysStats} />
    </div>
  );
};

export default CareDiaryView;
