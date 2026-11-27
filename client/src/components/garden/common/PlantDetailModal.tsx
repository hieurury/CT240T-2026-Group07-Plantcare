import { useNavigate } from 'react-router-dom';
import { AlertCircle, Camera } from 'lucide-react';
import type { Plant } from '../../../services/myGraden';
import { normalizeImageUrl } from '../../../services/gardenService';
import { CalendarDays, CircleCheck, Droplet, MapPin, Sprout, X } from '../../ui/Icons';

export type PlantDetailModalPlant = Plant & {
  healthStatus?: 'HEALTHY' | 'MONITORING' | 'DISEASED' | null;
  wateringIntervalLabel?: string;
};

interface PlantDetailModalProps {
  plant: PlantDetailModalPlant | null;
  onClose: () => void;
  /** Bấm "Cập nhật nhật ký"; không truyền thì ẩn nút (tránh nút bấm không làm gì) */
  onUpdateDiary?: () => void;
}

const getStatusBadge = (status?: 'HEALTHY' | 'MONITORING' | 'DISEASED' | null) => {
  switch (status) {
    case 'DISEASED':
      return {
        label: 'Cần xử lý bệnh',
        className: 'bg-rose-100 text-rose-800',
        isAlert: true,
      };
    case 'MONITORING':
      return {
        label: 'Cần chú ý',
        className: 'bg-amber-100 text-amber-800',
        isAlert: true,
      };
    default:
      return {
        label: 'Khoẻ mạnh & Đang phát triển',
        className: 'bg-primary-100 text-primary-800',
        isAlert: false,
      };
  }
};

export default function PlantDetailModal({ plant, onClose, onUpdateDiary }: PlantDetailModalProps) {
  const navigate = useNavigate();

  if (!plant) return null;

  const statusBadge = getStatusBadge(plant.healthStatus);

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
              src={normalizeImageUrl(plant.imageUrl)}
              alt={plant.plantName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink-faint">
              <Sprout size={48} />
            </div>
          )}
          <span
            className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium shadow-sm ${statusBadge.className}`}
          >
            {statusBadge.isAlert ? <AlertCircle size={14} /> : <CircleCheck size={14} />}
            <span>{statusBadge.label}</span>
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

          <div className="grid grid-cols-2 gap-3 rounded bg-surface-muted p-3.5 text-xs">
            <div>
              <span className="text-ink-muted flex items-center gap-1">
                <CalendarDays size={13} className="text-primary-600" />
                <span>Ngày trồng:</span>
              </span>
              <p className="mt-1 font-semibold text-ink">
                {plant.plantingDate || 'Chưa cập nhật'}
              </p>
            </div>

            <div>
              <span className="text-ink-muted flex items-center gap-1">
                <Droplet size={13} className="text-primary-600" />
                <span>Tần suất tưới:</span>
              </span>
              <p className="mt-1 font-semibold text-ink">
                {plant.wateringIntervalLabel || 'Chưa thiết lập lịch'}
              </p>
            </div>
          </div>

          {plant.notes && (
            <div className="mt-4 rounded bg-surface-muted p-3 text-xs">
              <span className="font-semibold text-ink block mb-1">Ghi chú chăm sóc:</span>
              <p className="text-ink-muted leading-relaxed">{plant.notes}</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-surface-muted pt-4">
            <button
              type="button"
              onClick={() => {
                navigate(`/my-garden?tab=ai-diagnosis&plantId=${plant.id}&quick=true`);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 hover:border-emerald-300 active:scale-98 cursor-pointer"
            >
              <Camera size={14} className="text-emerald-600" />
              <span>Chẩn đoán nhanh AI</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-surface-muted px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-surface-sunken cursor-pointer"
              >
                Đóng
              </button>
              {onUpdateDiary && (
                <button
                  type="button"
                  onClick={onUpdateDiary}
                  className="rounded-lg bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-700 cursor-pointer"
                >
                  Cập nhật nhật ký
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
