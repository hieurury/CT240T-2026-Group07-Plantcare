import type { ReactNode } from "react";
import { getFieldErrorId } from "../../../utils/plantHealth";

interface FormFieldProps {
  /** id của điều khiển chính (input/select/textarea) */
  id: string;
  label: string;
  error?: string;
  /** Bộ đếm "x/max" bên phải nhãn */
  count?: { current: number; max: number };
  children: ReactNode;
}

export default function FormField({
  id,
  label,
  error,
  count,
  children,
}: FormFieldProps) {
  const overLimit = count ? count.current > count.max : false;

  return (
    <div className="form-field flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[13px] font-semibold text-[#0b3d2c]"
        >
          {label}
        </label>
        {count && (
          <span
            className={`text-xs ${overLimit ? "font-semibold text-[#b91c1c]" : "text-[#4e6b5f]"}`}
          >
            {count.current}/{count.max}
          </span>
        )}
      </div>

      {children}

      {error && (
        <p id={getFieldErrorId(id)} className="text-xs text-[#b91c1c]">
          {error}
        </p>
      )}
    </div>
  );
}
