import { useRef, useState, type FormEvent } from "react";
import calendarCheckIcon from "../../../assets/plant-health/modal-calendar-check.svg";
import bulbIcon from "../../../assets/plant-health/modal-bulb.svg";
import arrowRightIcon from "../../../assets/plant-health/modal-arrow-right.svg";
import clockIcon from "../../../assets/plant-health/modal-clock.svg";
import calendarIcon from "../../../assets/plant-health/modal-calendar.svg";
import {
  DOSAGE_NOTES_MAX_LENGTH,
  FIELD_ICON_CLASS,
  FORM_CONTROL_CLASS,
  getFormControlBorder,
  INTERVAL_DAY_MAX,
  INTERVAL_DAY_MIN,
  PICKER_INPUT_CLASS,
} from "../../../constants/plantHealth";
import type {
  CareScheduleFormValues,
  CareScheduleSuggestion,
  FormErrors,
} from "../../../types/plantHealth";
import {
  addDays,
  focusFirstInvalidField,
  formatIntervalDay,
  getFieldAria,
  hasFormErrors,
  toDateInputValue,
  validateCareSchedule,
} from "../../../utils/plantHealth";
import ModalShell from "./ModalShell";
import ModalActions from "./ModalActions";
import FormField from "./FormField";
import NumberStepper from "./NumberStepper";
import ToggleSwitch from "./ToggleSwitch";

interface UpdateCareScheduleModalProps {
  open: boolean;
  plantName: string;
  suggestion: CareScheduleSuggestion;
  onClose: () => void;
  onSubmit: (values: CareScheduleFormValues) => void | Promise<void>;
}

// id trường theo thứ tự hiển thị, dùng để focus trường lỗi đầu tiên.
const FIELD_IDS: Record<keyof CareScheduleFormValues, string> = {
  intervalDay: "schedule-interval-day",
  reminderTime: "schedule-reminder-time",
  nextDueDate: "schedule-next-due-date",
  dosageNotes: "schedule-dosage-notes",
  isActive: "schedule-is-active",
};

// 2.1.7.2 Cập nhật lịch chăm sóc mới (CareSchedule). Form chỉ mount khi mở nên tự reset sau khi đóng.
export default function UpdateCareScheduleModal({
  open,
  ...props
}: UpdateCareScheduleModalProps) {
  if (!open) return null;
  return <CareScheduleDialog {...props} />;
}

