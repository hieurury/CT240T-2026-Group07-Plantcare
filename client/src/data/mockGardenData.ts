import type {
  GardenPlantItem,
  CareTaskItem,
  GardenStats,
  AiDiagnosisAlert,
  GardenEnvironment,
  PlantAssistantTip,
  DiaryDateGroup,
  Diary30DaysStats,
} from '../types/garden';

import monsteraImg from '../assets/plant-guide/monstera.jpg';
import snakePlantImg from '../assets/plant-guide/snake-plant.jpg';
import zzPlantImg from '../assets/plant-guide/zz-plant.jpg';
import cercosporaImg from '../assets/plant-guide/cercospora-leaf-spot.jpg';
import philodendronImg from '../assets/plant-guide/philodendron.jpg';

export const mockGardenStats: GardenStats = {
  totalPlants: 12,
  totalSubtypesLabel: '4 phân loài trong nhà',
  healthyCount: 9,
  healthyRateLabel: 'Tỷ lệ 75% đạt chuẩn',
  attentionCount: 2,
  attentionNote: 'Cần điều chỉnh độ ẩm',
  infectedCount: 1,
  infectedNote: 'Cần cách ly & điều trị',
};

export const mockTodayTasks: CareTaskItem[] = [
  {
    id: 'task-1',
    type: 'water',
    title: 'Tưới nước',
    plantName: 'Cây Monstera Deliciosa',
    time: '08:00',
    location: 'Phòng khách',
    completed: true,
  },
  {
    id: 'task-2',
    type: 'fertilizer',
    title: 'Bón phân NPK hữu cơ',
    plantName: 'Cây Kim Tiền',
    time: '10:30',
    location: 'Ban công',
    completed: false,
  },
  {
    id: 'task-3',
    type: 'prune',
    title: 'Cắt tỉa cành lá vàng',
    plantName: 'Cây Trầu Bà Đế Vương',
    time: '16:00',
    location: 'Bàn làm việc',
    completed: false,
  },
  {
    id: 'task-4',
    type: 'sunlight',
    title: 'Phơi nắng sớm',
    plantName: 'Cây Sen Đá Ngọc Bích',
    time: '07:30',
    location: 'Cửa sổ',
    completed: true,
  },
];

export const mockGardenPlants: GardenPlantItem[] = [
  {
    id: 'plant-1',
    name: 'Monstera Deliciosa',
    scientificName: 'Trầu bà lá xẻ Nam Mỹ',
    category: 'indoor',
    categoryLabel: 'Trong nhà',
    location: 'Phòng khách',
    imageUrl: monsteraImg,
    healthStatus: 'healthy',
    healthPercent: 95,
    healthBadgeLabel: 'Khoẻ mạnh 95%',
    growthScore: 95,
    nextActionType: 'water',
    nextActionLabel: 'Tưới kế tiếp: 3 ngày nữa',
    age: '1 năm 4 tháng',
    leafCount: '8 lá lớn',
    aiHealthScore: 96,
    soilMoisture: 'Đủ ẩm (65%)',
    leafStatus: 'Tốt (Bóng mượt)',
  },
  {
    id: 'plant-2',
    name: 'Cây Lưỡi Hổ',
    scientificName: 'Sansevieria Trifasciata',
    category: 'indoor',
    categoryLabel: 'Trong nhà',
    location: 'Phòng ngủ',
    imageUrl: snakePlantImg,
    healthStatus: 'healthy',
    healthPercent: 90,
    healthBadgeLabel: 'Khoẻ mạnh 90%',
    growthScore: 90,
    nextActionType: 'water',
    nextActionLabel: 'Tưới kế tiếp: 7 ngày nữa',
    age: '8 tháng',
    leafCount: '12 lá đứng',
    aiHealthScore: 90,
    soilMoisture: 'Khô ráo (30%)',
    leafStatus: 'Dày, cứng cáp',
  },
  {
    id: 'plant-3',
    name: 'Cây Kim Tiền',
    scientificName: 'Zamioculcas zamiifolia',
    category: 'balcony',
    categoryLabel: 'Cây ban công',
    location: 'Ban công',
    imageUrl: zzPlantImg,
    healthStatus: 'attention',
    healthPercent: 72,
    healthBadgeLabel: 'Cần chú ý 72%',
    growthScore: 72,
    nextActionType: 'fertilize',
    nextActionLabel: 'Hôm nay: Cần bón phân',
    age: '11 tháng',
    leafCount: '16 nhánh',
    aiHealthScore: 72,
    soilMoisture: 'Hơi khô (40%)',
    leafStatus: 'Màu nhạt dần',
  },
  {
    id: 'plant-4',
    name: 'Cây Lan Ý',
    scientificName: 'Spathiphyllum wallisii',
    diseaseName: 'Bệnh Đốm Lá (Cercospora)',
    category: 'indoor',
    categoryLabel: 'Trong nhà',
    location: 'Bàn làm việc',
    imageUrl: cercosporaImg,
    healthStatus: 'infected',
    healthPercent: 45,
    healthBadgeLabel: 'Nhiễm bệnh 45%',
    growthScore: 45,
    nextActionType: 'treatment',
    nextActionLabel: 'Cần xịt thuốc trị nấm',
    treatmentLink: '/plant-guide',
    age: '6 tháng',
    leafCount: '6 lá',
    aiHealthScore: 45,
    soilMoisture: 'Ẩm ướt (85%)',
    leafStatus: 'Đốm nâu quầng vàng',
  },
];

