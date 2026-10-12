import type { Plant } from '../../services/myGraden';
import { CalendarDays, CircleCheck, Droplet, MapPin, Sprout, X } from '../ui/Icons';

interface PlantDetailModalProps {
  plant: Plant | null;
  onClose: () => void;
}

export default function PlantDetailModal({ plant, onClose }: PlantDetailModalProps) {
  if (!plant) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs transition-opacity"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-lg bg-surface shadow-lg transition-transform"
        onClick={(e) => e.stopPropagation()}
      >
        {/* NÚT ĐÓNG */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded bg-surface/80 text-ink shadow-sm backdrop-blur-xs transition hover:bg-surface"
          aria-label="Đóng"
        >
          <X size={18} />
        </button>

        {/* ẢNH CÂY THẬT TỈ LỆ 16:9 HOẶC 4:3 */}
        <div className="relative aspect-video w-full bg-surface-muted overflow-hidden">
          {plant.imageUrl ? (
            <img
              src={plant.imageUrl}
              alt={plant.plantName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink-faint">
              <Sprout size={48} />
            </div>
          )}
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm bg-primary-100 px-2.5 py-1 text-xs font-medium text-primary-800 shadow-sm">
            <CircleCheck size={14} />
            <span>Khoẻ mạnh & Đang phát triển</span>
          </span>
        </div>

        {/* NỘI DUNG CHI TIẾT */}
        <div className="p-5 md:p-6">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-ink">{plant.plantName}</h2>
            {plant.location && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                <MapPin size={14} className="text-primary-600" />
                <span>{plant.location}</span>
              </p>
            )}
          </div>

          {/* CHỈ SỐ VÀ THÔNG SỐ */}
          <div className="mb-5 grid grid-cols-2 gap-3">
            <div className="rounded bg-surface-muted p-3">
              <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                <CalendarDays size={14} className="text-primary-600" />
                <span>Ngày bắt đầu trồng</span>
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {plant.plantingDate || 'Chưa cập nhật'}
              </p>
            </div>

            <div className="rounded bg-surface-muted p-3">
              <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                <Droplet size={14} className="text-primary-600" />
                <span>Chu kỳ chăm sóc</span>
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                Định kỳ theo lịch
              </p>
            </div>
          </div>

          {/* GHI CHÚ CHĂM SÓC */}
          {plant.notes && (
            <div className="mb-6 rounded bg-surface-muted p-3.5">
              <p className="text-xs font-medium text-ink-muted">Ghi chú & Hướng dẫn chăm sóc:</p>
              <p className="mt-1 text-xs leading-relaxed text-ink">{plant.notes}</p>
            </div>
          )}

          {/* NÚT THAO TÁC */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded px-4 text-xs font-medium text-ink-muted transition hover:bg-surface-muted hover:text-ink"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() => {
                alert(`Đã ghi nhận chăm sóc cho cây: ${plant.plantName}`);
                onClose();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded bg-primary-500 px-4 text-xs font-medium text-white shadow-sm transition hover:bg-primary-600 hover:shadow-md"
            >
              <Droplet size={14} />
              <span>Chăm sóc cây ngay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
