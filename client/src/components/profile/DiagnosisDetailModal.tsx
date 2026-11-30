import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Calendar, AlertTriangle, ShieldCheck, Activity, Sprout, Check, RefreshCw, FileDown } from 'lucide-react';
import { normalizeImageUrl, type PlantDTO } from '../../services/gardenService';
import {
  buildSingleDiagnosisTextReport,
  buildSingleDiagnosisReportFilename,
} from '../../utils/diagnosisExport';
import { saveBlob } from '../../utils/download';

export interface DiagnosisItem {
  id: number;
  plantId?: number;
  plantName: string;
  scientificName: string;
  image: string;
  date: string;
  issue: string;
  confidence: number | null;
  createdAt?: string;
  status?: string;
  symptoms: string;
  treatment: string;
}

interface DiagnosisDetailModalProps {
  item: DiagnosisItem | null;
  plants?: PlantDTO[];
  onClose: () => void;
  onLinkPlant?: (historyId: number, plantId: number) => Promise<void>;
}

export const DiagnosisDetailModal: React.FC<DiagnosisDetailModalProps> = ({
  item,
  plants = [],
  onClose,
  onLinkPlant,
}) => {
  const navigate = useNavigate();
  const [linkingPlant, setLinkingPlant] = useState(false);
  const [selectedPlantToLink, setSelectedPlantToLink] = useState<number | ''>('');
  const [linkSuccess, setLinkSuccess] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!item) return null;

  const handleExportSingleReport = () => {
    try {
      const textContent = buildSingleDiagnosisTextReport(item);
      const filename = buildSingleDiagnosisReportFilename(item);
      const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
      saveBlob(blob, filename);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2500);
    } catch (err) {
      console.warn('Lỗi khi xuất phiếu chẩn đoán:', err);
    }
  };

  const handleConfirmLink = async () => {
    if (!selectedPlantToLink || !onLinkPlant) return;
    try {
      setLinkingPlant(true);
      await onLinkPlant(item.id, Number(selectedPlantToLink));
      setLinkSuccess(true);
      setTimeout(() => setLinkSuccess(false), 3000);
    } catch (err) {
      console.warn('Lỗi khi gắn cây vào ca chẩn đoán:', err);
    } finally {
      setLinkingPlant(false);
    }
  };

  const isUnlinked =
    !item.plantId ||
    item.plantName === 'Chưa gắn với cây' ||
    item.plantName === 'Chẩn đoán tự do';
  const linkedPlant = !isUnlinked
    ? plants.find((plant) => Number(plant.id) === Number(item.plantId))
    : undefined;
  const diagnosisImage = normalizeImageUrl(item.image);
  const displayImage = normalizeImageUrl(linkedPlant?.imageUrl) || diagnosisImage;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-emerald-100/90 overflow-hidden flex flex-col h-[82vh] max-h-[660px] min-h-[480px] font-sans antialiased animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-emerald-100 text-[#064e3b] flex items-center justify-center shrink-0 shadow-2xs">
              <Activity className="size-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#064e3b]">Chi tiết kết quả chẩn đoán AI</h3>
              <p className="text-xs text-slate-500 mt-0.5">Mã ca bệnh: #{item.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="size-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-4.5 text-sm flex-1">
          {/* Main Card with Image and Plant info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-[#edfbf1] border border-emerald-100/90 shadow-2xs">
            <img
              key={`${item.id}-${displayImage}`}
              src={displayImage || undefined}
              alt={item.plantName}
              className="size-20 rounded-xl object-cover border border-emerald-200/80 shadow-xs shrink-0"
              onError={(e) => {
                const image = e.currentTarget;
                if (image.dataset.fallback === 'placeholder') return;
                if (diagnosisImage && displayImage !== diagnosisImage && !image.dataset.fallback) {
                  image.dataset.fallback = 'diagnosis';
                  image.src = diagnosisImage;
                } else {
                  image.dataset.fallback = 'placeholder';
                  image.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3Crect width="80" height="80" fill="%23f1f5f9"/%3E%3Ctext x="40" y="45" text-anchor="middle" font-size="24" fill="%2394a3b8"%3E?%3C/text%3E%3C/svg%3E';
                }
              }}
            />
            <div className="flex-1 min-w-0 w-full">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-[#064e3b] text-base sm:text-lg truncate">
                    {item.plantName}
                  </h4>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                    isUnlinked
                      ? 'bg-slate-50 text-slate-600 border-slate-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      isUnlinked ? 'bg-slate-400' : 'bg-emerald-500'
                    }`}
                  />
                  <span>{isUnlinked ? 'Chẩn đoán tự do' : 'Cây trong vườn'}</span>
                </span>
              </div>

              {item.scientificName && (
                <p className="text-xs italic text-slate-500 mt-0.5">{item.scientificName}</p>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-slate-400" />
                  {item.date}
                </span>
                <span className="font-semibold text-emerald-800 bg-emerald-100/70 px-2.5 py-0.5 rounded-md">
                  Độ tin cậy: {item.confidence == null ? '—' : `${item.confidence}%`}
                </span>
              </div>

              {/* Link to garden plant selector if currently unlinked */}
              {isUnlinked && plants && plants.length > 0 && onLinkPlant && (
                <div className="mt-3 pt-2.5 border-t border-emerald-200/60 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-700 font-semibold flex items-center gap-1">
                    <Sprout size={13} className="text-[#00b074]" />
                    <span>Lưu vào cây trong vườn:</span>
                  </span>
                  <select
                    value={selectedPlantToLink}
                    onChange={(e) => setSelectedPlantToLink(Number(e.target.value))}
                    className="h-8 rounded-lg border border-emerald-300 bg-white px-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/30 cursor-pointer"
                  >
                    <option value="" disabled>-- Chọn cây trong vườn --</option>
                    {plants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.plantName} {p.location ? `(${p.location})` : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedPlantToLink || linkingPlant}
                    onClick={handleConfirmLink}
                    className="h-8 px-3 rounded-lg bg-[#00b074] hover:bg-[#009b66] text-white text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
                  >
                    {linkingPlant ? (
                      <RefreshCw size={12} className="animate-spin" />
                    ) : (
                      <Check size={13} />
                    )}
                    <span>{linkSuccess ? 'Đã lưu!' : 'Lưu liên kết'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Disease issue */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-rose-600 font-semibold text-xs uppercase tracking-wide">
              <AlertTriangle className="size-4" />
              <span>Vấn đề nhận diện</span>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-100 text-slate-800 font-semibold text-sm">
              {item.issue}
            </div>
          </div>

          {/* Symptoms */}
          <div className="space-y-1.5">
            <h5 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Triệu chứng ghi nhận
            </h5>
            <p className="text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed text-xs sm:text-sm">
              {item.symptoms}
            </p>
          </div>

          {/* Treatment protocol */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-800 font-semibold text-xs uppercase tracking-wide">
              <ShieldCheck className="size-4" />
              <span>Khuyến nghị xử lý &amp; phác đồ điều trị</span>
            </div>
            <p className="text-slate-700 bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-100/80 leading-relaxed text-xs sm:text-sm whitespace-pre-line">
              {item.treatment}
            </p>
          </div>
        </div>

        {/* Modal Footer with Direct Re-Evaluation Navigation */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-200 bg-slate-50/70 gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              Đóng
            </button>

            <button
              type="button"
              onClick={handleExportSingleReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
              title="Tải phiếu kết quả và phác đồ điều trị (.txt)"
            >
              {downloadSuccess ? (
                <Check className="size-3.5 text-emerald-600" />
              ) : (
                <FileDown className="size-3.5 text-emerald-600" />
              )}
              <span>{downloadSuccess ? 'Đã tải phiếu!' : 'Xuất phiếu kết quả'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              const plantParam = item.plantId ? `&plantId=${item.plantId}` : '';
              navigate(`/my-garden?tab=ai-diagnosis&view=re-evaluation&historyId=${item.id}${plantParam}`);
            }}
            className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl bg-[#064e3b] hover:bg-[#08634b] active:scale-98 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Activity className="size-4 text-emerald-400" />
            <span>Thẩm định lại sau điều trị &rarr;</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisDetailModal;
