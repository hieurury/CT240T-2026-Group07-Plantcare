import { useState } from "react";
import bookmarkIcon from "../../../assets/plant-guide/detail/bookmark.svg";

interface SaveToggleButtonProps {
  label: string;
  savedLabel: string;
}

// TODO: trạng thái lưu chỉ nằm trong component, chưa lưu bền vững.
export default function SaveToggleButton({ label, savedLabel }: SaveToggleButtonProps) {
  const [isSaved, setIsSaved] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      onClick={() => setIsSaved((saved) => !saved)}
      className={`save-toggle-button inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-[18px] py-2.5 text-[15px] font-semibold leading-5 text-[#0b3d2c] transition-colors ${
        isSaved
          ? "border-[#9bc7af] bg-[#c6e3d0]"
          : "border-transparent bg-[#e2f2e8] hover:bg-[#d4ecdd]"
      }`}
    >
      <img src={bookmarkIcon} alt="" aria-hidden="true" className="shrink-0" />
      {isSaved ? savedLabel : label}
    </button>
  );
}
