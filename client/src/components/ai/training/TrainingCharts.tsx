export function AccuracyChart() {
  // SVG path coordinates based on Figma:
  // Train Acc starts ~52% rises to 97.2%
  // Val Acc starts ~48% rises to 95.1%
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-2xs space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
          ĐỘ CHÍNH XÁC (%)
        </span>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="flex items-center gap-1.5 text-emerald-600">
            <span className="w-2.5 h-0.5 bg-emerald-500 rounded" />
            Huấn luyện
          </span>
          <span className="flex items-center gap-1.5 text-sky-600">
            <span className="w-2.5 h-0.5 bg-sky-500 rounded" />
            Kiểm định
          </span>
        </div>
      </div>

      <div className="relative h-44 w-full">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 320 140">
          {/* Horizontal grid lines */}
          <line x1="25" y1="15" x2="310" y2="15" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="25" y1="55" x2="310" y2="55" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="25" y1="95" x2="310" y2="95" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="25" y1="130" x2="310" y2="130" stroke="#e2e8f0" strokeWidth="1" />

          {/* Y Axis Labels */}
          <text x="5" y="18" fill="#94a3b8" fontSize="9" fontWeight="500">100%</text>
          <text x="5" y="58" fill="#94a3b8" fontSize="9" fontWeight="500">80%</text>
          <text x="5" y="98" fill="#94a3b8" fontSize="9" fontWeight="500">60%</text>
          <text x="5" y="133" fill="#94a3b8" fontSize="9" fontWeight="500">40%</text>

          {/* Curves */}
          {/* Val Acc Curve (Sky Blue) */}
          <path
            d="M 30,120 Q 80,65 140,40 T 230,28 T 290,24"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Train Acc Curve (Emerald Green) */}
          <path
            d="M 30,115 Q 80,50 140,30 T 230,20 T 290,17"
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Current Dots */}
          <circle cx="290" cy="17" r="4" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
          <circle cx="290" cy="24" r="4" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2" />

          {/* X Axis Labels */}
          <text x="30" y="140" fill="#94a3b8" fontSize="9" fontWeight="500">1</text>
          <text x="110" y="140" fill="#94a3b8" fontSize="9" fontWeight="500">12</text>
          <text x="195" y="140" fill="#94a3b8" fontSize="9" fontWeight="500">23</text>
          <text x="285" y="140" fill="#94a3b8" fontSize="9" fontWeight="500">34</text>
        </svg>

        {/* Floating values matching Figma */}
        <div className="absolute right-0 top-3 text-right">
          <div className="text-xs font-black text-slate-800">
            97,2% <span className="text-[10px] font-normal text-slate-600">Huấn luyện</span>
          </div>
          <div className="text-xs font-black text-sky-700">
            95,1% <span className="text-[10px] font-normal text-slate-600">Kiểm định</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LossChart() {
  // SVG path coordinates based on Figma:
  // Loss decreasing from 2.0 to 0.094 (Train) & 0.182 (Val)
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-2xs space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
          HÀM MẤT MÁT (LOSS)
        </span>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="flex items-center gap-1.5 text-emerald-600">
            <span className="w-2.5 h-0.5 bg-emerald-500 rounded" />
            Huấn luyện
          </span>
          <span className="flex items-center gap-1.5 text-sky-600">
            <span className="w-2.5 h-0.5 bg-sky-500 rounded" />
            Kiểm định
          </span>
        </div>
      </div>

      <div className="relative h-44 w-full">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 320 140">
          {/* Horizontal grid lines */}
          <line x1="25" y1="15" x2="310" y2="15" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="25" y1="55" x2="310" y2="55" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="25" y1="95" x2="310" y2="95" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="25" y1="130" x2="310" y2="130" stroke="#e2e8f0" strokeWidth="1" />

          {/* Y Axis Labels */}
          <text x="5" y="18" fill="#94a3b8" fontSize="9" fontWeight="500">2,0</text>
          <text x="5" y="58" fill="#94a3b8" fontSize="9" fontWeight="500">1,5</text>
          <text x="5" y="98" fill="#94a3b8" fontSize="9" fontWeight="500">1,0</text>
          <text x="5" y="133" fill="#94a3b8" fontSize="9" fontWeight="500">0,0</text>

          {/* Val Loss Curve (Sky Blue) */}
          <path
            d="M 30,20 Q 65,80 120,105 T 210,122 T 290,125"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Train Loss Curve (Emerald Green) */}
          <path
            d="M 30,22 Q 65,85 120,110 T 210,126 T 290,128"
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Current Dots */}
          <circle cx="290" cy="125" r="4" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2" />
          <circle cx="290" cy="128" r="4" fill="#10b981" stroke="#ffffff" strokeWidth="2" />

          {/* X Axis Labels */}
          <text x="30" y="140" fill="#94a3b8" fontSize="9" fontWeight="500">1</text>
          <text x="110" y="140" fill="#94a3b8" fontSize="9" fontWeight="500">12</text>
          <text x="195" y="140" fill="#94a3b8" fontSize="9" fontWeight="500">23</text>
          <text x="285" y="140" fill="#94a3b8" fontSize="9" fontWeight="500">34</text>
        </svg>

        {/* Floating values matching Figma */}
        <div className="absolute right-0 bottom-4 text-right">
          <div className="text-xs font-black text-sky-700">
            0,182 <span className="text-[10px] font-normal text-slate-600">Kiểm định</span>
          </div>
          <div className="text-xs font-black text-emerald-700">
            0,094 <span className="text-[10px] font-normal text-slate-600">Huấn luyện</span>
          </div>
        </div>
      </div>
    </div>
  );
}
