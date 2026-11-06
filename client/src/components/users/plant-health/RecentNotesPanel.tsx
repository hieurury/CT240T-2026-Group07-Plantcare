import type { DiaryNoteItem } from "../../../types/plantHealth";

interface RecentNotesPanelProps {
  notes: DiaryNoteItem[];
}

/** "2026-11-06" -> "06/11/2026"; giữ nguyên nếu không đúng dạng yyyy-MM-dd */
const formatNoteDate = (iso: string): string => {
  const [year, month, day] = iso.split("-");
  return year && month && day ? `${day}/${month}/${year}` : iso;
};

// Khối "Ghi chú nhật ký gần đây" của tab Đánh giá sức khỏe: sau khi lưu ghi chú mới
// (dữ liệu được tải lại) ghi chú xuất hiện ở đầu danh sách.
export default function RecentNotesPanel({ notes }: RecentNotesPanelProps) {
  return (
    <section
      aria-label="Ghi chú nhật ký gần đây"
      className="rounded-2xl border border-[#d2e6dc] bg-white p-5 sm:p-8"
    >
      <h3 className="text-base font-semibold leading-[24.8px] text-[#064e3b]">
        Ghi chú nhật ký gần đây
      </h3>

      {notes.length === 0 ? (
        <p className="mt-2 text-[12.5px] leading-5 text-[#3f5048]">
          Chưa có ghi chú nào. Bấm "Thêm ghi chú nhật ký" để ghi lại tình trạng của cây.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {notes.map((note) => (
            <li
              key={note.id}
              className="flex items-start gap-3 rounded-md border border-[#d2e6dc] bg-[#f6fcf8] p-3.5"
            >
              {note.imageUrl && (
                <img
                  src={note.imageUrl}
                  alt="Ảnh đính kèm ghi chú"
                  className="size-14 shrink-0 rounded-lg object-cover"
                />
              )}
              <div className="min-w-0">
                <p className="text-[11.5px] font-semibold leading-[17.83px] text-[#0b3d2c]">
                  {formatNoteDate(note.performedAt)}
                </p>
                <p className="mt-0.5 whitespace-pre-line break-words text-[12.5px] leading-5 text-[#2f3e37]">
                  {note.note || "(Không có ghi chú)"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