export const mockAiAlert: AiDiagnosisAlert = {
  id: 'alert-1',
  plantName: 'Cây Lan Ý (Phòng làm việc)',
  location: 'Phòng làm việc',
  diseaseName: 'Bệnh Đốm Lá',
  timeAgo: '10 phút trước',
  confidenceScore: 92,
  description:
    'Phát hiện vết tổn thương hoại tử dạng đốm nâu có quầng vàng đặc trưng của nấm Cercospora. Đề xuất can thiệp sớm để tránh lây nhiễm sang cây lân cận.',
  treatmentProtocolLabel: 'Xem phác đồ điều trị chi tiết',
  historyCount: 3,
  thumbnailUrl: cercosporaImg,
};

export const mockEnvironmentSensors: GardenEnvironment = {
  temperature: '28°C',
  tempStatus: 'Lý tưởng',
  humidity: '75%',
  humidityStatus: 'Chuẩn nhiệt đới',
  light: 'Tán xạ cao',
  lightLux: 'Khoảng 12.000 Lux',
  wind: '0.8 m/s',
  windStatus: 'Thông thoáng',
  weatherAdvice:
    'Thời tiết hôm nay nắng nhẹ và độ ẩm cao, rất thích hợp để phơi quang hợp cho dòng trầu bà và xương rồng.',
};

export const mockAssistantTip: PlantAssistantTip = {
  title: 'Trợ lý thực vật PlantCare',
  subtitle: 'Tự động hoá tưới theo mùa',
  content:
    'Mùa nồm ẩm tại miền Bắc đang bắt đầu, hãy giảm 30% lượng nước tưới gốc cho chậu gốm để ngăn ngừa thối rễ sinh học.',
  linkText: 'Đọc cẩm nang mùa mưa ẩm',
  linkUrl: '/plant-guide',
};

export const mockDiaryDateGroups: DiaryDateGroup[] = [
  {
    id: 'group-today',
    dateKey: '2026-10-16',
    dateTitle: 'Hôm nay - Thứ Sáu, 16/10/2026',
    badgeLabel: '2 hoạt động hoàn thành',
    badgeType: 'default',
    items: [
      {
        id: 'diary-item-1',
        type: 'water',
        typeLabel: 'Tưới nước',
        time: '08:00 Sáng',
        statusLabel: 'Đã hoàn thành',
        statusType: 'completed',
        plantName: 'Monstera Deliciosa',
        scientificName: 'Trầu bà lá xẻ Nam Mỹ',
        description:
          'Đã tưới 350ml nước sạch khử Clo, phun ẩm nhẹ toàn bộ mặt dưới phiến lá. Độ ẩm đất sau tưới đạt mức lý tưởng 68%.',
        location: 'Ban công Đông Nam',
        thumbnailUrl: monsteraImg,
      },
      {
        id: 'diary-item-2',
        type: 'fertilizer',
        typeLabel: 'Bón phân',
        time: '10:00 Sáng',
        statusLabel: 'Đã hoàn thành',
        statusType: 'completed',
        plantName: 'Cây Kim Tiền',
        scientificName: 'Zamioculcas zamiifolia',
        description:
          'Đã bón phân NPK hữu cơ vi sinh 20 - 20 - 20 quanh tán gốc, xới nhẹ lớp đất mặt tránh làm tổn thương củ trữ nước.',
        location: 'Bàn làm việc phòng khách',
        thumbnailUrl: zzPlantImg,
      },
    ],
  },
  {
    id: 'group-yesterday',
    dateKey: '2026-10-15',
    dateTitle: 'Hôm qua - Thứ Năm, 15/10/2026',
    badgeLabel: '1 hoạt động',
    badgeType: 'default',
    items: [
      {
        id: 'diary-item-3',
        type: 'prune',
        typeLabel: 'Cắt tỉa cành lá',
        time: '15:30 Chiều',
        statusLabel: 'Đã hoàn thành',
        statusType: 'completed',
        plantName: 'Cây Trầu Bà Đế Vương',
        scientificName: 'Philodendron Imperial',
        description:
          'Loại bỏ 3 lá vàng ở tầng gốc già cỗi, tỉa bớt rễ gió thừa. Khử trùng kéo chuyên dụng bằng cồn y tế 70 độ để ngăn ngừa lây lan vi khuẩn.',
        location: 'Kệ sách phòng làm việc',
        thumbnailUrl: philodendronImg,
      },
    ],
  },
  {
    id: 'group-wednesday',
    dateKey: '2026-10-14',
    dateTitle: 'Thứ Tư, 14/10/2026',
    badgeLabel: '1 điều trị sâu bệnh',
    badgeType: 'danger',
    items: [
      {
        id: 'diary-item-4',
        type: 'fungus',
        typeLabel: 'Xịt thuốc nấm sinh học',
        time: '09:15 Sáng',
        statusLabel: 'Cần theo dõi thêm',
        statusType: 'warning',
        isAiSuggested: true,
        plantName: 'Cây Lan Ý',
        scientificName: 'Spathiphyllum wallisii',
        description:
          'Phun chế phẩm nano bạc diệt nấm đốm lá Cercospora liều nhẹ (15ml hòa 1 lít nước). Đã cách ly chậu khỏi cụm cây râm mát 48 giờ để tránh lây chéo.',
        location: 'Khu cách ly hiên sau',
        isQuarantine: true,
        thumbnailUrl: cercosporaImg,
      },
    ],
  },
];

export const mockDiary30DaysStats: Diary30DaysStats = {
  waterCount: 14,
  fertilizerCount: 4,
  pruneCount: 2,
  aiCheckCount: 4,
};

