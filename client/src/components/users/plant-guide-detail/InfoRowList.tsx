import type { DetailInfoRow } from "../../../types/plantGuideDetail";

interface InfoRowListProps {
  rows: DetailInfoRow[];
  /** Khoảng cách quanh đường kẻ: 12px (bệnh) hoặc 14px (cẩm nang) */
  spacing?: "normal" | "loose";
}

export default function InfoRowList({ rows, spacing = "normal" }: InfoRowListProps) {
  const dividerClass =
    spacing === "loose" ? "mt-3.5 border-t pt-3.5" : "mt-3 border-t pt-3";

  return (
    <dl className="info-row-list flex flex-col">
      {rows.map((row, index) => (
        <div
          key={row.label}
          className={`flex items-center justify-between gap-4 border-[#dce3dd] text-[13px] leading-5 ${
            index > 0 ? dividerClass : ""
          }`}
        >
          <dt className="text-[#4e6b5f]">{row.label}</dt>
          <dd className="text-right font-semibold text-[#064e3b]">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
