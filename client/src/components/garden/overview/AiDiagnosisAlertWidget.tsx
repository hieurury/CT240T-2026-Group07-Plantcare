import React from 'react';
import { AlertCircle, History, ShieldAlert, Sprout } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { AiDiagnosisAlert } from '../../../types/garden';
import { normalizeImageUrl } from '../../../services/gardenService';

interface AiDiagnosisAlertWidgetProps {
  alert: AiDiagnosisAlert;
}

export const AiDiagnosisAlertWidget: React.FC<AiDiagnosisAlertWidgetProps> = ({ alert }) => {
  const navigate = useNavigate();
  const imageSrc = normalizeImageUrl(alert.thumbnailUrl);

  return (
    <div className="rounded-xl bg-surface p-5 shadow-sm border border-danger/10">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-surface-muted pb-3.5">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-danger-bg text-danger">
            <ShieldAlert size={15} />
          </span>
          <h2 className="text-xs sm:text-sm font-bold text-danger">Cảnh báo AI mới nhất</h2>
        </div>
        <span className="text-[11px] text-ink-faint">{alert.timeAgo}</span>
      </div>

      {/* Plant summary card */}
      <div className="mt-3.5 flex items-center gap-3 rounded-lg bg-surface-muted/40 p-2.5">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={alert.plantName}
            className="size-12 rounded-lg object-cover shrink-0"
          />
        ) : (
          <span className="flex size-12 items-center justify-center rounded-lg bg-primary-50 text-primary-600 shrink-0">
            <Sprout size={20} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs sm:text-sm font-bold text-ink">{alert.plantName}</p>
          <p className="text-xs font-semibold text-danger flex items-center gap-1 mt-0.5">
            <AlertCircle size={12} />
            <span className="truncate">{alert.diseaseName}</span>
          </p>
        </div>
      </div>

      {/* AI Confidence Score Box */}
      <div className="mt-3 flex items-center justify-between rounded-lg bg-primary-50 px-3 py-2 text-xs">
        <span className="text-ink-muted text-[11px]">Độ tin cậy mô hình AI:</span>
        <span className="rounded bg-primary-100 px-2 py-0.5 font-bold text-primary-800 text-xs">
          {alert.confidenceScore}%
        </span>
      </div>

      {/* Diagnostic explanation */}
      <p className="mt-3 text-xs leading-relaxed text-ink-muted">
        {alert.description}
      </p>

      {/* CTA Button */}
      <button
        type="button"
        onClick={() =>
          navigate(
            alert.plantId
              ? `/my-garden?tab=health-assessment&plantId=${alert.plantId}`
              : '/plant-guide'
          )
        }
        className="mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-primary-500 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-600 active:scale-98 cursor-pointer"
      >
        <span>{alert.treatmentProtocolLabel}</span>
      </button>

      {/* History link */}
      <div className="mt-3 text-center">
        <button
          type="button"
          onClick={() =>
            navigate(
              alert.plantId
                ? `/my-garden?tab=ai-diagnosis&plantId=${alert.plantId}`
                : '/my-garden?tab=ai-diagnosis'
            )
          }
          className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition cursor-pointer"
        >
          <History size={13} className="text-ink-faint" />
          <span>Lịch sử kiểm tra ({alert.historyCount} lần)</span>
        </button>
      </div>
    </div>
  );
};

export default AiDiagnosisAlertWidget;
