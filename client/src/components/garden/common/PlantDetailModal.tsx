import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Camera, Loader2, Pencil, Trash2 } from 'lucide-react';
import type { Plant } from '../../../services/myGraden';
import { normalizeImageUrl } from '../../../services/gardenService';
import { getErrorMessage } from '../../../services/apiClient';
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
  /** Bấm "Sửa"; không truyền thì ẩn nút */
  onEdit?: () => void;
  /** Bấm "Xóa" -> xác nhận; không truyền thì ẩn nút */
  onDelete?: () => Promise<void> | void;
}

const getStatusBadge = (status?: 'HEALTHY' | 'MONITORING' | 'DISEASED' | null) => {
  switch (status) {
    case 'DISEASED':
      return {
        label: 'Cần xử lý bệnh',
        className: 'bg-danger-bg text-danger',
        isAlert: true,
      };
    case 'MONITORING':
      return {
        label: 'Cần chú ý',
        className: 'bg-warning-bg text-warning',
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

interface PlantDetailDialogProps extends Omit<PlantDetailModalProps, 'plant'> {
  plant: PlantDetailModalPlant;
}

function PlantDetailDialog({
  plant,
  onClose,
  onUpdateDiary,
  onEdit,
  onDelete,
}: PlantDetailDialogProps) {
  const navigate = useNavigate();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || isDeleting) return;
      if (isConfirmingDelete) {
        setIsConfirmingDelete(false);
        setDeleteError(null);
        return;
      }
      onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConfirmingDelete, isDeleting, onClose]);

  const handleConfirmDelete = async () => {
    if (!onDelete || isDeleting) return;
    try {
      setIsDeleting(true);
      setDeleteError(null);
      await onDelete();
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  const statusBadge = getStatusBadge(plant.healthStatus);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs transition-opacity"
      onClick={() => {
        if (!isDeleting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plant-detail-title"
        className="relative w-full max-w-lg overflow-hidden rounded-lg bg-surface shadow-lg transition-transform"
        onClick={(e) => e.stopPropagation()}
      >
        {/* NÚT ĐÓNG */}
        <button
          type="button"
          disabled={isDeleting}
          onClick={() => {
            if (!isDeleting) onClose();
          }}
          className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded bg-surface/80 text-ink shadow-sm backdrop-blur-xs transition hover:bg-surface focus-visible:shadow-focus outline-none cursor-pointer disabled:opacity-50"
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
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 id="plant-detail-title" className="text-xl font-semibold text-ink">
                {plant.plantName}
              </h2>
              {plant.location && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                  <MapPin size={14} className="text-primary-600 shrink-0" />
                  <span>{plant.location}</span>
                </p>
              )}
            </div>

            {(onEdit || onDelete) && (
              <div className="flex items-center gap-1.5 shrink-0">
                {onEdit && (
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={onEdit}
                    className="inline-flex items-center gap-1.5 rounded-md bg-surface-muted px-2.5 py-1.5 text-xs font-medium text-ink shadow-xs transition hover:bg-primary-50 hover:text-primary-700 focus-visible:shadow-focus outline-none cursor-pointer disabled:opacity-50"
                  >
                    <Pencil size={13} />
                    <span>Sửa</span>
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => {
                      setIsConfirmingDelete(true);
                      setDeleteError(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-danger-bg px-2.5 py-1.5 text-xs font-medium text-danger transition hover:bg-danger/15 focus-visible:shadow-focus outline-none cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                    <span>Xóa</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {isConfirmingDelete && onDelete && (
            <div
              role="alertdialog"
              aria-labelledby="delete-plant-confirm-text"
              className="mb-4 rounded-md bg-danger-bg p-3.5 shadow-xs space-y-2.5"
            >
              <div className="flex items-start gap-2 text-xs text-ink">
                <AlertCircle size={15} className="text-danger shrink-0 mt-0.5" />
                <p id="delete-plant-confirm-text" className="leading-relaxed">
                  Xóa <span className="font-semibold">&ldquo;{plant.plantName}&rdquo;</span> khỏi vườn? Các lịch chăm sóc của cây này cũng sẽ được ẩn khỏi vườn.
                </p>
              </div>

              {deleteError && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {deleteError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => {
                    setIsConfirmingDelete(false);
                    setDeleteError(null);
                  }}
                  className="rounded-md bg-surface px-3 py-1.5 text-xs font-medium text-ink shadow-xs transition hover:bg-surface-muted focus-visible:shadow-focus outline-none cursor-pointer disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="inline-flex items-center gap-1.5 rounded-md bg-danger px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:opacity-90 focus-visible:shadow-focus outline-none cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Đang xóa...</span>
                    </>
                  ) : (
                    <span>Xác nhận xóa</span>
                  )}
                </button>
              </div>
            </div>
          )}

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

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => {
                navigate(`/my-garden?tab=ai-diagnosis&plantId=${plant.id}&quick=true`);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary-50 px-3.5 py-2 text-xs font-semibold text-primary-700 shadow-xs transition hover:bg-primary-100 focus-visible:shadow-focus outline-none cursor-pointer disabled:opacity-50"
            >
              <Camera size={14} className="text-primary-600" />
              <span>Chẩn đoán nhanh AI</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  if (!isDeleting) onClose();
                }}
                className="rounded-md bg-surface-muted px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-surface-sunken focus-visible:shadow-focus outline-none cursor-pointer disabled:opacity-50"
              >
                Đóng
              </button>
              {onUpdateDiary && (
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={onUpdateDiary}
                  className="rounded-md bg-primary-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-600 focus-visible:shadow-focus outline-none cursor-pointer disabled:opacity-50"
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

export default function PlantDetailModal({
  plant,
  onClose,
  onUpdateDiary,
  onEdit,
  onDelete,
}: PlantDetailModalProps) {
  if (!plant) return null;

  return (
    <PlantDetailDialog
      key={plant.id}
      plant={plant}
      onClose={onClose}
      onUpdateDiary={onUpdateDiary}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}
