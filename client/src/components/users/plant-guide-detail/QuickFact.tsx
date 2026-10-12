interface QuickFactProps {
  label: string;
  value: string;
  iconUrl?: string;
  /** Giãn đều chiều ngang (bố cục cẩm nang) */
  stretch?: boolean;
}

export default function QuickFact({ label, value, iconUrl, stretch }: QuickFactProps) {
  return (
    <div
      className={`quick-fact flex flex-col rounded-xl border border-[#d2e6dc] bg-[#f6fcf8] px-3.5 py-3 ${
        iconUrl ? "gap-1.5" : "gap-1"
      } ${stretch ? "min-w-[130px] flex-1" : ""}`}
    >
      <span className="flex items-center gap-1.5 text-[11px] leading-[14px] text-[#4e6b5f]">
        {iconUrl && <img src={iconUrl} alt="" aria-hidden="true" />}
        {label}
      </span>
      <span className="text-[14px] font-semibold leading-5 text-[#064e3b]">{value}</span>
    </div>
  );
}
