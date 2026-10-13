import type { ReactNode } from "react";

interface DetailPillProps {
  children: ReactNode;
  /** "tag": nhãn phân loại; "care": nhãn "Cẩm nang chăm sóc" */
  tone?: "tag" | "care";
  /** Ghi đè màu (ví dụ màu mức độ), khi có sẽ bỏ qua `tone` */
  colorClassName?: string;
}

const TONE_CLASSES = {
  tag: "border-[#9bc7af] bg-[#e2f2e8] text-[#0b3d2c]",
  care: "border-[#b9e6cb] bg-[#dcf5e5] text-[#064e3b]",
};

export default function DetailPill({
  children,
  tone = "tag",
  colorClassName,
}: DetailPillProps) {
  return (
    <span
      className={`detail-pill inline-flex items-center gap-[5px] whitespace-nowrap rounded-full border px-[9px] py-1 text-[11px] font-medium leading-[14px] ${
        colorClassName ?? TONE_CLASSES[tone]
      }`}
    >
      {children}
    </span>
  );
}
