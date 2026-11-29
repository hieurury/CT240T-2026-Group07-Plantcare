import React, { useEffect, useState } from 'react';
import { HeartPulse, Plus, RefreshCw } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import PlantHealthPanel from '../../components/users/plant-health/PlantHealthPanel';
import { getErrorMessage } from '../../services/apiClient';
import { plantHealthService } from '../../services/plantHealthService';
import type { PlantApi } from '../../types/plantHealthApi';

type LoadState =
  | { phase: 'loading' }
  | { phase: 'error'; message: string }
  | { phase: 'ready'; plants: PlantApi[] };

// Tab "Đánh giá sức khỏe": chọn cây của người dùng rồi hiển thị PlantHealthPanel
// (có sẵn modal "Thêm ghi chú nhật ký" và "Cập nhật lịch chăm sóc mới" nối API thật).
export const HealthAssessmentPage: React.FC = () => {
  const [state, setState] = useState<LoadState>({ phase: 'loading' });
  const [searchParams, setSearchParams] = useSearchParams();
  // ?plantId=... (từ nút "Cập nhật nhật ký" ở modal chi tiết cây) chọn sẵn cây đó
  const [selectedPlantId, setSelectedPlantId] = useState<number | null>(() => {
    const fromQuery = Number(searchParams.get('plantId'));
    return Number.isInteger(fromQuery) && fromQuery > 0 ? fromQuery : null;
  });
  // ?action=add-note: tự mở form "Thêm ghi chú nhật ký" một lần khi vào tab
  const [autoOpenNote, setAutoOpenNote] = useState(() => searchParams.get('action') === 'add-note');

  // Bỏ ?action khỏi URL sau khi đã đọc để tải lại trang không mở lại form
  useEffect(() => {
    if (!searchParams.has('action')) return;
    const next = new URLSearchParams(searchParams);
    next.delete('action');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    plantHealthService
      .getMyPlants()
      .then((plants) => {
        if (cancelled) return;
        setState({ phase: 'ready', plants });
        setSelectedPlantId((current) =>
          current !== null && plants.some((p) => p.id === current)
            ? current
            : (plants[0]?.id ?? null),
        );
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ phase: 'error', message: getErrorMessage(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Thêm, sửa hoặc xóa cây ở bất kỳ tab nào thì tải lại danh sách cây
  useEffect(() => {
    const handlePlantChanged = () => setReloadKey((key) => key + 1);
    window.addEventListener('garden:plant-added', handlePlantChanged);
    window.addEventListener('garden:plant-updated', handlePlantChanged);
    return () => {
      window.removeEventListener('garden:plant-added', handlePlantChanged);
      window.removeEventListener('garden:plant-updated', handlePlantChanged);
    };
  }, []);

  if (state.phase === 'loading') {
    return (
      <div
        role="status"
        className="flex min-h-[350px] flex-col items-center justify-center space-y-3"
      >
        <RefreshCw className="size-7 animate-spin text-primary-600" />
        <p className="text-xs text-ink-muted">Đang tải danh sách cây của bạn...</p>
      </div>
    );
  }

  if (state.phase === 'error') {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-2xl border border-surface-muted bg-surface p-10 text-center"
      >
        <p className="text-sm font-semibold text-danger">{state.message}</p>
        <button
          type="button"
          onClick={() => {
            setState({ phase: 'loading' });
            setReloadKey((key) => key + 1);
          }}
          className="inline-flex h-9 items-center rounded-lg bg-primary-500 px-4 text-xs font-semibold text-white hover:bg-primary-600"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const { plants } = state;

  // Người dùng chưa có cây nào trong vườn
  if (plants.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-surface-muted bg-surface p-12 text-center shadow-xs">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-50 text-primary-600">
          <HeartPulse size={28} />
        </div>
        <h3 className="mt-4 text-base font-bold text-ink">Chưa có cây trồng nào trong vườn</h3>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-ink-muted">
          Thêm cây vào vườn để PlantCare theo dõi tình trạng sinh trưởng, lập lịch chăm sóc và đánh
          giá sức khỏe thực tế.
        </p>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('garden:open-add-plant'))}
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-primary-500 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-600"
        >
          <Plus size={15} />
          <span>Thêm cây mới ngay</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {plants.length > 1 && (
        <div className="flex items-center gap-2">
          <label htmlFor="health-plant-select" className="shrink-0 text-xs font-medium text-ink-muted">
            Chọn cây:
          </label>
          <select
            id="health-plant-select"
            value={selectedPlantId ?? ''}
            onChange={(event) => {
              // Đổi cây thì không tự mở form nữa (chỉ mở một lần theo yêu cầu từ modal chi tiết cây)
              setAutoOpenNote(false);
              setSelectedPlantId(Number(event.target.value));
            }}
            className="h-9 rounded-lg border border-surface-muted bg-surface px-3 text-xs font-semibold text-ink shadow-xs focus:outline-none focus:ring-2 focus:ring-primary-200"
          >
            {plants.map((plant) => (
              <option key={plant.id} value={plant.id}>
                {plant.plantName}
                {plant.location ? ` (${plant.location})` : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* key: đổi cây thì mount lại để state tải dữ liệu tự reset */}
      <PlantHealthPanel
        key={selectedPlantId ?? 'first'}
        plantId={selectedPlantId}
        autoOpenNote={autoOpenNote}
      />
    </div>
  );
};

export default HealthAssessmentPage;
