import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import closeIcon from "../../../assets/plant-health/modal-close.svg";

interface ModalShellProps {
  title: string;
  subtitle?: string;
  /** Icon trong ô vuông ở header (22x22): đường dẫn ảnh hoặc một React node */
  icon: string | ReactNode;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Nội dung footer (nút Hủy / Lưu) */
  footer: ReactNode;
  children: ReactNode;
  /** Lớp giới hạn độ rộng trên desktop, ví dụ "sm:max-w-[640px]" */
  widthClassName: string;
  /** Phần tử nhận focus khi mở; mặc định là phần tử focus được đầu tiên */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Chặn đóng (Esc, lớp phủ, nút X) khi đang lưu */
  closeDisabled?: boolean;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([tabindex='-1'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

// Khung modal dùng chung: render qua portal, khóa cuộn nền, giữ focus trong
// modal, đóng bằng Esc / lớp phủ / nút X và trả focus về nút đã mở khi đóng.
// Component chỉ được mount khi modal mở.
export default function ModalShell({
  title,
  subtitle,
  icon,
  onClose,
  onSubmit,
  footer,
  children,
  widthClassName,
  initialFocusRef,
  closeDisabled = false,
}: ModalShellProps) {
  const titleId = useId();
  const subtitleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  const requestClose = () => {
    if (!closeDisabled) onClose();
  };

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      requestClose();
      return;
    }
    if (event.key !== "Tab" || !dialogRef.current) return;

    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter((element) => element.offsetParent !== null);
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !dialogRef.current.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const focusInitial = useEffectEvent(() => {
    const target =
      initialFocusRef?.current ??
      dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    target?.focus();
  });

  useEffect(() => {
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    focusInitial();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      opener?.focus();
    };
  }, []);

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) requestClose();
  };

  return createPortal(
    <div
      className="modal-shell fixed inset-0 z-50 flex items-center justify-center bg-[#06281d]/55 p-4"
      onClick={handleOverlayClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-[20px] border border-[#d2e6dc] bg-white shadow-[0px_24px_64px_-8px_rgba(5,41,28,0.28)] ${widthClassName}`}
      >
        <header className="flex shrink-0 items-center gap-3.5 border-b border-[#d2e6dc] px-5 pt-6 pb-5 sm:px-7">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e2f2e8]">
            {typeof icon === "string" ? (
              <img src={icon} alt="" aria-hidden="true" />
            ) : (
              icon
            )}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2
              id={titleId}
              className="text-lg font-semibold text-[#0b3d2c] sm:text-xl"
            >
              {title}
            </h2>
            {subtitle && (
              <p id={subtitleId} className="text-[13px] text-[#4e6b5f]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={closeDisabled}
            aria-label="Đóng"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#d2e6dc] bg-white transition-colors hover:bg-[#f6fcf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <img src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </header>

        <form
          noValidate
          onSubmit={onSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-5 pt-[22px] pb-6 sm:px-7">
            {children}
          </div>
          <footer className="flex shrink-0 items-center justify-end gap-3 border-t border-[#d2e6dc] bg-[#f6fcf8] px-5 py-4 sm:px-7">
            {footer}
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  );
}
