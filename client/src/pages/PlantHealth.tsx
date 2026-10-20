import PlantHealthAssessment from "../components/users/plant-health/PlantHealthAssessment";
import { PLANT_HEALTH_MOCK } from "../data/plantHealthMock";
import type {
  CareScheduleFormValues,
  DiaryNoteFormValues,
} from "../types/plantHealth";
import {
  formatFileSize,
  toCareLogFormData,
  toCareScheduleRequest,
} from "../utils/plantHealth";

// Giả lập độ trễ mạng để thấy trạng thái "Đang lưu...".
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Liệt kê các entry của FormData để log (file in tên và dung lượng).
const describeFormData = (formData: FormData) =>
  Array.from(formData.entries(), ([name, value]) => ({
    name,
    value:
      typeof value === "string"
        ? value
        : `${value.name} (${formatFileSize(value.size)})`,
  }));

// TODO: thay bằng service trong src/services/: POST /care-logs multipart;
// tên field ảnh `imageFile` chờ BE xác nhận.
const submitDiaryNoteMock = async (values: DiaryNoteFormValues) => {
  // Modal đã validate nên careScheduleId luôn có giá trị ở đây.
  if (values.careScheduleId === null) {
    throw new Error("Thiếu careScheduleId");
  }
  const formData = toCareLogFormData(values, values.careScheduleId);
  await wait(600);
  console.info(
    "[PlantHealth] POST /care-logs multipart (mock)",
    describeFormData(formData),
  );
};

// TODO: thay bằng service trong src/services/: PUT /care-schedule/{id} với payload CareScheduleRequest.
const submitCareScheduleMock = async (
  values: CareScheduleFormValues,
  scheduleId: number,
) => {
  await wait(600);
  console.info(
    `[PlantHealth] PUT /care-schedule/${scheduleId} (mock)`,
    toCareScheduleRequest(values, PLANT_HEALTH_MOCK.plantId),
  );
};

// Trang bọc mỏng để xem riêng hạng mục 2.1.7; trang Vườn cây của tôi sẽ
// dùng trực tiếp <PlantHealthAssessment /> trong tab "Đánh giá sức khỏe".
// TODO: thay PLANT_HEALTH_MOCK bằng dữ liệu từ service trong src/services/
// (careSchedules lấy từ GET /care-schedule?plantId=).
export default function PlantHealth() {
  return (
    <main className="plant-health bg-[#e3f2e9]">
      <div className="mx-auto w-full max-w-[1284px] px-4 pt-[26px] pb-11 sm:px-[34px]">
        <PlantHealthAssessment
          data={PLANT_HEALTH_MOCK}
          onSubmitNote={submitDiaryNoteMock}
          onSubmitSchedule={submitCareScheduleMock}
        />
      </div>
    </main>
  );
}
