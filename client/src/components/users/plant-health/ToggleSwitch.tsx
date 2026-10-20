import { useId } from "react";

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

// Hàng công tắc bật/tắt, kích thước công tắc 44x24 theo Figma.
export default function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: ToggleSwitchProps) {
  const labelId = useId();
  const descriptionId = useId();

  return (
    <div className="toggle-switch flex items-center gap-3 rounded-xl border border-[#d2e6dc] bg-[#f6fcf8] px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span id={labelId} className="text-sm font-semibold text-[#0b3d2c]">
          {label}
        </span>
        {description && (
          <span id={descriptionId} className="text-xs text-[#4e6b5f]">
            {description}
          </span>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981] ${
          checked ? "bg-[#10b981]" : "bg-[#c7dbd1]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-[3px] left-[3px] size-[18px] rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
