import { Droplets, Sparkles, Sprout, Sun, TriangleAlert } from 'lucide-react';

export interface AiConsultAdviceDTO {
  summary?: string;
  actions?: string[];
  watering?: string;
  light?: string;
  fertilizer?: string;
  caution?: string;
}

/** Tách đoạn kiểu "- A. - B. - C" thành từng ý. */
export function splitAdviceLines(text: string | undefined | null): string[] {
  if (!text || !text.trim()) return [];
  return text
    .split(/\n+|(?:\s+[–—-]\s+)/)
    .map((part) => part.replace(/^[-–—•*]+\s*/, '').trim())
    .filter((part) => part.length > 0);
}

export default function AiConsultAdviceCard({ advice }: { advice: AiConsultAdviceDTO }) {
  const fromApi = (advice.actions ?? []).map((a) => a.trim()).filter(Boolean);
  const fromSummary = splitAdviceLines(advice.summary);
  const actions = fromApi.length > 0 ? fromApi : fromSummary.length > 1 ? fromSummary : [];
  const summary =
    fromApi.length > 0 || fromSummary.length <= 1 ? advice.summary?.trim() : undefined;

  const facts = [
    { key: 'watering', label: 'Tưới nước', value: advice.watering, Icon: Droplets },
    { key: 'light', label: 'Ánh sáng', value: advice.light, Icon: Sun },
    { key: 'fertilizer', label: 'Dinh dưỡng', value: advice.fertilizer, Icon: Sprout },
  ].filter((f) => f.value && f.value.trim() !== '');

  return (
    <div className="rounded-xl border border-sky-200 bg-[#f0f9ff] p-4 space-y-3 animate-in fade-in duration-300">
      <div className="flex items-center gap-2 text-xs font-bold text-sky-800">
        <Sparkles size={14} />
        <span>Lời khuyên chuyên sâu từ Bác sĩ AI</span>
      </div>

      {summary && actions.length === 0 && (
        <p className="text-xs text-slate-700 leading-relaxed">{summary}</p>
      )}
      {summary && actions.length > 0 && fromApi.length > 0 && (
        <p className="text-xs text-slate-700 leading-relaxed">{summary}</p>
      )}

      {actions.length > 0 && (
        <ul className="space-y-2">
          {actions.map((step) => (
            <li key={step} className="flex gap-2.5 text-[12px] leading-relaxed text-slate-700">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" aria-hidden />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      )}

      {facts.length > 0 && (
        <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {facts.map(({ key, label, value, Icon }) => (
            <div key={key} className="rounded-lg bg-white/80 border border-sky-100 p-2.5">
              <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                <Icon size={12} className="text-sky-600" />
                {label}
              </dt>
              <dd className="mt-1 text-[11px] leading-snug text-slate-700">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {advice.caution && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-[#fffdf7] p-2.5">
          <TriangleAlert size={13} className="mt-0.5 shrink-0 text-amber-600" />
          <p className="text-[11px] leading-relaxed text-amber-900/90">{advice.caution}</p>
        </div>
      )}
    </div>
  );
}