function CareScheduleDialog({
  plantName,
  suggestion,
  onClose,
  onSubmit,
}: Omit<UpdateCareScheduleModalProps, "open">) {
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [today] = useState(() => toDateInputValue(new Date()));
  const [values, setValues] = useState<CareScheduleFormValues>(() => ({
    intervalDay: suggestion.suggestedIntervalDay,
    reminderTime: suggestion.reminderTime,
    nextDueDate: toDateInputValue(addDays(new Date(), suggestion.nextDueInDays)),
    dosageNotes: suggestion.dosageNotes,
    isActive: true,
  }));
  const [errors, setErrors] = useState<FormErrors<CareScheduleFormValues>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  const setField = <K extends keyof CareScheduleFormValues>(
    key: K,
    value: CareScheduleFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateCareSchedule(values);
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) {
      focusFirstInvalidField(nextErrors, FIELD_IDS);
      return;
    }

    setSubmitting(true);
    setSubmitError(undefined);
    try {
      await onSubmit({ ...values, dosageNotes: values.dosageNotes.trim() });
    } catch {
      setSubmitError("Không thể cập nhật lịch. Vui lòng thử lại.");
      setSubmitting(false);
      return;
    }
    onClose();
  };

  return (
    <ModalShell
      title="Cập nhật lịch chăm sóc mới"
      subtitle={`Điều chỉnh lịch tưới theo đề xuất can thiệp cho ${plantName}`}
      icon={calendarCheckIcon}
      widthClassName="sm:max-w-[680px]"
      initialFocusRef={firstFieldRef}
      closeDisabled={submitting}
      onClose={onClose}
      onSubmit={handleSubmit}
      footer={
        <ModalActions
          submitLabel="Cập nhật lịch"
          submitting={submitting}
          onCancel={onClose}
        />
      }
    >
      <div className="flex items-start gap-3 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3.5">
        <img src={bulbIcon} alt="" aria-hidden="true" className="shrink-0" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-[13px] font-semibold text-[#78350f]">
            Gợi ý từ PlantCare
          </p>
          <p className="text-[12.5px] leading-[19px] text-[#1f4d3a]">
            {suggestion.message}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-xl border border-[#d2e6dc] bg-[#f6fcf8] px-3.5 py-2.5">
          <span className="text-xs text-[#4e6b5f]">Lịch hiện tại</span>
          <span className="text-[15px] font-semibold text-[#0b3d2c]">
            {formatIntervalDay(suggestion.currentIntervalDay)}
          </span>
        </div>
        <img src={arrowRightIcon} alt="" aria-hidden="true" className="shrink-0" />
        <div
          aria-live="polite"
          className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-xl border border-[#b9e6cb] bg-[#dcf5e5] px-3.5 py-2.5"
        >
          <span className="text-xs text-[#4e6b5f]">Lịch mới</span>
          <span className="text-[15px] font-semibold text-[#064e3b]">
            {formatIntervalDay(values.intervalDay)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id={FIELD_IDS.intervalDay}
          label="Chu kỳ lặp lại"
          error={errors.intervalDay}
        >
          <NumberStepper
            ref={firstFieldRef}
            id={FIELD_IDS.intervalDay}
            value={values.intervalDay}
            min={INTERVAL_DAY_MIN}
            max={INTERVAL_DAY_MAX}
            unit="ngày"
            stepLabel="chu kỳ"
            error={errors.intervalDay}
            onChange={(days) => setField("intervalDay", days)}
          />
        </FormField>

        <FormField
          id={FIELD_IDS.reminderTime}
          label="Giờ nhắc"
          error={errors.reminderTime}
        >
          <div className="relative">
            <input
              id={FIELD_IDS.reminderTime}
              type="time"
              value={values.reminderTime}
              onChange={(event) => setField("reminderTime", event.target.value)}
              {...getFieldAria(FIELD_IDS.reminderTime, errors.reminderTime)}
              className={`${FORM_CONTROL_CLASS} ${PICKER_INPUT_CLASS} h-11 ${getFormControlBorder(Boolean(errors.reminderTime))}`}
            />
            <img src={clockIcon} alt="" aria-hidden="true" className={FIELD_ICON_CLASS} />
          </div>
        </FormField>
      </div>

      <FormField
        id={FIELD_IDS.nextDueDate}
        label="Ngày đến hạn kế tiếp"
        error={errors.nextDueDate}
      >
        <div className="relative">
          <input
            id={FIELD_IDS.nextDueDate}
            type="date"
            min={today}
            value={values.nextDueDate}
            onChange={(event) => setField("nextDueDate", event.target.value)}
            {...getFieldAria(FIELD_IDS.nextDueDate, errors.nextDueDate)}
            className={`${FORM_CONTROL_CLASS} ${PICKER_INPUT_CLASS} h-11 ${getFormControlBorder(Boolean(errors.nextDueDate))}`}
          />
          <img src={calendarIcon} alt="" aria-hidden="true" className={FIELD_ICON_CLASS} />
        </div>
      </FormField>

      <FormField
        id={FIELD_IDS.dosageNotes}
        label="Liều lượng / ghi chú"
        error={errors.dosageNotes}
        count={{
          current: values.dosageNotes.length,
          max: DOSAGE_NOTES_MAX_LENGTH,
        }}
      >
        <textarea
          id={FIELD_IDS.dosageNotes}
          value={values.dosageNotes}
          onChange={(event) => setField("dosageNotes", event.target.value)}
          {...getFieldAria(FIELD_IDS.dosageNotes, errors.dosageNotes)}
          className={`${FORM_CONTROL_CLASS} h-[88px] resize-none py-3 leading-[21px] ${getFormControlBorder(Boolean(errors.dosageNotes))}`}
        />
      </FormField>

      <ToggleSwitch
        label="Bật nhắc lịch"
        description="Gửi thông báo đúng giờ vào mỗi ngày đến hạn"
        checked={values.isActive}
        onChange={(checked) => setField("isActive", checked)}
      />

      {submitError && (
        <p role="alert" className="text-[13px] font-semibold text-[#b91c1c]">
          {submitError}
        </p>
      )}
    </ModalShell>
  );
}
