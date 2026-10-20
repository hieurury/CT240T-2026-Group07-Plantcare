import roseImage from "../assets/plant-health/plant-rose-04.jpg";
import type { ChartPoint, PlantHealthData } from "../types/plantHealth";

// Dữ liệu giả cho hạng mục Đánh giá sức khỏe cây trồng (2.1.7).
// TODO: thay bằng dữ liệu từ API (src/services/) khi backend sẵn sàng.

// 14 ngày gần nhất, đọc từ biểu đồ cột trong Figma (node 21:8060).
// waterMl = 0 nghĩa là ngày đó không tưới (Figma không vẽ cột xanh lá).
const CHART_POINTS: ChartPoint[] = [
  { label: "1", waterMl: 225, moisture: 60 },
  { label: "2", waterMl: 0, moisture: 55 },
  { label: "3", waterMl: 300, moisture: 68 },
  { label: "4", waterMl: 0, moisture: 58 },
  { label: "5", waterMl: 350, moisture: 72 },
  { label: "6", waterMl: 0, moisture: 62 },
  { label: "7", waterMl: 325, moisture: 68 },
  { label: "8", waterMl: 0, moisture: 70 },
  { label: "9", waterMl: 360, moisture: 74 },
  { label: "10", waterMl: 400, moisture: 85 },
  { label: "11", waterMl: 0, moisture: 86 },
  { label: "12", waterMl: 0, moisture: 88 },
  { label: "13", waterMl: 0, moisture: 85 },
  { label: "Nay", waterMl: 0, moisture: 78 },
];

export const PLANT_HEALTH_MOCK: PlantHealthData = {
  plantId: 4,
  status: "MONITORING",
  plant: {
    code: "#ROSE-04",
    name: "Hoa hồng leo ban công",
    scientificName: "Rosa sp. (Heritage Climber)",
    imageUrl: roseImage,
    imageAlt: "Chậu hoa hồng leo đang nở hoa ngoài ban công",
    verified: true,
    info: [
      { icon: "sun", text: "Ban công hướng Đông (Nắng 4.5h/ngày)" },
      { icon: "age", text: "Tuổi cây: 6 tháng tuổi (Đang đâm chồi ngọn)" },
      {
        icon: "soil",
        text: "Giá thể: Đất thịt trộn xơ dừa, perlite & trùn quế",
      },
    ],
  },
  score: {
    value: 72,
    max: 100,
    changeFromLastWeek: -4,
  },
  aiSummary: {
    text: "“Cây đang trong giai đoạn sinh trưởng ngọn tốt, tuy nhiên hệ vi sinh vùng rễ có dấu hiệu ngột ngạt và lác đác đốm vàng do ẩm độ kéo dài. Cần điều chỉnh lượng nước tưới ngay tuần này.”",
    scannedAgo: "2 giờ trước",
  },
  metrics: [
    {
      id: "leaf",
      label: "Tình trạng lá",
      icon: "leaf",
      value: 70,
      status: "watch",
      description:
        "Có dấu hiệu đốm vàng ở tán lá tầng dưới, bề mặt lá non vẫn bóng mịn.",
    },
    {
      id: "watering",
      label: "Tần suất tưới",
      icon: "water",
      value: 60,
      status: "warning",
      description:
        "Đang tưới quá dày (1.5 ngày/lần), độ ẩm đáy chậu chưa kịp rút hết.",
    },
    {
      id: "nutrition",
      label: "Dinh dưỡng & Bón",
      icon: "nutrition",
      value: 85,
      status: "good",
      description:
        "Bón phân trùn quế đều đặn 2 tuần/lần, đủ lượng đạm hữu cơ và vi lượng.",
    },
    {
      id: "disease-history",
      label: "Lịch sử bệnh",
      icon: "disease",
      value: 75,
      status: "stable",
      description:
        "Đã từng bị phấn trắng nhẹ tháng trước, đã kiểm soát hoàn toàn bằng neem oil.",
    },
    {
      id: "schedule",
      label: "Tuân thủ lịch",
      icon: "schedule",
      value: 90,
      status: "excellent",
      description:
        "8/9 tác vụ đã hoàn thành đúng hạn (tưới nước, tỉa chồi điếc, xới đất).",
    },
  ],
  chart: {
    points: CHART_POINTS,
    moistureThreshold: 80,
    waterScaleMaxMl: 500,
    caption:
      "Giai đoạn ngày 10-13 mưa rào kết hợp tưới dồn dập khiến đất bão hòa nước.",
  },
  soilStats: {
    drainage: "Chậm (Đáy chậu bí)",
    rootTemperature: "26.8°C (Tối ưu)",
  },
  alert: {
    title: "Cảnh báo rễ: Nguy cơ thiếu oxy vùng rễ non",
    description:
      "Nguy cơ úng rễ cục bộ do giá thể giữ ẩm cao trong mùa mưa ẩm. Rễ non có nguy cơ thiếu oxy, dẫn tới hiện tượng vàng lá lan rộng từ các tầng phía dưới lên trên.",
  },
  recommendations: [
    {
      id: "watering-interval",
      title: "Giãn cữ tưới sang 3-4 ngày/lần",
      description:
        "Chỉ bổ sung nước khi lớp đất bề mặt sâu 2 đốt ngón tay đã khô hoàn toàn. Hãy để chậu nghỉ ngơi để rễ hô hấp.",
      priority: "high",
    },
    {
      id: "aerate-soil",
      title: "Xới nhẹ mặt chậu thoát khí",
      description:
        "Dùng cào mini làm tơi 2cm mặt trên, tránh tác động sâu vào gốc làm đứt rễ mao dẫn. Giúp bốc hơi ẩm ứ đọng.",
      priority: "today",
    },
    {
      id: "watch-canopy",
      title: "Theo dõi tán lá trong 3 ngày tới",
      description:
        "Nếu đốm nâu chuyển sang đen kèm rụng lá, bấm chụp lại ảnh để phát hiện nấm Phytophthora hoặc tuyến trùng kịp thời.",
      priority: "watch",
    },
  ],
  // Lịch chăm sóc của cây (rút gọn từ GET /care-schedule?plantId=4).
  careSchedules: [
    {
      id: 12,
      intervalDay: 2,
      reminderTime: "07:30",
      dosageNotes:
        "Tưới khoảng 300ml khi lớp đất bề mặt sâu 2 đốt ngón tay đã khô hoàn toàn.",
    },
    {
      id: 13,
      intervalDay: 14,
      reminderTime: "17:00",
      dosageNotes: "Bón 2 thìa phân trùn quế quanh gốc, tưới ẩm nhẹ sau khi bón.",
    },
    {
      id: 14,
      intervalDay: 7,
      reminderTime: "06:30",
      dosageNotes: "Xới nhẹ 2cm mặt chậu, kiểm tra rễ non và lá tầng dưới.",
    },
  ],
  // Gợi ý cho modal "Cập nhật lịch chăm sóc mới" (2.1.7.2), cập nhật lịch id 12.
  scheduleSuggestion: {
    scheduleId: 12,
    currentIntervalDay: 2,
    suggestedIntervalDay: 4,
    message:
      "Giãn cữ tưới sang 3-4 ngày/lần để rễ có thời gian hô hấp, tránh úng rễ cục bộ.",
    reminderTime: "07:30",
    nextDueInDays: 3,
    dosageNotes:
      "Tưới khoảng 300ml khi lớp đất bề mặt sâu 2 đốt ngón tay đã khô hoàn toàn.",
  },
};
