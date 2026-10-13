import { mockDiagnosisStats } from '../../../data/mockDiagnoses';

export default function ConfidenceChart() {
  const bins = mockDiagnosisStats.confidenceBins;

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Phân bố độ tin cậy</span>
          </h3>
          <p className="text-xs text-slate-500">
            Số lượt chẩn đoán theo khoảng độ tin cậy (%) &bull; 30 ngày
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-emerald-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Tự động chấp nhận (&ge; 70%)
          </span>
          <span className="flex items-center gap-1.5 text-rose-600">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            Cần xem xét (&lt; 70%)
          </span>
        </div>
      </div>

      {/* SVG / Bar Chart matching Figma */}
      <div className="pt-4 h-52 flex items-end justify-between gap-2 border-b border-slate-100 pb-2">
        {bins.map((bin) => {
          const heightPct = (bin.count / 2400) * 100;
          const isWarning = bin.flagReview;

          return (
            <div key={bin.range} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
              <span className="text-[10px] font-bold text-slate-400 group-hover:text-slate-800 transition-colors">
                {bin.count}
              </span>
              <div
                className={`w-full rounded-t-xl transition-all duration-500 ${
                  isWarning
                    ? 'bg-rose-400 group-hover:bg-rose-500'
                    : 'bg-emerald-500 group-hover:bg-emerald-600'
                }`}
                style={{ height: `${Math.max(6, heightPct)}%` }}
                title={`Khoảng ${bin.range}%: ${bin.count} ca`}
              />
            </div>
          );
        })}
      </div>

      {/* X Axis Range Labels */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold px-2">
        {bins.map((bin) => (
          <span key={bin.range} className="flex-1 text-center">
            {bin.range}
          </span>
        ))}
      </div>
    </div>
  );
}
