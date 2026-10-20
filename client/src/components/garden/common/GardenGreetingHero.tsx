import React, { useMemo } from 'react';
import { Leaf, Plus, Camera, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../store';

interface GardenGreetingHeroProps {
  onAddPlant?: () => void;
  onDiagnoseClick?: () => void;
}

export const GardenGreetingHero: React.FC<GardenGreetingHeroProps> = ({
  onAddPlant,
  onDiagnoseClick,
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Lời chào tương ứng theo thời gian thực trong ngày
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Chào buổi sáng';
    if (hour < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }, []);

  // Định dạng ngày thực tế theo lịch Việt Nam
  const formattedDate = useMemo(() => {
    const now = new Date();
    const dayNames = [
      'Chủ Nhật',
      'Thứ Hai',
      'Thứ Ba',
      'Thứ Tư',
      'Thứ Năm',
      'Thứ Sáu',
      'Thứ Bảy',
    ];
    const dayName = dayNames[now.getDay()];
    const date = now.getDate();
    const month = now.getMonth() + 1;
    return `Khu vườn số: ${dayName}, ${date} Tháng ${month}`;
  }, []);

  // Tên người dùng thực tế đang đăng nhập (hoặc fallback thân thiện)
  const displayName = useMemo(() => {
    if (user?.fullName && user.fullName.trim()) {
      return user.fullName.trim();
    }
    if (user?.email) {
      return user.email.split('@')[0];
    }
    return 'bạn';
  }, [user]);

  const handleAddPlantClick = () => {
    if (onAddPlant) {
      onAddPlant();
    } else {
      // Bắn event để mở modal thêm cây ở trang Overview nếu component con đang lắng nghe
      window.dispatchEvent(new CustomEvent('garden:open-add-plant'));
    }
  };

  return (
    <div className="rounded-xl bg-surface p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Greeting info */}
        <div className="space-y-2">
          {/* Top date pill với ngày thực tế */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-ink-muted">
            <Calendar size={13} className="text-primary-600" />
            <span>{formattedDate}</span>
          </div>

          {/* Heading với tên người dùng thực tế */}
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              {greeting}, {displayName}!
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
            onClick={handleAddPlantClick}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-500 hover:bg-primary-600 active:scale-98 px-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition cursor-pointer"
          >
            <Plus size={16} />
            <span>Thêm cây mới</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onDiagnoseClick) {
                onDiagnoseClick();
              } else {
                navigate('/my-garden?tab=ai-diagnosis');
              }
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0e3a2f] hover:bg-[#134e3f] active:scale-98 px-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition cursor-pointer"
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
