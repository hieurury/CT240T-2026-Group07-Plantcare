import { useRef, useState, type FormEvent } from "react";
import pencilIcon from "../../../assets/plant-health/modal-pencil.svg";
import calendarIcon from "../../../assets/plant-health/modal-calendar.svg";
import chevronIcon from "../../../assets/plant-health/modal-chevron-down.svg";
import {
  DIARY_NOTE_MAX_LENGTH,
  FIELD_ICON_CLASS,
  FORM_CONTROL_CLASS,
  getFormControlBorder,
  PICKER_INPUT_CLASS,
} from "../../../constants/plantHealth";
import type {
  CareScheduleOption,
  DiaryNoteFormValues,
  FormErrors,
  PlantOverview,
} from "../../../types/plantHealth";
import {
  focusFirstInvalidField,
  formatCareScheduleLabel,
  getFieldAria,
  hasFormErrors,
  toDateInputValue,
  validateDiaryNote,
  validateImageFile,
} from "../../../utils/plantHealth";
import ModalShell from "./ModalShell";
import ModalActions from "./ModalActions";
import FormField from "./FormField";
import ImageDropzone from "./ImageDropzone";

interface AddDiaryNoteModalProps {
  open: boolean;
  plant: Pick<PlantOverview, "name">;
  careSchedules: CareScheduleOption[];
  /** Lịch được chọn sẵn khi mở (nếu có trong careSchedules) */
  defaultCareScheduleId?: number;
  onClose: () => void;
  onSubmit: (values: DiaryNoteFormValues) => void | Promise<void>;
}

// id trường theo thứ tự hiển thị, dùng để focus trường lỗi đầu tiên.
const FIELD_IDS: Record<keyof DiaryNoteFormValues, string> = {
  performedAt: "diary-performed-at",
  careScheduleId: "diary-care-schedule",
  healthNote: "diary-health-note",
  image: "diary-image-button",
};

const IMAGE_FIELD_ID = "diary-image";

// 2.1.7.1 Thêm ghi chú nhật ký (CareLog). Form chỉ mount khi mở nên tự reset sau khi đóng.
export default function AddDiaryNoteModal({
  open,
  ...props
}: AddDiaryNoteModalProps) {
  if (!open) return null;
  return <DiaryNoteDialog {...props} />;
}

