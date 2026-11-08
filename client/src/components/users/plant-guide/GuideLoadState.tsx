const STATE_BOX_CLASS =
  "rounded-2xl border border-[#d2e6dc] bg-white p-8 text-center text-sm text-[#3f5048]";

export function GuideLoading({ label }: { label: string }) {
  return (
    <p role="status" className={`guide-loading ${STATE_BOX_CLASS}`}>
      {label}
    </p>
  );
}

interface GuideLoadErrorProps {
  message: string;
  onRetry: () => void;
}

export function GuideLoadError({ message, onRetry }: GuideLoadErrorProps) {
  return (
    <div
      role="alert"
      className={`guide-load-error ${STATE_BOX_CLASS} flex flex-col items-center gap-3`}
    >
      <p className="font-semibold text-[#b91c1c]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-[#10b981] px-[18px] text-sm font-semibold text-white hover:bg-[#0e9f6e]"
      >
        Thử lại
      </button>
    </div>
  );
}
