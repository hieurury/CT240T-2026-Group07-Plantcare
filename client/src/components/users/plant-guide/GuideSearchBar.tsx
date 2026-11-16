import { useRef } from "react";
import { Link } from "react-router-dom";
import searchIcon from "../../../assets/plant-guide/icons/search.svg";
import clearIcon from "../../../assets/plant-guide/icons/clear.svg";
import diagnoseIcon from "../../../assets/plant-guide/icons/diagnose.svg";
import { DIAGNOSIS_PATH } from "../../../constants/plantGuide";

interface GuideSearchBarProps {
  keyword: string;
  onKeywordChange: (value: string) => void;
}

export default function GuideSearchBar({
  keyword,
  onKeywordChange,
}: GuideSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    onKeywordChange("");
    inputRef.current?.focus();
  };

  return (
    <div className="guide-search-bar flex w-full flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex h-12 min-w-0 flex-1 items-center gap-3.5 rounded-lg border border-[#6cc9a1] bg-white pl-4 pr-3.5 focus-within:ring-2 focus-within:ring-[#6cc9a1]/40">
        <img src={searchIcon} alt="" aria-hidden="true" className="shrink-0" />
        <input
          ref={inputRef}
          type="search"
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
          placeholder="Tìm kiếm cây hoặc bệnh... (Ví dụ: Cà chua, Đốm lá, Phấn trắng)"
          aria-label="Tìm kiếm cây hoặc bệnh"
          className="min-w-0 flex-1 bg-white px-0.5 py-px text-[15px] text-[#0b3d2c] outline-none placeholder:text-[#0b3d2c] [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="button"
          onClick={handleClear}
          aria-label="Xóa nội dung tìm kiếm"
          className="flex shrink-0 cursor-pointer items-center justify-center"
        >
          <img src={clearIcon} alt="" aria-hidden="true" />
        </button>
      </div>

      <Link
        to={DIAGNOSIS_PATH}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-transparent bg-[#064e3b] px-[18px] text-[15px] font-semibold leading-[23.25px] text-white transition-colors hover:bg-[#0b3d2c]"
      >
        <img src={diagnoseIcon} alt="" aria-hidden="true" className="shrink-0" />
        Chẩn đoán bệnh ngay
      </Link>
    </div>
  );
}
