import selectChevronIcon from "../../../assets/plant-guide/icons/select-chevron.svg";
import { GUIDE_SORT_OPTIONS } from "../../../constants/plantGuide";
import type { GuideSortOption } from "../../../types/plantGuide";

interface GuideSortSelectProps {
  value: GuideSortOption;
  onChange: (value: GuideSortOption) => void;
}

export default function GuideSortSelect({ value, onChange }: GuideSortSelectProps) {
  const handleChange = (selected: string) => {
    const option = GUIDE_SORT_OPTIONS.find((item) => item.value === selected);
    if (option) onChange(option.value);
  };

  return (
    <div className="guide-sort-select flex items-center gap-2.5">
      <label
        htmlFor="plant-guide-sort"
        className="text-[11.5px] leading-[17.83px] text-[#4e6b5f]"
      >
        Sắp xếp:
      </label>
      <div className="relative">
        <select
          id="plant-guide-sort"
          value={value}
          onChange={(event) => handleChange(event.target.value)}
          className="h-6 min-w-[161px] cursor-pointer appearance-none rounded border border-[#0b3d2c] bg-white pl-3.5 pr-[30px] text-[13px] leading-[13px] text-[#0b3d2c]"
        >
          {GUIDE_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <img
          src={selectChevronIcon}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-[9px] -translate-y-1/2"
        />
      </div>
    </div>
  );
}
