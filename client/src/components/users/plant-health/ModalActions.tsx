import checkIcon from "../../../assets/plant-health/modal-check.svg";

interface ModalActionsProps {
  submitLabel: string;
  submitting: boolean;
  onCancel: () => void;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981]";

// Cặp nút Hủy / Lưu trong footer modal; nút Lưu là nút submit của form.
export default function ModalActions({
  submitLabel,
  submitting,
  onCancel,
}: ModalActionsProps) {
  return (
    <>
      <button
        type="button"
        onClick={onCancel}
        disabled={submitting}
        className={`inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-[#9fb3a9] bg-white px-5 text-[15px] font-semibold text-[#064e3b] transition-colors hover:bg-[#f2fbf6] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
      >
        Hủy
      </button>
      <button
        type="submit"
        disabled={submitting}
        aria-busy={submitting}
        className={`inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#10b981] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#0e9f6e] disabled:cursor-wait disabled:opacity-70 ${FOCUS_RING}`}
      >
        <img src={checkIcon} alt="" aria-hidden="true" />
        {submitting ? "Đang lưu..." : submitLabel}
      </button>
    </>
  );
}
