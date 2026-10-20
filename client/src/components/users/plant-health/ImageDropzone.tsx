import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import uploadIcon from "../../../assets/plant-health/modal-upload.svg";
import closeIcon from "../../../assets/plant-health/modal-close.svg";
import {
  NOTE_IMAGE_ACCEPTED_TYPES,
  NOTE_IMAGE_MAX_BYTES,
} from "../../../constants/plantHealth";
import { formatFileSize, getFieldAria } from "../../../utils/plantHealth";

interface ImageDropzoneProps {
  id: string;
  file: File | null;
  /** Nhận file người dùng chọn hoặc kéo thả; việc kiểm tra do component cha làm */
  onSelect: (file: File) => void;
  onRemove: () => void;
  error?: string;
}

export default function ImageDropzone({
  id,
  file,
  onSelect,
  onRemove,
  error,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(
    null,
  );

  // Đọc ảnh thành data URL để xem trước (không cần thu hồi object URL).
  useEffect(() => {
    if (!file) return;
    let active = true;
    const reader = new FileReader();
    reader.onload = () => {
      if (active && typeof reader.result === "string") {
        setPreview({ file, url: reader.result });
      }
    };
    reader.readAsDataURL(file);
    return () => {
      active = false;
      reader.abort();
    };
  }, [file]);

  const previewUrl = preview && preview.file === file ? preview.url : null;

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (selected) onSelect(selected);
    // Cho phép chọn lại đúng file vừa chọn.
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragging(true);
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped) onSelect(dropped);
  };

  const borderClass = error
    ? "border-[#dc2626]"
    : dragging
      ? "border-[#10b981] bg-[#ecfdf5]"
      : "border-[#9fb3a9]";

  return (
    <div className="image-dropzone">
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={NOTE_IMAGE_ACCEPTED_TYPES.join(",")}
        tabIndex={-1}
        className="sr-only"
        onChange={handleInputChange}
      />

      {file ? (
        <div className="flex items-center gap-3 rounded-[14px] border border-[#d2e6dc] bg-[#f6fcf8] p-3">
          <div className="size-16 shrink-0 overflow-hidden rounded-lg border border-[#dce3dd] bg-[#e2f2e8]">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Xem trước ảnh đính kèm"
                className="size-full object-cover"
              />
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-[13px] font-semibold text-[#0b3d2c]">
              {file.name}
            </span>
            <span className="text-xs text-[#4e6b5f]">
              {formatFileSize(file.size)}
            </span>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Xóa ảnh ${file.name}`}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#d2e6dc] bg-white px-3 text-[13px] font-semibold text-[#064e3b] transition-colors hover:bg-[#ecfdf5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981]"
          >
            <img src={closeIcon} alt="" aria-hidden="true" />
            Xóa ảnh
          </button>
        </div>
      ) : (
        <button
          id={`${id}-button`}
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          {...getFieldAria(id, error)}
          className={`flex w-full flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed bg-[#f6fcf8] px-4 py-[18px] text-center transition-colors hover:border-[#10b981] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981] ${borderClass}`}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-[#e2f2e8]">
            <img src={uploadIcon} alt="" aria-hidden="true" />
          </span>
          <span className="text-[13px] text-[#1f4d3a]">
            Kéo thả ảnh vào đây hoặc{" "}
            <span className="font-semibold text-[#047857]">bấm để chọn</span>
          </span>
          <span className="text-xs text-[#4e6b5f]">
            PNG, JPG · tối đa {formatFileSize(NOTE_IMAGE_MAX_BYTES)}
          </span>
        </button>
      )}
    </div>
  );
}
