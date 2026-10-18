import React from 'react';
import { Sprout, BookOpen, CalendarDays, Sparkles, Activity } from 'lucide-react';

export type GardenTabType = 'my-garden' | 'diary' | 'schedule' | 'ai-diagnosis' | 'health-assessment';

interface GardenTabsBarProps {
  activeTab: GardenTabType;
  onTabChange: (tab: GardenTabType) => void;
}

export const GardenTabsBar: React.FC<GardenTabsBarProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs sm:text-sm scrollbar-none">
      {/* Tab 1: Vườn cây của tôi */}
      <button
        type="button"
        onClick={() => onTabChange('my-garden')}
        className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 font-medium transition ${
          activeTab === 'my-garden'
            ? 'bg-primary-500 text-white shadow-sm'
            : 'bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink'
        }`}
      >
        <Sprout size={16} />
        <span>Vườn cây của tôi</span>
      </button>

      {/* Tab 2: Nhật ký chăm sóc */}
      <button
        type="button"
        onClick={() => onTabChange('diary')}
        className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 font-medium transition ${
          activeTab === 'diary'
            ? 'bg-primary-500 text-white shadow-sm'
            : 'bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink'
        }`}
      >
        <BookOpen size={16} />
        <span>Nhật ký chăm sóc</span>
      </button>

      {/* Tab 3: Lịch chăm sóc */}
      <button
        type="button"
        onClick={() => onTabChange('schedule')}
        className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 font-medium transition ${
          activeTab === 'schedule'
            ? 'bg-primary-500 text-white shadow-sm'
            : 'bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink'
        }`}
      >
        <CalendarDays size={16} />
        <span>Lịch chăm sóc</span>
      </button>

      {/* Tab 4: Chẩn đoán AI */}
      <button
        type="button"
        onClick={() => onTabChange('ai-diagnosis')}
        className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 font-medium transition ${
          activeTab === 'ai-diagnosis'
            ? 'bg-primary-500 text-white shadow-sm'
            : 'bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink'
        }`}
      >
        <Sparkles size={16} />
        <span>Chẩn đoán AI</span>
      </button>

      {/* Tab 5: Đánh giá sức khỏe cây trồng */}
      <button
        type="button"
        onClick={() => onTabChange('health-assessment')}
        className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 font-medium transition ${
          activeTab === 'health-assessment'
            ? 'bg-primary-500 text-white shadow-sm'
            : 'bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink'
        }`}
      >
        <Activity size={16} />
        <span>Đánh giá sức khỏe cây trồng</span>
      </button>
    </div>
  );
};

export default GardenTabsBar;
