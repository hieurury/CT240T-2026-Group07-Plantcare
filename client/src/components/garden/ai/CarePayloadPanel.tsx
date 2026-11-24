import { AlertTriangle, Clock, Gauge, ShieldCheck, Sprout, Sun } from 'lucide-react';
import type { PlantTypePayload } from '../../../types/plantTypeApi';

interface CarePayloadPanelProps {
  /** payload của plant_types do backend trả kèm kết quả chẩn đoán (null nếu cây ngoài 14 loại) */
  carePayload?: Record<string, unknown> | null;
  /** false khi cây ngoài 14 loại của mô hình: ẩn tab chăm sóc, chỉ hiện cảnh báo */
  isSupportedCrop?: boolean | null;
  /** Chỉ 4 thông số nhanh — lịch/vấn đề/an toàn để Bác sĩ AI viết theo ca bệnh */
  compact?: boolean;
}

const hasText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== '';

const textList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter(hasText) : [];

/** Banner cảnh báo (cây ngoài 14 loại hoặc độ tin cậy thấp) đặt phía trên phác đồ. */
export function DiagnosisWarningBanner({ message }: { message?: string | null }) {
  if (!hasText(message)) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-amber-200 bg-[#fffbeb] p-3 text-[11px] text-amber-900"
    >
      <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-600" />
      <p className="leading-snug">{message}</p>
    </div>
  );
}

/**
 * Tab "Lưu ý chăm sóc cho loài cây này": thông số nhanh, lịch chăm sóc, vấn đề thường gặp và lưu ý
 * an toàn lấy từ payload của loại cây (cùng nguồn với Cẩm nang). Không render gì nếu không có payload.
 */
export default function CarePayloadPanel({ carePayload, isSupportedCrop, compact = false }: CarePayloadPanelProps) {
  if (isSupportedCrop === false || !carePayload) return null;

  const payload = carePayload as PlantTypePayload;
  const quick = payload.quickParameters ?? {};
  const params = [
    { key: 'light', label: 'Ánh sáng', value: quick.light, Icon: Sun },
    { key: 'watering', label: 'Tưới nước', value: quick.watering, Icon: Clock },
    { key: 'soil', label: 'Đất trồng', value: quick.soil, Icon: Sprout },
    { key: 'temperature', label: 'Nhiệt độ', value: quick.temperature, Icon: Gauge },
  ].filter((param) => hasText(param.value));
  const schedule = compact ? [] : textList(payload.careSchedule);
  const issues = compact ? [] : textList(payload.commonIssues);
  const safety = compact ? [] : textList(payload.safetyNotes);

  if (params.length === 0 && schedule.length === 0 && issues.length === 0 && safety.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={compact ? 'Thông số loài cây' : 'Lưu ý chăm sóc cho loài cây này'}
      className="space-y-3 rounded-xl border border-emerald-200 bg-[#f4faf8] p-4"
    >
      <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
        <ShieldCheck size={14} />
        <span>{compact ? 'Thông số loài cây' : 'Lưu ý chăm sóc cho loài cây này'}</span>
      </div>

      {params.length > 0 && (
        <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {params.map(({ key, label, value, Icon }) => (
            <div key={key} className="flex items-start gap-2 rounded-lg bg-white/70 p-2.5">
              <Icon size={14} className="mt-0.5 shrink-0 text-[#00b074]" />
              <div className="min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</dt>
                <dd className="text-[11px] leading-snug text-slate-700">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      )}

      {schedule.length > 0 && (
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-slate-800">Lịch chăm sóc gợi ý</p>
          <ul className="list-disc space-y-0.5 pl-4 text-[11px] leading-relaxed text-slate-600">
            {schedule.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      )}

      {issues.length > 0 && (
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-slate-800">Vấn đề thường gặp</p>
          <ul className="list-disc space-y-0.5 pl-4 text-[11px] leading-relaxed text-slate-600">
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      {safety.length > 0 && (
        <div className="space-y-1 rounded-lg border border-amber-100 bg-[#fffdf7] p-2.5">
          <p className="text-[11px] font-bold text-amber-800">Lưu ý an toàn</p>
          <ul className="list-disc space-y-0.5 pl-4 text-[11px] leading-relaxed text-slate-600">
            {safety.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
