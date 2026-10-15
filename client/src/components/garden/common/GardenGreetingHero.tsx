import React from 'react';
import { Leaf, Plus, Camera, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GardenGreetingHeroProps {
  onAddPlant?: () => void;
}

export const GardenGreetingHero: React.FC<GardenGreetingHeroProps> = ({ onAddPlant }) => {
  const navigate = useNavigate();

  return (
    <div className="rounded-xl bg-surface p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Greeting info */}
        <div className="space-y-2">
          {/* Top date pill */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-ink-muted">
            <Calendar size={13} className="text-primary-600" />
            <span>Khu vườn số: Thứ Năm, 24 Tháng 10</span>
          </div>

          {/* Heading */}
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Chào buổi sáng, Minh Thư!
            </h1>
            <span className="flex size-7 items-center justify-center rounded-full bg-primary-100 text-primary-600">
              <Leaf size={16} />
            </span>
          </div>

          {/* Subtitle */}
          <p className="max-w-2xl text-xs sm:text-sm text-ink-muted leading-relaxed">
            Hãy cùng chăm sóc khu vườn của bạn hôm nay — Theo dõi chu kỳ sinh trưởng, độ ẩm đất và sức khỏe thực vật thông minh mỗi ngày.
          </p>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onAddPlant}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-primary-600 active:scale-98"
          >
            <Plus size={16} />
            <span>Thêm cây mới</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/diagnose')}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0e3a2f] px-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#134e3f] active:scale-98"
          >
            <Camera size={16} />
            <span>Chẩn đoán bệnh ngay</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default GardenGreetingHero;