function DiaryNoteDialog({
  plant,
  careSchedules,
  defaultCareScheduleId,
  onClose,
  onSubmit,
}: Omit<AddDiaryNoteModalProps, "open">) {
  // Ngày mặc định là hôm nay nên focus thẳng ô ghi chú để người dùng gõ được ngay.
  const noteFieldRef = useRef<HTMLTextAreaElement>(null);
  const [today] = useState(() => toDateInputValue(new Date()));
  const [values, setValues] = useState<DiaryNoteFormValues>(() => ({
    performedAt: today,
    careScheduleId: careSchedules.some(
      (schedule) => schedule.id === defaultCareScheduleId,
    )
      ? (defaultCareScheduleId ?? null)
      : null,
    healthNote: "",
    image: null,
  }));
  const [errors, setErrors] = useState<FormErrors<DiaryNoteFormValues>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  const setField = <K extends keyof DiaryNoteFormValues>(
    key: K,
    value: DiaryNoteFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleImageSelect = (file: File) => {
    const imageError = validateImageFile(file);
    if (imageError) {
      setErrors((prev) => ({ ...prev, image: imageError }));
      return;
    }
    setField("image", file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateDiaryNote(values);
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) {
      focusFirstInvalidField(nextErrors, FIELD_IDS);
      return;
    }

    setSubmitting(true);
    setSubmitError(undefined);
    try {
      await onSubmit({ ...values, healthNote: values.healthNote.trim() });
    } catch {
      setSubmitError("Không thể lưu ghi chú. Vui lòng thử lại.");
      setSubmitting(false);
      return;
    }
    onClose();
  };

  return (
    <ModalShell
      title="Thêm ghi chú nhật ký"
      subtitle="Ghi lại tình trạng hiện tại của cây vào nhật ký chăm sóc"
      icon={pencilIcon}
      widthClassName="sm:max-w-[640px]"
      initialFocusRef={noteFieldRef}
      closeDisabled={submitting}
      onClose={onClose}
      onSubmit={handleSubmit}
      footer={
        <ModalActions
          submitLabel="Lưu ghi chú"
          submitting={submitting}
          onCancel={onClose}
        />
      }
    >
      <p className="inline-flex max-w-full items-center gap-2 self-start rounded-full border border-[#d2e6dc] bg-[#f6fcf8] px-3 py-1.5 text-xs">
        <span className="shrink-0 font-semibold text-[#064e3b]">Cây</span>
        <span className="truncate text-[#4e6b5f]">{plant.name}</span>
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id={FIELD_IDS.performedAt}
          label="Ngày thực hiện"
          error={errors.performedAt}
        >
          <div className="relative">
            <input
              id={FIELD_IDS.performedAt}
              type="date"
              max={today}
              value={values.performedAt}
              onChange={(event) => setField("performedAt", event.target.value)}
              {...getFieldAria(FIELD_IDS.performedAt, errors.performedAt)}
              className={`${FORM_CONTROL_CLASS} ${PICKER_INPUT_CLASS} h-11 ${getFormControlBorder(Boolean(errors.performedAt))}`}
            />
            <img src={calendarIcon} alt="" aria-hidden="true" className={FIELD_ICON_CLASS} />
          </div>
        </FormField>

        <FormField
          id={FIELD_IDS.careScheduleId}
          label="Lịch chăm sóc"
          error={errors.careScheduleId}
        >
          <div className="relative">
            <select
              id={FIELD_IDS.careScheduleId}
              value={values.careScheduleId ?? ""}
              onChange={(event) =>
                setField(
                  "careScheduleId",
                  event.target.value === "" ? null : Number(event.target.value),
                )
              }
              {...getFieldAria(FIELD_IDS.careScheduleId, errors.careScheduleId)}
              className={`${FORM_CONTROL_CLASS} h-11 cursor-pointer appearance-none pr-10 ${getFormControlBorder(Boolean(errors.careScheduleId))}`}
            >
              <option value="">Chọn lịch chăm sóc</option>
              {careSchedules.map((schedule) => (
                <option key={schedule.id} value={schedule.id}>
                  {formatCareScheduleLabel(schedule)}
                </option>
              ))}
            </select>
            <img src={chevronIcon} alt="" aria-hidden="true" className={FIELD_ICON_CLASS} />
          </div>
        </FormField>
      </div>

      <FormField
        id={FIELD_IDS.healthNote}
        label="Ghi chú sức khỏe"
        error={errors.healthNote}
        count={{
          current: values.healthNote.length,
          max: DIARY_NOTE_MAX_LENGTH,
        }}
      >
        <textarea
          ref={noteFieldRef}
          id={FIELD_IDS.healthNote}
          value={values.healthNote}
          onChange={(event) => setField("healthNote", event.target.value)}
          placeholder="Mô tả tình trạng lá, thân, đất và việc bạn vừa làm..."
          {...getFieldAria(FIELD_IDS.healthNote, errors.healthNote)}
          className={`${FORM_CONTROL_CLASS} h-28 resize-none py-3 leading-[21px] ${getFormControlBorder(Boolean(errors.healthNote))}`}
        />
      </FormField>

      <FormField
        id={IMAGE_FIELD_ID}
        label="Ảnh đính kèm (không bắt buộc)"
        error={errors.image}
      >
        <ImageDropzone
          id={IMAGE_FIELD_ID}
          file={values.image}
          error={errors.image}
          onSelect={handleImageSelect}
          onRemove={() => setField("image", null)}
        />
      </FormField>

      {submitError && (
        <p role="alert" className="text-[13px] font-semibold text-[#b91c1c]">
          {submitError}
        </p>
      )}
    </ModalShell>
  );
}
