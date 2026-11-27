import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sprout,
  X,
  Upload,
  Calendar,
  MapPin,
  HeartPulse,
  FileText,
  Loader2,
  Check,
  ImageIcon,
  Sparkles,
} from 'lucide-react';
import {
  gardenApiService,
  type PlantTypeDTO,
  type PlantDTO,
} from '../../../services/gardenService';
import { toLocalDateString } from '../schedule/scheduleDateUtils';

interface AddPlantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlantAdded: (newPlant: PlantDTO) => void;
}

const QUICK_LOCATIONS = [
  'Phòng khách',
  'Ban công',
  'Bàn làm việc',
  'Phòng ngủ',
  'Sân vườn',
  'Cửa sổ',
];

export const AddPlantModal: React.FC<AddPlantModalProps> = ({
  isOpen,
  onClose,
  onPlantAdded,
}) => {
  const [plantName, setPlantName] = useState('');
  const [plantTypeId, setPlantTypeId] = useState<number | undefined>(undefined);
  const [location, setLocation] = useState('');
  const [plantingDate, setPlantingDate] = useState(() => toLocalDateString());
  const [healthStatus, setHealthStatus] = useState<
    'HEALTHY' | 'MONITORING' | 'DISEASED'
  >('HEALTHY');
  const [notes, setNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [plantTypes, setPlantTypes] = useState<PlantTypeDTO[]>([]);
  const [isLoadingTypes, setIsLoadingTypes] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = useCallback(() => {
    setPlantName('');
    setPlantTypeId(undefined);
    setLocation('');
    setPlantingDate(toLocalDateString());
    setHealthStatus('HEALTHY');
    setNotes('');
    setSelectedFile(null);
    setPreviewUrl((prev) => {
      if (prev && prev.startsWith('blob:')) {
        URL.revokeObjectURL(prev);
      }
      return null;
    });
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  // Tải danh mục loại cây khi mở modal; làm mới form khi đóng modal
  useEffect(() => {
    if (!isOpen) {
      resetForm();
      return;
    }

    let isMounted = true;
    setIsLoadingTypes(true);
    gardenApiService
      .getPlantTypes()
      .then((types) => {
        if (isMounted) setPlantTypes(types);
      })
      .catch((err) => {
        console.warn('Không thể tải danh mục loại cây:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingTypes(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, resetForm]);

  // Clean up object URL khi unmount hoặc chọn ảnh mới
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Dung lượng ảnh không được vượt quá 10MB');
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plantName.trim()) {
      setErrorMessage('Vui lòng nhập tên cây trồng');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const createdPlant = await gardenApiService.createPlant({
        plantName: plantName.trim(),
        location: location.trim() || undefined,
        plantingDate: plantingDate || undefined,
        notes: notes.trim() || undefined,
        plantTypeId: plantTypeId,
        healthStatus: healthStatus,
        image: selectedFile,
      });

      onPlantAdded(createdPlant);
      onClose();
    } catch (err: unknown) {
      console.error('Lỗi khi tạo cây mới:', err);
      const apiErr = err as { response?: { data?: { message?: string } } };
      setErrorMessage(
        apiErr.response?.data?.message ||
          'Không thể thêm cây vào vườn. Vui lòng kiểm tra lại thông tin và kết nối mạng.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedTypeObj = plantTypes.find((t) => t.id === plantTypeId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl max-h-[92vh] flex flex-col bg-surface rounded-2xl shadow-xl overflow-hidden border border-surface-muted transition-all my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-muted bg-surface/80 backdrop-blur-xs sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700 shadow-xs">
              <Sprout size={18} />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-ink">
                Thêm cây mới vào vườn
              </h3>
              <p className="text-xs text-ink-muted">
                Tạo hồ sơ cây trồng để quản lý và theo dõi chu kỳ chăm sóc
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-ink-faint hover:text-ink rounded-lg hover:bg-surface-muted transition cursor-pointer"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 flex-1">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {errorMessage}
            </div>
          )}

          {/* 1. Tên cây trồng (Bắt buộc) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink flex items-center gap-1.5">
              <span>Tên cây trồng</span>
              <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={plantName}
              onChange={(e) => setPlantName(e.target.value)}
              placeholder="Ví dụ: Trầu Bà Thanh Xuân, Cây Kim Tiền, Cây Bàng Sing..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted text-ink placeholder:text-ink-faint text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
            />
          </div>

          {/* 2. Loại cây trồng & Gợi ý */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-ink">Phân loại cây</label>
              {isLoadingTypes && (
                <span className="text-[11px] text-ink-muted flex items-center gap-1">
                  <Loader2 size={12} className="animate-spin text-primary-600" />
                  Đang tải danh mục...
                </span>
              )}
            </div>
            <select
              value={plantTypeId ?? ''}
              onChange={(e) =>
                setPlantTypeId(e.target.value ? Number(e.target.value) : undefined)
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
            >
              <option value="">Chọn loại cây phù hợp (Tùy chọn)</option>
              {plantTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.commonName} {type.scienificName ? `(${type.scienificName})` : ''}
                </option>
              ))}
            </select>

            {selectedTypeObj && (
              <div className="mt-2 p-3 rounded-xl bg-primary-50/70 text-xs text-primary-900 space-y-1">
                <div className="flex items-center gap-1.5 font-medium text-primary-800">
                  <Sparkles size={14} className="text-primary-600" />
                  <span>Đặc tính tham khảo của {selectedTypeObj.commonName}:</span>
                </div>
                {selectedTypeObj.wateringIntervalDay && (
                  <p className="text-[11px] text-primary-700">
                    • Chu kỳ tưới tiêu chuẩn: khoảng {selectedTypeObj.wateringIntervalDay} ngày/lần
                  </p>
                )}
                {selectedTypeObj.lightRequirement && (
                  <p className="text-[11px] text-primary-700">
                    • Yêu cầu ánh sáng: {selectedTypeObj.lightRequirement}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 3. Vị trí đặt cây & Gợi ý nhanh */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink flex items-center gap-1">
              <MapPin size={13} className="text-primary-600" />
              <span>Vị trí đặt chậu</span>
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ví dụ: Ban công hướng Nam, Kệ sách phòng khách..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted text-ink placeholder:text-ink-faint text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_LOCATIONS.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocation(loc)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] transition cursor-pointer ${
                    location === loc
                      ? 'bg-primary-600 text-white font-medium'
                      : 'bg-surface-muted text-ink-muted hover:bg-primary-50 hover:text-primary-700'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Ngày trồng & Trạng thái ban đầu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink flex items-center gap-1">
                <Calendar size={13} className="text-primary-600" />
                <span>Ngày bắt đầu chăm</span>
              </label>
              <input
                type="date"
                value={plantingDate}
                onChange={(e) => setPlantingDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink flex items-center gap-1">
                <HeartPulse size={13} className="text-primary-600" />
                <span>Tình trạng sức khỏe</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setHealthStatus('HEALTHY')}
                  className={`px-2 py-2.5 rounded-xl text-xs font-medium text-center transition cursor-pointer ${
                    healthStatus === 'HEALTHY'
                      ? 'bg-emerald-100 text-emerald-800 ring-2 ring-emerald-500'
                      : 'bg-surface-muted text-ink-muted hover:bg-emerald-50'
                  }`}
                >
                  Khoẻ mạnh
                </button>

                <button
                  type="button"
                  onClick={() => setHealthStatus('MONITORING')}
                  className={`px-2 py-2.5 rounded-xl text-xs font-medium text-center transition cursor-pointer ${
                    healthStatus === 'MONITORING'
                      ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-500'
                      : 'bg-surface-muted text-ink-muted hover:bg-amber-50'
                  }`}
                >
                  Cần chú ý
                </button>

                <button
                  type="button"
                  onClick={() => setHealthStatus('DISEASED')}
                  className={`px-2 py-2.5 rounded-xl text-xs font-medium text-center transition cursor-pointer ${
                    healthStatus === 'DISEASED'
                      ? 'bg-rose-100 text-rose-800 ring-2 ring-rose-500'
                      : 'bg-surface-muted text-ink-muted hover:bg-rose-50'
                  }`}
                >
                  Bệnh lá
                </button>
              </div>
            </div>
          </div>

          {/* 5. Tải ảnh thực tế của cây */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink flex items-center gap-1">
              <ImageIcon size={13} className="text-primary-600" />
              <span>Ảnh thực tế cây trồng</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            {previewUrl ? (
              <div className="relative rounded-xl overflow-hidden bg-surface-muted max-h-48 border border-surface-muted group">
                <img
                  src={previewUrl}
                  alt="Ảnh cây xem trước"
                  className="w-full h-44 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-surface text-ink text-xs font-medium shadow-sm hover:bg-surface-muted transition cursor-pointer"
                  >
                    Đổi ảnh
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-medium shadow-sm hover:bg-rose-700 transition cursor-pointer"
                  >
                    Xóa ảnh
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed border-surface-muted hover:border-primary-400 bg-surface-muted/50 hover:bg-primary-50/30 transition cursor-pointer"
              >
                <div className="size-10 rounded-full bg-surface shadow-xs flex items-center justify-center text-primary-600 mb-2">
                  <Upload size={18} />
                </div>
                <p className="text-xs font-medium text-ink">
                  Bấm để tải ảnh cây từ thiết bị
                </p>
                <p className="text-[11px] text-ink-faint mt-0.5">
                  Hỗ trợ định dạng JPG, PNG, WEBP (Tối đa 10MB)
                </p>
              </div>
            )}
          </div>

          {/* 6. Ghi chú cá nhân */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink flex items-center gap-1">
              <FileText size={13} className="text-primary-600" />
              <span>Ghi chú riêng</span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Kích thước chậu, loại đất trồng, lịch sử mua hoặc các lưu ý đặc biệt..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted text-ink placeholder:text-ink-faint text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-surface-muted flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-muted hover:text-ink hover:bg-surface-muted transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 active:scale-98 text-white text-xs font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Đang thêm cây...</span>
                </>
              ) : (
                <>
                  <Check size={15} />
                  <span>Thêm vào vườn</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPlantModal;
