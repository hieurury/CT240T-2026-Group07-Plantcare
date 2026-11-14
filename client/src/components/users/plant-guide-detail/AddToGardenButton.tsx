import { Link } from "react-router-dom";
import checkDarkIcon from "../../../assets/plant-guide/detail/check-dark.svg";
import plusIcon from "../../../assets/plant-guide/detail/plus.svg";
import { MY_GARDEN_PATH } from "../../../constants/plantGuide";
import useAddToGarden from "../../../hooks/useAddToGarden";
import type { CareGuideCard } from "../../../types/plantGuide";

interface AddToGardenButtonProps {
  item: CareGuideCard;
}

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 rounded-xl px-[18px] py-2.5 text-[15px] font-semibold leading-5 transition-colors";
const DARK_CLASSES = "bg-[#064e3b] text-white hover:bg-[#0b3d2c]";

/** Nút "Thêm vào vườn của tôi": chỉ dùng cho bài cây (cẩm nang chăm sóc), không dùng cho bệnh. */
export default function AddToGardenButton({ item }: AddToGardenButtonProps) {
  const { status, message, addToGarden } = useAddToGarden(item);
  const isDone = status === "added" || status === "exists";
  const isAdding = status === "adding";

  return (
    <div className="add-to-garden flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        {isDone ? (
          <>
            <span
              role="status"
              className={`${BASE_CLASSES} border border-[#b9e6cb] bg-[#dcf5e5] text-[#064e3b]`}
            >
              <img src={checkDarkIcon} alt="" aria-hidden="true" className="shrink-0" />
              {status === "added" ? "Đã thêm vào vườn của bạn" : "Cây đã có trong vườn của bạn"}
            </span>
            <Link to={MY_GARDEN_PATH} className={`${BASE_CLASSES} ${DARK_CLASSES}`}>
              Xem vườn cây của tôi
            </Link>
          </>
        ) : (
          <button
            type="button"
            onClick={addToGarden}
            disabled={isAdding}
            aria-busy={isAdding}
            className={`${BASE_CLASSES} ${DARK_CLASSES} cursor-pointer disabled:cursor-wait disabled:opacity-70`}
          >
            <img src={plusIcon} alt="" aria-hidden="true" className="shrink-0" />
            {isAdding ? "Đang thêm vào vườn…" : "Thêm vào vườn của tôi"}
          </button>
        )}
      </div>

      {status === "error" && (
        <p role="alert" className="text-[13px] font-medium text-[#b91c1c]">
          {message}
        </p>
      )}
    </div>
  );
}
