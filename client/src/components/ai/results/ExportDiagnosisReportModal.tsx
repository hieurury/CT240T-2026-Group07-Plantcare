import { useRef, useState, type FormEvent } from 'react';
import { CircleAlert, CircleCheck, FileDown, FileJson, FileText, Images, LoaderCircle } from 'lucide-react';
import ModalShell from '../../users/plant-health/ModalShell';
import { exportTrainingDataset } from '../../../services/aiFeedbackService';
import { saveBlob } from '../../../utils/download';
import noteIcon from '../../../assets/ai-report/icon-note.svg';

export interface ExportDiagnosisReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Gọi sau khi file ZIP đã được tải về, kèm tên file */
  onExported?: (filename: string) => void;
}

type ExportState =
  | { status: 'idle' }
  | { status: 'exporting' }
  | { status: 'success'; filename: string }
  | { status: 'error'; message: string };

// Nội dung gói ZIP do Backend tạo (AIFeedbackServiceImpl.exportDatasetZip)
const PACKAGE_ITEMS = [
  {
    icon: Images,
    name: 'images/',
    description: 'Ảnh gốc người dùng đã gửi chẩn đoán',
  },
  {
    icon: FileJson,
    name: 'dataset_annotations.json',
    description: 'Nhãn bệnh chuẩn sau thẩm định, độ tin cậy ban đầu, ghi chú của người dùng và quản trị viên',
  },
  {
    icon: FileText,
    name: 'README_RETRAIN.md',
    description: 'Hướng dẫn nạp dữ liệu để huấn luyện lại mô hình',
  },
] as const;

const secondaryButtonClass =
  'inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#d2e6dc] bg-white px-4 text-sm font-semibold text-[#047857] transition-colors hover:bg-[#f6fcf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981] disabled:cursor-not-allowed disabled:opacity-60';

const primaryButtonClass =
  'inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#10b981] px-4 text-sm font-semibold text-white shadow-[0px_4px_12px_-2px_rgba(16,185,129,0.3)] transition-colors hover:bg-[#0ea371] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] disabled:cursor-not-allowed disabled:opacity-70';

// Tách phần thân để state tự reset mỗi lần mở lại modal
function ExportDialog({ onClose, onExported }: Omit<ExportDiagnosisReportModalProps, 'isOpen'>) {
  const [state, setState] = useState<ExportState>({ status: 'idle' });
  const submitRef = useRef<HTMLButtonElement>(null);

  const isExporting = state.status === 'exporting';
  const isDone = state.status === 'success';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isExporting || isDone) return;

    setState({ status: 'exporting' });
    try {
      const { blob, filename } = await exportTrainingDataset();
      saveBlob(blob, filename);
      setState({ status: 'success', filename });
      onExported?.(filename);
    } catch (error) {
      setState({
        status: 'error',
        message: error instanceof Error ? error.message : 'Không thể xuất báo cáo. Vui lòng thử lại.',
      });
    }
  };

  const footer = (
    <>
      <button type="button" onClick={onClose} disabled={isExporting} className={secondaryButtonClass}>
        {isDone ? 'Đóng' : 'Hủy'}
      </button>
      {!isDone && (
        <button ref={submitRef} type="submit" disabled={isExporting} className={primaryButtonClass}>
          {isExporting ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <FileDown className="size-4" aria-hidden="true" />
          )}
          <span>{isExporting ? 'Đang xuất…' : 'Tải báo cáo (.zip)'}</span>
        </button>
      )}
    </>
  );

  return (
    <ModalShell
      title="Xuất báo cáo chẩn đoán"
      subtitle="Đóng gói các ca đã thẩm định thành một file ZIP để tải về."
      icon={<FileDown className="size-[22px] text-[#047857]" aria-hidden="true" />}
      onClose={onClose}
      onSubmit={handleSubmit}
      footer={footer}
      widthClassName="sm:max-w-[560px]"
      initialFocusRef={submitRef}
      closeDisabled={isExporting}
    >
      <section aria-labelledby="export-package-title" className="flex flex-col gap-3">
        <h3 id="export-package-title" className="text-sm font-semibold text-[#0b3d2c]">
          Nội dung gói báo cáo
        </h3>
        <ul className="flex flex-col gap-2.5">
          {PACKAGE_ITEMS.map(({ icon: Icon, name, description }) => (
            <li key={name} className="flex items-start gap-3 rounded-xl border border-[#d2e6dc] bg-[#f6fcf8] px-3.5 py-3">
              <Icon className="mt-0.5 size-4 shrink-0 text-[#047857]" aria-hidden="true" />
              <div className="flex min-w-0 flex-col gap-0.5">
                <code className="text-[13px] font-semibold break-all text-[#0b3d2c]">{name}</code>
                <p className="text-[12.5px] leading-[19px] text-[#3f5f54]">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* div.note trong Figma Admin-14 */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#f1ddb7] bg-[#fff7ea] px-3.5 py-3">
        <img src={noteIcon} alt="" aria-hidden="true" className="h-5 w-4 shrink-0" />
        <p className="text-[12.5px] leading-[19px] text-[#3f5f54]">
          Chỉ gồm các ca đã được hiệu chỉnh nhãn và chưa xuất trước đó. Sau khi tải, các ca này được đánh dấu
          là đã xuất nên lần sau sẽ không xuất lại.
        </p>
      </div>

      {state.status === 'error' && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12.5px] leading-[19px] text-red-700"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      )}

      {state.status === 'success' && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#a7e3c4] bg-[#e2f2e8] px-3.5 py-3 text-[12.5px] leading-[19px] text-[#0b3d2c]"
        >
          <CircleCheck className="mt-0.5 size-4 shrink-0 text-[#047857]" aria-hidden="true" />
          <p>
            Đã xuất báo cáo: <span className="font-semibold break-all">{state.filename}</span>
          </p>
        </div>
      )}
    </ModalShell>
  );
}

export default function ExportDiagnosisReportModal({ isOpen, ...rest }: ExportDiagnosisReportModalProps) {
  if (!isOpen) return null;
  return <ExportDialog {...rest} />;
}
