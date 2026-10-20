import type { Ref } from "react";
import minusIcon from "../../../assets/plant-health/modal-minus.svg";
import plusIcon from "../../../assets/plant-health/modal-plus.svg";
import { getFormControlBorder } from "../../../constants/plantHealth";
import { getFieldAria } from "../../../utils/plantHealth";

interface NumberStepperProps {
  id: string;
  /** NaN khi ô nhập đang để trống */
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
  error?: string;
  /** Nhãn cho nút -/+, ví dụ "chu kỳ" */
  stepLabel: string;
  /** Ref tới ô nhập số (ví dụ để focus khi mở modal) */
  ref?: Ref<HTMLInputElement>;
}

const STEP_BUTTON_CLASS =
  "flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#e2f2e8] transition-colors hover:bg-[#cdeedb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981] disabled:cursor-not-allowed disabled:opacity-40";

export default function NumberStepper({
  id,
  value,
  min,
  max,
  unit,
  onChange,
  error,
  stepLabel,
  ref,
}: NumberStepperProps) {
  const hasValue = Number.isFinite(value);
  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const step = (delta: number) =>
    onChange(hasValue ? clamp(Math.round(value) + delta) : min);

  return (
    <div
      className={`number-stepper flex h-11 items-center gap-2 rounded-xl border bg-white px-1.5 transition-colors focus-within:border-[#10b981] ${getFormControlBorder(Boolean(error))}`}
    >
      <button
        type="button"
        onClick={() => step(-1)}
        disabled={hasValue && value <= min}
        aria-label={`Giảm ${stepLabel}`}
        className={STEP_BUTTON_CLASS}
      >
        <img src={minusIcon} alt="" aria-hidden="true" />
      </button>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-1 text-sm font-semibold text-[#0b3d2c]">
        <input
          ref={ref}
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          value={hasValue ? value : ""}
          onChange={(event) =>
            onChange(
              event.target.value === "" ? Number.NaN : Number(event.target.value),
            )
          }
          {...getFieldAria(id, error)}
          className="w-12 [appearance:textfield] bg-transparent text-right outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span aria-hidden="true">{unit}</span>
      </div>

      <button
        type="button"
        onClick={() => step(1)}
        disabled={hasValue && value >= max}
        aria-label={`Tăng ${stepLabel}`}
        className={STEP_BUTTON_CLASS}
      >
        <img src={plusIcon} alt="" aria-hidden="true" />
      </button>
    </div>
  );
}
