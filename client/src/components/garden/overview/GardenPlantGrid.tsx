import React, { useState, useMemo } from 'react';
import { Search, ArrowRight, Sprout, X } from 'lucide-react';
import type { GardenPlantItem } from '../../../types/garden';
import GardenPlantCard from './GardenPlantCard';

interface GardenPlantGridProps {
  plants: GardenPlantItem[];
  onSelectPlant?: (plant: GardenPlantItem) => void;
  onOpenTreatment?: (plant: GardenPlantItem) => void;
  onViewAll?: () => void;
}

type CategoryFilter = 'all' | 'indoor' | 'succulent' | 'aquatic' | 'balcony';

export const GardenPlantGrid: React.FC<GardenPlantGridProps> = ({
  plants,
  onSelectPlant,
  onOpenTreatment,
  onViewAll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');

  const categories = useMemo(() => {
    return [
      { key: 'all' as const, label: 'Tất cả', count: plants.length },
      { key: 'indoor' as const, label: 'Trong nhà', count: plants.filter((p) => p.category === 'indoor').length },
      { key: 'succulent' as const, label: 'Sen đá & Mọng nước', count: plants.filter((p) => p.category === 'succulent').length },
      { key: 'aquatic' as const, label: 'Cây thủy sinh', count: plants.filter((p) => p.category === 'aquatic').length },
      { key: 'balcony' as const, label: 'Cây ban công', count: plants.filter((p) => p.category === 'balcony').length },
    ];
  }, [plants]);

  const filteredPlants = useMemo(() => {
    return plants.filter((plant) => {
      // Category match
      if (selectedCategory !== 'all' && plant.category !== selectedCategory) {
        return false;
      }
      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          plant.name.toLowerCase().includes(q) ||
          plant.scientificName.toLowerCase().includes(q) ||
          plant.location.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [plants, selectedCategory, searchQuery]);

  return (
    <div className="rounded-xl bg-surface p-5 shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-surface-muted pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
              <Sprout size={16} />
            </span>
            <h2 className="text-base font-bold text-ink">Vườn cây của tôi</h2>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Danh sách theo dõi sức khỏe thực vật thời gian thực
          </p>
        </div>

        {plants.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              onViewAll?.();
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:text-primary-800 transition cursor-pointer"
          >
            <span>Xem tất cả ({plants.length})</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      {/* Search Input */}
      <div className="mt-4 relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint">
          <Search size={15} />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm kiếm cây trong vườn theo tên, giống, vị trí..."
          className="h-10 w-full rounded-lg bg-surface-muted/60 pl-9 pr-8 text-xs sm:text-sm text-ink placeholder:text-ink-faint focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary-200 transition"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-2.5 flex items-center text-ink-faint hover:text-ink"
            aria-label="Xóa tìm kiếm"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Category Chips */}
      <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setSelectedCategory(cat.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'bg-[#18392b] text-white shadow-xs'
                  : 'bg-surface-muted/60 text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`text-[11px] ${
                  isActive ? 'text-primary-200' : 'text-ink-faint'
                }`}
              >
                ({cat.count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Plant Grid (2 columns on sm/md/lg) */}
      <div className="mt-5">
        {filteredPlants.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-ink-muted">
            <Sprout size={32} className="text-ink-faint mb-2" />
            <p className="text-sm font-semibold text-ink">Không tìm thấy cây phù hợp</p>
            <p className="text-xs text-ink-faint mt-1">
              Thử tìm kiếm với tên hoặc bộ lọc khác.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredPlants.map((plant) => (
              <GardenPlantCard
                key={plant.id}
                plant={plant}
                onSelectPlant={onSelectPlant}
                onOpenTreatment={onOpenTreatment}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GardenPlantGrid;
