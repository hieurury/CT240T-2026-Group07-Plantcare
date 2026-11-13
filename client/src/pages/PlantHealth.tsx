import { useSearchParams } from "react-router-dom";
import PlantHealthPanel from "../components/users/plant-health/PlantHealthPanel";

const parsePlantId = (raw: string | null): number | null => {
  if (!raw) return null;
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : null;
};

// Trang bọc mỏng để xem riêng hạng mục 2.1.7; trang Vườn cây của tôi dùng
// <PlantHealthPanel /> trong tab "Đánh giá sức khỏe".
// Chọn cây bằng ?plantId=; nếu thiếu thì lấy cây đầu tiên trong GET /user-plants/my-plants.
export default function PlantHealth() {
  const [searchParams] = useSearchParams();
  const plantId = parsePlantId(searchParams.get("plantId"));

  return (
    <main className="plant-health bg-[#e3f2e9]">
      <div className="mx-auto w-full max-w-[1284px] px-4 pt-[26px] pb-11 sm:px-[34px]">
        {/* key: đổi cây thì mount lại để state tải dữ liệu tự reset */}
        <PlantHealthPanel key={plantId ?? "first"} plantId={plantId} />
      </div>
    </main>
  );
}
