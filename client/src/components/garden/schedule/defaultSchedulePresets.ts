import type {
  AIDiagnosisHistoryItemDTO,
  PlantDTO,
  PlantTypeDTO,
} from '../../../services/gardenService';

export type CareActionCategory = 'water' | 'fertilizer' | 'prune' | 'general';

export interface DefaultScheduleTemplate {
  id: string;
  title: string;
  actionType: CareActionCategory;
  intervalDay: number;
  reminderTime: string;
  dosageNotes: string;
  badge?: string;
}

export interface DefaultSchedulePresetGroup {
  id: string;
  name: string;
  subtitle: string;
  category: 'plant' | 'group' | 'disease';
  cropCode?: string;
  pathogenType?: string;
  severityLevel?: string;
  affectedCropCodes?: string[];
  schedules: DefaultScheduleTemplate[];
}

export interface DiseaseReferenceItem {
  id?: number;
  diseaseCode: string;
  commonName?: string | null;
  scientificName?: string | null;
  pathogenType?: string | null;
  severityLevel?: string;
  treatmentProtocol?: string | null;
  detail?: Record<string, unknown> | null;
}

export interface RecommendedPresetsResult {
  matchedCropCode?: string;
  matchedPlantTypePresetId?: string;
  matchedGroupPresetId: string;
  matchedDiseasePresetId?: string;
  suggestedTab: 'plant' | 'group' | 'disease';
}

const ACTION_TYPE_LABELS: Record<CareActionCategory, string> = {
  water: 'Tưới nước',
  fertilizer: 'Dinh dưỡng',
  prune: 'Cắt tỉa',
  general: 'Phòng & Trị bệnh',
};

export const getActionTypeLabel = (type: CareActionCategory): string => ACTION_TYPE_LABELS[type];

export const normalizeActionType = (actionType?: string): CareActionCategory => {
  switch (actionType) {
    case 'water':
    case 'fertilizer':
    case 'prune':
      return actionType;
    case 'treatment':
    case 'general':
      return 'general';
    default:
      return 'general';
  }
};

/**
 * Suy luận loại công việc chăm sóc từ dosageNotes (ưu tiên tiền tố chuẩn [Tưới nước], [Dinh dưỡng], ...)
 * để hiển thị đúng icon và nhãn mà không cần thêm bảng hoặc cột mới ở CSDL.
 */
export const inferCareTaskType = (
  dosageNotes?: string | null
): { type: CareActionCategory; typeLabel: string } => {
  const raw = (dosageNotes ?? '').trim();
  if (!raw) {
    return { type: 'water', typeLabel: 'Tưới nước' };
  }

  const lower = raw.toLowerCase();

  if (lower.startsWith('[tưới nước]') || lower.startsWith('[điều chỉnh tưới]')) {
    return { type: 'water', typeLabel: 'Tưới nước' };
  }
  if (lower.startsWith('[dinh dưỡng]') || lower.startsWith('[bón phân]')) {
    return { type: 'fertilizer', typeLabel: 'Dinh dưỡng' };
  }
  if (lower.startsWith('[cắt tỉa]')) {
    return { type: 'prune', typeLabel: 'Cắt tỉa' };
  }
  if (lower.startsWith('[vệ sinh cách ly]') || lower.startsWith('[vệ sinh]')) {
    return { type: 'prune', typeLabel: 'Vệ sinh & Tỉa' };
  }
  if (lower.startsWith('[điều trị bệnh]')) {
    return { type: 'general', typeLabel: 'Điều trị bệnh' };
  }
  if (lower.startsWith('[phòng bệnh]')) {
    return { type: 'general', typeLabel: 'Phòng bệnh' };
  }

  if (/(phun thuốc|đặc trị|điều trị|cách ly|sát khuẩn|chế phẩm|diệt nhện|rầy chổng cánh|bọ phấn|nấm|vi khuẩn|chitosan|nano)/.test(lower)) {
    return { type: 'general', typeLabel: 'Phòng & Trị bệnh' };
  }
  if (/(bón phân|bón thúc|bón lót|dinh dưỡng|npk|kali|canxi|lân|đạm|hữu cơ|phân trùn|vi sinh|lưu huỳnh)/.test(lower)) {
    return { type: 'fertilizer', typeLabel: 'Dinh dưỡng' };
  }
  if (/(cắt tỉa|tỉa cành|tỉa lá|bấm ngọn|vặt bỏ|buộc giàn|vun gốc|lau lá)/.test(lower)) {
    return { type: 'prune', typeLabel: 'Cắt tỉa' };
  }
  if (/(tưới|phun sương|nhỏ giọt|giữ ẩm)/.test(lower)) {
    return { type: 'water', typeLabel: 'Tưới nước' };
  }

  return { type: 'general', typeLabel: 'Chăm sóc' };
};

/** Lược bỏ tiền tố phân loại [Tưới nước], [Dinh dưỡng]... để hiển thị gọn trên thẻ lịch. */
export const stripActionPrefix = (dosageNotes?: string | null): string =>
  (dosageNotes ?? '').replace(/^\[[^\]]+\]\s*/, '').trim();

const normalizeText = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

const CROP_NAME_KEYWORDS: Array<{ cropCode: string; keywords: string[] }> = [
  { cropCode: 'TOMATO', keywords: ['ca chua', 'tomato'] },
  { cropCode: 'PEPPER', keywords: ['ot chuong', 'cay ot', 'pepper', 'ot'] },
  { cropCode: 'POTATO', keywords: ['khoai tay', 'potato'] },
  { cropCode: 'STRAWBERRY', keywords: ['dau tay', 'strawberry'] },
  { cropCode: 'CORN', keywords: ['ngo', 'bap', 'corn'] },
  { cropCode: 'GRAPE', keywords: ['nho', 'grape'] },
  { cropCode: 'APPLE', keywords: ['tao', 'apple'] },
  { cropCode: 'PEACH', keywords: ['dao', 'peach'] },
  { cropCode: 'CHERRY', keywords: ['anh dao', 'cherry'] },
  { cropCode: 'ORANGE', keywords: ['cam', 'chanh', 'quyt', 'buoi', 'orange', 'citrus'] },
  { cropCode: 'SQUASH', keywords: ['bi do', 'bi ngo', 'bi xanh', 'squash'] },
  { cropCode: 'SOYBEAN', keywords: ['dau nanh', 'dau tuong', 'soybean'] },
  { cropCode: 'BLUEBERRY', keywords: ['viet quat', 'blueberry'] },
  { cropCode: 'RASPBERRY', keywords: ['mam xoi', 'raspberry'] },
];

export const matchPlantToCropCode = (plantName?: string | null): string | undefined => {
  if (!plantName) return undefined;
  const norm = normalizeText(plantName);
  const ordered = [
    'CHERRY',
    'STRAWBERRY',
    'SOYBEAN',
    'BLUEBERRY',
    'RASPBERRY',
    'POTATO',
    'TOMATO',
    'PEPPER',
    'SQUASH',
    'ORANGE',
    'GRAPE',
    'APPLE',
    'CORN',
    'PEACH',
  ];
  for (const code of ordered) {
    const entry = CROP_NAME_KEYWORDS.find((item) => item.cropCode === code);
    if (!entry) continue;
    if (entry.keywords.some((kw) => norm.includes(kw))) {
      return code;
    }
  }
  return undefined;
};

/**
 * Chiều 1: Bộ lịch mặc định cho 14 loài cây trồng chuẩn của hệ thống (khớp wateringIntervalDay & payload).
 */
export const BUILTIN_PLANT_TYPE_META: Record<string, { name: string; subtitle: string }> = {
  TOMATO: { name: 'Cây Cà Chua', subtitle: 'Tưới 2 ngày/lần sáng sớm, tỉa nhánh phụ và ngừa nấm lá.' },
  PEPPER: { name: 'Cây Ớt / Ớt chuông', subtitle: 'Tưới 3 ngày/lần khi mặt đất se khô, tránh úng rễ.' },
  POTATO: { name: 'Cây Khoai tây', subtitle: 'Tưới 3 ngày/lần, vun gốc che củ và ngừa mốc sương.' },
  STRAWBERRY: { name: 'Cây Dâu tây', subtitle: 'Tưới nhẹ gốc 2 ngày/lần, kê lót quả tránh mốc xám.' },
  CORN: { name: 'Cây Ngô (Bắp)', subtitle: 'Tưới 3 ngày/lần, vun gốc chân kiềng và bón thúc Đạm-Kali.' },
  GRAPE: { name: 'Cây Nho', subtitle: 'Tưới sâu vùng rễ 4 ngày/lần, tỉa chồi và giữ giàn thoáng.' },
  APPLE: { name: 'Cây Táo', subtitle: 'Tưới sâu 4 ngày/lần, tỉa tán mở và dọn lá rụng ngừa nấm.' },
  PEACH: { name: 'Cây Đào', subtitle: 'Tưới vừa đủ 4 ngày/lần, chú trọng thoát nước rễ nhanh.' },
  CHERRY: { name: 'Cây Anh đào (Cherry)', subtitle: 'Tưới ổn định 3 ngày/lần tránh nứt quả, tỉa mở tán.' },
  ORANGE: { name: 'Cây Cam / Chanh / Quýt', subtitle: 'Tưới đều 3 ngày/lần, soi rầy chổng cánh trên đọt non.' },
  SQUASH: { name: 'Cây Bí / Bí đỏ', subtitle: 'Tưới gốc 2 ngày/lần sáng sớm, kê quả và ngừa phấn trắng.' },
  SOYBEAN: { name: 'Cây Đậu nành (Đậu tương)', subtitle: 'Tưới 3 ngày/lần, bổ sung lân kích thích nốt sần rễ.' },
  BLUEBERRY: { name: 'Cây Việt quất', subtitle: 'Tưới nước pH hơi chua 2 ngày/lần, duy trì đất pH 4.5-5.5.' },
  RASPBERRY: { name: 'Cây Mâm xôi', subtitle: 'Tưới sâu 3 ngày/lần, buộc giàn và cắt cành đã thu hoạch.' },
};

export const BUILTIN_PLANT_TYPE_SCHEDULES: Record<string, DefaultScheduleTemplate[]> = {
  TOMATO: [
    {
      id: 'tomato-water',
      title: 'Tưới nước tiêu chuẩn',
      actionType: 'water',
      intervalDay: 2,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Tưới đẫm gốc buổi sáng sớm (300-500ml), giữ ẩm đều tránh nứt và thối đít quả; không tưới lên lá chiều tối.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'tomato-fertilizer',
      title: 'Dinh dưỡng & Bón thúc',
      actionType: 'fertilizer',
      intervalDay: 14,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bón thúc hữu cơ vi sinh hoặc NPK bổ sung Canxi - Kali định kỳ giúp cây ra hoa đậu quả bền.',
    },
    {
      id: 'tomato-prevent',
      title: 'Tỉa nhánh & Phòng bệnh',
      actionType: 'prune',
      intervalDay: 10,
      reminderTime: '17:00',
      dosageNotes: '[Cắt tỉa] Tỉa nhánh phụ sát gốc tạo tán thoáng; kết hợp phun phòng sinh học dầu Neem xua đuổi bọ phấn, nhện đỏ.',
    },
  ],
  PEPPER: [
    {
      id: 'pepper-water',
      title: 'Tưới nước ráo gốc',
      actionType: 'water',
      intervalDay: 3,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Kiểm tra mặt đất se khô mới tưới đều quanh gốc (250-400ml), tránh đọng nước đáy chậu gây thối rễ.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'pepper-fertilizer',
      title: 'Bón NPK & Canxi-Bo',
      actionType: 'fertilizer',
      intervalDay: 14,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bón NPK cân đối 10-10-10 kết hợp trung vi lượng Canxi - Bo giai đoạn ra hoa, nuôi trái.',
    },
    {
      id: 'pepper-prune',
      title: 'Tỉa chồi & Kiểm tra đọt',
      actionType: 'prune',
      intervalDay: 7,
      reminderTime: '16:30',
      dosageNotes: '[Cắt tỉa] Tỉa lá già sát đất, dọn trái rụng và soi mặt dưới lá kiểm tra bọ trĩ, nhện đỏ sớm.',
    },
  ],
  POTATO: [
    {
      id: 'potato-water',
      title: 'Tưới ẩm luống khoai',
      actionType: 'water',
      intervalDay: 3,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Tưới vừa đủ giữ đất ẩm đều (không sũng nước) vào buổi sáng để củ phát triển đồng đều.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'potato-fertilizer',
      title: 'Vun gốc & Bón Kali nuôi củ',
      actionType: 'fertilizer',
      intervalDay: 14,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Vun đất tơi xốp che kín củ chống xanh vỏ và bón bổ sung phân chuồng hoai mục kèm Kali sunfat.',
    },
    {
      id: 'potato-prevent',
      title: 'Tỉa lá già & Phòng mốc sương',
      actionType: 'general',
      intervalDay: 10,
      reminderTime: '16:30',
      dosageNotes: '[Phòng bệnh] Cắt bỏ lá già sát đất thông thoáng gốc, kiểm tra dấu hiệu đốm vòng và mốc sương mặt dưới lá.',
    },
  ],
  STRAWBERRY: [
    {
      id: 'strawberry-water',
      title: 'Tưới nhỏ giọt sát gốc',
      actionType: 'water',
      intervalDay: 2,
      reminderTime: '06:30',
      dosageNotes: '[Tưới nước] Tưới nhẹ vào gốc sáng sớm, tuyệt đối tránh làm ướt hoa và chùm quả để ngừa nấm mốc xám.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'strawberry-fertilizer',
      title: 'Bón Canxi-Bo & Tỉa ngó',
      actionType: 'fertilizer',
      intervalDay: 14,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bổ sung hữu cơ giàu Kali - Bo tăng độ ngọt trái, đồng thời ngắt bỏ ngó con nếu muốn dồn sức nuôi quả.',
    },
    {
      id: 'strawberry-prune',
      title: 'Kê lót quả & Dọn lá già',
      actionType: 'prune',
      intervalDay: 7,
      reminderTime: '16:30',
      dosageNotes: '[Cắt tỉa] Kê lót rơm hoặc giá nhựa cách ly quả khỏi đất ẩm, tỉa lá già héo và cuống hoa hỏng quanh gốc.',
    },
  ],
  CORN: [
    {
      id: 'corn-water',
      title: 'Tưới giữ ẩm thân bắp',
      actionType: 'water',
      intervalDay: 3,
      reminderTime: '06:30',
      dosageNotes: '[Tưới nước] Tưới đều vùng gốc sáng sớm, đặc biệt tăng lượng nước giai đoạn trổ cờ phun râu tránh bắp lép hạt.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'corn-fertilizer',
      title: 'Bón thúc & Vun gốc chân kiềng',
      actionType: 'fertilizer',
      intervalDay: 15,
      reminderTime: '07:30',
      dosageNotes: '[Dinh dưỡng] Làm cỏ xới nhẹ, vun cao gốc giữ rễ chân kiềng vững chắc và bón thúc Đạm - Kali theo giai đoạn.',
    },
    {
      id: 'corn-prevent',
      title: 'Kiểm tra nõn & Lá rỉ sắt',
      actionType: 'general',
      intervalDay: 7,
      reminderTime: '16:30',
      dosageNotes: '[Phòng bệnh] Tỉa lá già bị rỉ sắt dưới gốc và kiểm tra nõn non phát hiện sớm sâu keo mùa thu.',
    },
  ],
  GRAPE: [
    {
      id: 'grape-water',
      title: 'Tưới sâu vùng rễ nho',
      actionType: 'water',
      intervalDay: 4,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Tưới sâu vào vùng rễ (tránh dội ướt lá và chùm quả), đảm bảo rãnh chậu thoát nước nhanh.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'grape-fertilizer',
      title: 'Bón hữu cơ & Kali nuôi chùm',
      actionType: 'fertilizer',
      intervalDay: 15,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bón phân hữu cơ hoai mục kết hợp Kali hữu cơ giai đoạn nuôi quả giúp chùm nho ngọt đậm.',
    },
    {
      id: 'grape-prune',
      title: 'Bấm ngọn & Tỉa chồi nách',
      actionType: 'prune',
      intervalDay: 7,
      reminderTime: '16:30',
      dosageNotes: '[Cắt tỉa] Bấm ngọn, tỉa chồi nách phụ và quả kẹ trên chùm giữ giàn thông thoáng, phòng thối đen quả.',
    },
  ],
  APPLE: [
    {
      id: 'apple-water',
      title: 'Tưới sâu tầng rễ táo',
      actionType: 'water',
      intervalDay: 4,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Tưới sâu đều quanh tán rễ khi lớp đất mặt se khô, không để đọng vũng quanh cổ rễ.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'apple-fertilizer',
      title: 'Bón hữu cơ & Vi lượng Kẽm-Bo',
      actionType: 'fertilizer',
      intervalDay: 21,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bón phân hữu cơ vi sinh quanh tán kết hợp bổ sung vi lượng Kẽm - Bo thúc đẩy nảy lộc và đậu quả.',
    },
    {
      id: 'apple-prune',
      title: 'Tỉa cành tăm & Dọn lá rụng',
      actionType: 'prune',
      intervalDay: 14,
      reminderTime: '16:30',
      dosageNotes: '[Cắt tỉa] Cắt tỉa cành tăm, cành la để ánh sáng rọi vào tâm tán và thu dọn sạch lá rụng ngừa vảy nấm.',
    },
  ],
  PEACH: [
    {
      id: 'peach-water',
      title: 'Tưới vừa đủ ráo mô',
      actionType: 'water',
      intervalDay: 4,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Tưới lượng vừa phải vào sáng sớm, kiểm tra rãnh thoát nước liên tục vì rễ đào cực kỳ sợ úng.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'peach-fertilizer',
      title: 'Bón Lân-Kali & Bo dưỡng hoa',
      actionType: 'fertilizer',
      intervalDay: 21,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bón cân đối Lân - Kali và vi lượng Bo phục hồi bộ rễ, tránh bón thừa đạm làm lộc non yếu.',
    },
    {
      id: 'peach-prune',
      title: 'Tỉa tán sát khuẩn & Kiểm tra gôm',
      actionType: 'prune',
      intervalDay: 14,
      reminderTime: '16:30',
      dosageNotes: '[Cắt tỉa] Khử trùng kéo bằng cồn 70 độ trước khi tỉa cành già, quan sát vỏ thân phòng chảy gôm và đốm lá.',
    },
  ],
  CHERRY: [
    {
      id: 'cherry-water',
      title: 'Tưới ổn định chống nứt quả',
      actionType: 'water',
      intervalDay: 3,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Tưới sâu vào gốc buổi sáng giữ ẩm ổn định, tránh để khô hạn kéo dài rồi tưới dồn gây nứt vỏ quả.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'cherry-fertilizer',
      title: 'Bón NPK & Phủ mùn giữ ẩm',
      actionType: 'fertilizer',
      intervalDay: 21,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bón NPK 10-10-10 hoặc hữu cơ cân đối và bồi thêm lớp mùn thông, rơm khô che phủ giữ mát gốc.',
    },
    {
      id: 'cherry-prune',
      title: 'Tỉa mở lòng tán dạng cốc',
      actionType: 'prune',
      intervalDay: 14,
      reminderTime: '16:30',
      dosageNotes: '[Cắt tỉa] Tỉa bỏ cành vượt, cành khô che khuất tâm tán và kiểm tra chồi non phòng sớm bệnh phấn trắng.',
    },
  ],
  ORANGE: [
    {
      id: 'orange-water',
      title: 'Tưới giữ ẩm đều họ có múi',
      actionType: 'water',
      intervalDay: 3,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Duy trì độ ẩm đất ổn định buổi sáng sớm, tránh sốc nước gây rụng hoa và nứt vỏ quả cam quýt.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'orange-fertilizer',
      title: 'Bón Kali-Canxi nuôi tép',
      actionType: 'fertilizer',
      intervalDay: 15,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bón hữu cơ đợt lộc non và bổ sung Kali - Canxi giai đoạn nuôi trái giúp quả mọng nước, chắc múi.',
    },
    {
      id: 'orange-prevent',
      title: 'Soi rầy chổng cánh & Vệ sinh gốc',
      actionType: 'general',
      intervalDay: 7,
      reminderTime: '16:30',
      dosageNotes: '[Phòng bệnh] Kiểm tra đọt non ngừa rầy chổng cánh truyền bệnh vàng lá gân xanh; làm sạch cỏ sát gốc.',
    },
  ],
  SQUASH: [
    {
      id: 'squash-water',
      title: 'Tưới đẫm gốc buổi sáng',
      actionType: 'water',
      intervalDay: 2,
      reminderTime: '06:30',
      dosageNotes: '[Tưới nước] Tưới sát gốc vào sáng sớm do lá bí to bốc hơi nhanh; tuyệt đối không tưới ướt lá chiều tối ngừa phấn trắng.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'squash-fertilizer',
      title: 'Bón thúc hữu cơ & Kali',
      actionType: 'fertilizer',
      intervalDay: 10,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bón thúc hữu cơ hoai mục kết hợp Kali giai đoạn ra hoa và nuôi quả giúp dây khỏe, quả chắc.',
    },
    {
      id: 'squash-prune',
      title: 'Tỉa lá già & Kê lót quả',
      actionType: 'prune',
      intervalDay: 7,
      reminderTime: '07:30',
      dosageNotes: '[Cắt tỉa] Cắt bớt lá già sát gốc tạo thoáng, kê lót quả tránh thối đáy và thụ phấn bổ sung sáng 7-9h khi nở hoa.',
    },
  ],
  SOYBEAN: [
    {
      id: 'soybean-water',
      title: 'Tưới ẩm dưỡng hoa & hạt',
      actionType: 'water',
      intervalDay: 3,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Tưới giữ ẩm đều quanh luống, tập trung đủ nước thời kỳ ra hoa vào hạt; thoát nước nhanh sau mưa.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'soybean-fertilizer',
      title: 'Bổ sung Lân kích nốt sần rễ',
      actionType: 'fertilizer',
      intervalDay: 15,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bổ sung Lân vi sinh và Kali nhẹ thúc đẩy nốt sần rễ cố định đạm sinh học và giúp hạt mẩy.',
    },
    {
      id: 'soybean-prevent',
      title: 'Xới xáo & Kiểm tra sâu đục quả',
      actionType: 'general',
      intervalDay: 10,
      reminderTime: '16:30',
      dosageNotes: '[Phòng bệnh] Xới xáo nhẹ mặt đất cho thoáng rễ, nhổ cỏ và kiểm tra quả non phòng sâu đục quả, rỉ sắt.',
    },
  ],
  BLUEBERRY: [
    {
      id: 'blueberry-water',
      title: 'Tưới nước ít kiềm (pH chua)',
      actionType: 'water',
      intervalDay: 2,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Tưới bằng nước mưa hoặc nước pH trung tính/hơi chua giữ ẩm lớp rễ ăn nông, không để đọng úng.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'blueberry-fertilizer',
      title: 'Giữ độ chua đất pH 4.5-5.5',
      actionType: 'fertilizer',
      intervalDay: 15,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bổ sung lưu huỳnh nông nghiệp hoặc bã cà phê ủ hoai duy trì pH 4.5-5.5, tránh phân bón gây kiềm đất.',
    },
    {
      id: 'blueberry-prune',
      title: 'Phủ vỏ thông & Tỉa cành sát gốc',
      actionType: 'prune',
      intervalDay: 14,
      reminderTime: '16:30',
      dosageNotes: '[Cắt tỉa] Kiểm tra lớp phủ vỏ thông dày 5cm giữ ẩm rễ và tỉa bỏ cành yếu mọc sát mặt chậu.',
    },
  ],
  RASPBERRY: [
    {
      id: 'raspberry-water',
      title: 'Tưới sâu mát rễ mâm xôi',
      actionType: 'water',
      intervalDay: 3,
      reminderTime: '07:00',
      dosageNotes: '[Tưới nước] Tưới sâu gốc vào sáng sớm giữ giá thể ẩm mát đều nhưng thoát nước tốt, tránh ngập rễ.',
      badge: 'Chuẩn loài',
    },
    {
      id: 'raspberry-fertilizer',
      title: 'Bón hữu cơ vi sinh nuôi cành',
      actionType: 'fertilizer',
      intervalDay: 15,
      reminderTime: '08:00',
      dosageNotes: '[Dinh dưỡng] Bón phân hữu cơ vi sinh và Kali định kỳ nuôi mầm cành khỏe, nâng cao chất lượng chùm quả.',
    },
    {
      id: 'raspberry-prune',
      title: 'Buộc giàn & Cắt cành đã thu hoạch',
      actionType: 'prune',
      intervalDay: 10,
      reminderTime: '16:30',
      dosageNotes: '[Cắt tỉa] Buộc cành vươn cao lên giàn dây thép cách ly đất ẩm; cắt sát gốc các cành già đã cho quả.',
    },
  ],
};

/**
 * Chiều 2: 5 nhóm cây sinh học chuẩn (bao gồm cây cảnh nội thất cho cây ngoài 14 loài ONNX).
 */
export const PLANT_GROUP_PRESETS: DefaultSchedulePresetGroup[] = [
  {
    id: 'group-vegetable',
    name: 'Nhóm Rau ăn quả & Củ',
    subtitle: 'Phù hợp cho Cà chua, Ớt, Khoai tây, Bí đỏ và các cây rau ăn quả ưa nắng.',
    category: 'group',
    affectedCropCodes: ['TOMATO', 'PEPPER', 'POTATO', 'SQUASH'],
    schedules: [
      {
        id: 'grp-veg-water',
        title: 'Tưới ẩm gốc buổi sáng',
        actionType: 'water',
        intervalDay: 2,
        reminderTime: '07:00',
        dosageNotes:
          '[Tưới nước] Tưới đẫm gốc vào sáng sớm (250-400ml), tránh làm ướt tán lá vào chiều tối để ngừa nấm mốc.',
        badge: 'Cơ bản',
      },
      {
        id: 'grp-veg-fertilizer',
        title: 'Bón thúc hữu cơ & Kali',
        actionType: 'fertilizer',
        intervalDay: 14,
        reminderTime: '08:00',
        dosageNotes:
          '[Dinh dưỡng] Bón thúc hữu cơ vi sinh hoặc NPK bổ sung Canxi - Kali giai đoạn nuôi hoa, quả và củ.',
      },
      {
        id: 'grp-veg-prune',
        title: 'Tỉa lá già & Vệ sinh gốc',
        actionType: 'prune',
        intervalDay: 7,
        reminderTime: '16:30',
        dosageNotes:
          '[Cắt tỉa] Tỉa lá già sát mặt đất cho gốc thoáng gió, kiểm tra mặt dưới lá phát hiện sớm sâu bệnh.',
      },
    ],
  },
  {
    id: 'group-fruit-berry',
    name: 'Nhóm Quả mọng & Cây bụi',
    subtitle: 'Phù hợp cho Dâu tây, Việt quất, Mâm xôi — rễ chùm ăn nông, cần giá thể thoát nước tốt.',
    category: 'group',
    affectedCropCodes: ['STRAWBERRY', 'BLUEBERRY', 'RASPBERRY'],
    schedules: [
      {
        id: 'grp-berry-water',
        title: 'Tưới nhẹ giữ ẩm tầng mặt',
        actionType: 'water',
        intervalDay: 2,
        reminderTime: '06:30',
        dosageNotes:
          '[Tưới nước] Tưới nhẹ sát gốc vào sáng sớm giữ ẩm đều lớp rễ nông, tránh dội ướt hoa và chùm quả.',
        badge: 'Cơ bản',
      },
      {
        id: 'grp-berry-fertilizer',
        title: 'Bón hữu cơ vi lượng & Giữ pH',
        actionType: 'fertilizer',
        intervalDay: 14,
        reminderTime: '08:00',
        dosageNotes:
          '[Dinh dưỡng] Bổ sung hữu cơ vi sinh giàu Kali - Bo tăng vị ngọt quả; kiểm tra độ tơi xốp và độ chua giá thể.',
      },
      {
        id: 'grp-berry-prune',
        title: 'Kê lót quả & Tỉa cành già',
        actionType: 'prune',
        intervalDay: 10,
        reminderTime: '16:30',
        dosageNotes:
          '[Cắt tỉa] Kê lót cành quả khỏi mặt đất ẩm, tỉa bỏ lá già và chồi yếu mọc sát gốc.',
      },
    ],
  },
  {
    id: 'group-fruit-woody',
    name: 'Nhóm Cây ăn quả thân gỗ & Dây leo',
    subtitle: 'Phù hợp cho Táo, Đào, Anh đào, Cam/Quýt, Nho — rễ ăn sâu, sợ úng nước.',
    category: 'group',
    affectedCropCodes: ['APPLE', 'PEACH', 'CHERRY', 'ORANGE', 'GRAPE'],
    schedules: [
      {
        id: 'grp-woody-water',
        title: 'Tưới sâu vùng rễ',
        actionType: 'water',
        intervalDay: 4,
        reminderTime: '07:00',
        dosageNotes:
          '[Tưới nước] Tưới sâu quanh tán khi lớp đất mặt se khô, đảm bảo rãnh chậu thoát nước nhanh chống thối rễ.',
        badge: 'Cơ bản',
      },
      {
        id: 'grp-woody-fertilizer',
        title: 'Bón hữu cơ hoai & Vi lượng',
        actionType: 'fertilizer',
        intervalDay: 18,
        reminderTime: '08:00',
        dosageNotes:
          '[Dinh dưỡng] Bón phân hữu cơ hoai mục kết hợp Kali và vi lượng Bo - Kẽm theo chu kỳ nuôi cành, nuôi quả.',
      },
      {
        id: 'grp-woody-prune',
        title: 'Tỉa cành thông tán & Kiểm tra sâu hại',
        actionType: 'prune',
        intervalDay: 14,
        reminderTime: '16:30',
        dosageNotes:
          '[Cắt tỉa] Tỉa cành tăm, cành vượt mở thoáng lòng tán; thu dọn lá rụng và kiểm tra đọt non ngừa rầy rệp.',
      },
    ],
  },
  {
    id: 'group-crop',
    name: 'Nhóm Cây lương thực & Họ đậu',
    subtitle: 'Phù hợp cho Ngô (Bắp), Đậu nành và cây trồng luống ngoài trời.',
    category: 'group',
    affectedCropCodes: ['CORN', 'SOYBEAN'],
    schedules: [
      {
        id: 'grp-crop-water',
        title: 'Tưới ẩm luống theo chu kỳ',
        actionType: 'water',
        intervalDay: 3,
        reminderTime: '06:30',
        dosageNotes:
          '[Tưới nước] Tưới đều quanh gốc vào sáng sớm, ưu tiên đủ ẩm giai đoạn trổ hoa và làm chắc hạt.',
        badge: 'Cơ bản',
      },
      {
        id: 'grp-crop-fertilizer',
        title: 'Bón thúc & Vun xới gốc',
        actionType: 'fertilizer',
        intervalDay: 15,
        reminderTime: '07:30',
        dosageNotes:
          '[Dinh dưỡng] Xới xáo đất nhẹ cho thoáng rễ, làm cỏ và bón thúc Lân - Kali - Đạm cân đối theo giai đoạn.',
      },
      {
        id: 'grp-crop-prevent',
        title: 'Kiểm tra sâu đục & Nấm lá',
        actionType: 'general',
        intervalDay: 10,
        reminderTime: '16:30',
        dosageNotes:
          '[Phòng bệnh] Kiểm tra nõn non, mặt dưới lá và quả non để phát hiện sớm rỉ sắt hoặc sâu hại.',
      },
    ],
  },
  {
    id: 'group-indoor',
    name: 'Nhóm Cây cảnh nội thất & Chịu hạn',
    subtitle: 'Phù hợp cho Kim tiền, Lưỡi hổ, Trầu bà, Sen đá và các cây trồng trong nhà.',
    category: 'group',
    schedules: [
      {
        id: 'grp-indoor-water',
        title: 'Tưới tiết kiệm khi khô đất',
        actionType: 'water',
        intervalDay: 7,
        reminderTime: '08:00',
        dosageNotes:
          '[Tưới nước] Kiểm tra đất khô 3-5cm mới tưới vừa đủ ẩm, đổ bỏ nước thừa ở đĩa lót để tránh thối rễ.',
        badge: 'Cơ bản',
      },
      {
        id: 'grp-indoor-prune',
        title: 'Lau bụi lá & Xoay chậu đón sáng',
        actionType: 'prune',
        intervalDay: 14,
        reminderTime: '09:00',
        dosageNotes:
          '[Cắt tỉa] Lau sạch bụi trên mặt lá bằng khăn ẩm giúp quang hợp tốt, cắt bỏ lá vàng và xoay đều chậu.',
      },
      {
        id: 'grp-indoor-fertilizer',
        title: 'Bón phân tan chậm định kỳ',
        actionType: 'fertilizer',
        intervalDay: 30,
        reminderTime: '08:30',
        dosageNotes:
          '[Dinh dưỡng] Bón phân tan chậm hoặc phân bón lá pha loãng 1/2 liều lượng vào mùa sinh trưởng.',
      },
    ],
  },
];

/**
 * Chiều 3A: 4 phác đồ mặc định theo Nhóm tác nhân gây bệnh (áp dụng cho mọi cây trồng).
 */
export const PATHOGEN_GROUP_PRESETS: DefaultSchedulePresetGroup[] = [
  {
    id: 'pathogen-fungi',
    name: 'Phác đồ Bệnh do Nấm (FUNGI)',
    subtitle: 'Áp dụng cho đốm lá, mốc sương, phấn trắng, rỉ sắt, thối đen.',
    category: 'disease',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'pathogen-fungi-care',
        title: 'Tỉa lá nấm & Ngưng ướt lá',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:00',
        dosageNotes:
          '[Vệ sinh cách ly] Cắt bỏ lá mang đốm nấm đem tiêu hủy, tăng thông thoáng tán và chỉ tưới sát gốc sáng sớm.',
        badge: 'Bước 1',
      },
      {
        id: 'pathogen-fungi-treat',
        title: 'Phun đối kháng / Đặc trị nấm',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes:
          '[Điều trị bệnh] Phun Trichoderma / dầu Neem hoặc thuốc trừ nấm phù hợp (Mancozeb, Difenoconazole) mỗi 5-7 ngày.',
        badge: 'Đặc trị',
      },
    ],
  },
  {
    id: 'pathogen-bacteria',
    name: 'Phác đồ Bệnh do Vi khuẩn (BACTERIA)',
    subtitle: 'Áp dụng cho đốm vi khuẩn, úng nước viền vàng, vàng lá gân xanh.',
    category: 'disease',
    pathogenType: 'BACTERIA',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'pathogen-bacteria-care',
        title: 'Cách ly & Vệ sinh lá nhiễm khuẩn',
        actionType: 'prune',
        intervalDay: 2,
        reminderTime: '07:00',
        dosageNotes:
          '[Vệ sinh cách ly] Thu gom lá bệnh rụng, khử trùng dụng cụ cắt bằng cồn 70 độ và tuyệt đối không tưới phun lên lá.',
        badge: 'Bước 1',
      },
      {
        id: 'pathogen-bacteria-treat',
        title: 'Phun Nano Đồng / Kháng khuẩn',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes:
          '[Điều trị bệnh] Phun Nano Đồng 30ppm, Nano Bạc hoặc hoạt chất gốc đồng kết hợp Kasugamycin 5 ngày/lần.',
        badge: 'Đặc trị',
      },
    ],
  },
  {
    id: 'pathogen-pest',
    name: 'Phác đồ Nhện đỏ & Côn trùng chích hút (PEST)',
    subtitle: 'Áp dụng cho nhện đỏ, bọ trĩ, rệp sáp, bọ phấn trắng.',
    category: 'disease',
    pathogenType: 'PEST',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'pathogen-pest-care',
        title: 'Xịt rửa mặt dưới lá & Tăng ẩm',
        actionType: 'water',
        intervalDay: 2,
        reminderTime: '07:00',
        dosageNotes:
          '[Điều chỉnh tưới] Dùng vòi nước áp lực vừa phải xịt rửa mặt dưới phiến lá vào sáng sớm để phá mạng tơ và rửa trôi ấu trùng.',
        badge: 'Bước 1',
      },
      {
        id: 'pathogen-pest-treat',
        title: 'Phun dầu Neem / Diệt nhện, bọ',
        actionType: 'general',
        intervalDay: 3,
        reminderTime: '17:00',
        dosageNotes:
          '[Điều trị bệnh] Phun dầu Neem ép lạnh 3 ngày/lần hoặc hoạt chất đặc trị (Abamectin) ướt đều 2 mặt lá.',
        badge: 'Đặc trị',
      },
    ],
  },
  {
    id: 'pathogen-virus',
    name: 'Phác đồ Bệnh do Virus & Vector truyền bệnh (VIRUS)',
    subtitle: 'Áp dụng cho bệnh khảm lá, xoăn vàng lá — chặn lây lan và kiểm soát côn trùng môi giới.',
    category: 'disease',
    pathogenType: 'VIRUS',
    severityLevel: 'CRITICAL',
    schedules: [
      {
        id: 'pathogen-virus-care',
        title: 'Cách ly & Khử trùng cơ giới',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:30',
        dosageNotes:
          '[Vệ sinh cách ly] Cách ly cây bệnh, đặt bẫy dính vàng diệt bọ phấn và khử trùng tay, kéo cắt bằng cồn 70 độ.',
        badge: 'Bước 1',
      },
      {
        id: 'pathogen-virus-treat',
        title: 'Tăng đề kháng & Kiểm soát môi giới',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes:
          '[Điều trị bệnh] Bổ sung vi lượng Kẽm-Magie, axit amin và phun Chitosan 1-2% nâng sức đề kháng cho vườn cây.',
        badge: 'Bảo vệ',
      },
    ],
  },
];

/**
 * Chiều 3B: Bộ lịch điều trị chuẩn theo 25 mã bệnh lý thực vật trong hệ thống.
 */
export const BUILTIN_DISEASE_SCHEDULES: Record<
  string,
  { name: string; pathogenType: string; severityLevel: string; schedules: DefaultScheduleTemplate[] }
> = {
  Tomato___Bacterial_spot: {
    name: 'Bệnh đốm vi khuẩn trên cà chua',
    pathogenType: 'BACTERIA',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'tomato-bacterial-care',
        title: 'Vặt lá bệnh & Tưới sát gốc',
        actionType: 'prune',
        intervalDay: 2,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Vặt bỏ lá đốm nâu viền vàng sát gốc tiêu hủy xa vườn; chỉ tưới sát gốc buổi sáng, tránh ướt tán lá.',
        badge: 'Cách ly',
      },
      {
        id: 'tomato-bacterial-treat',
        title: 'Phun trị đốm vi khuẩn',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun Nano Đồng 30ppm hoặc Bacillus subtilis luân phiên Kasugamycin / Copper Hydroxide ướt đều 2 mặt lá.',
        badge: 'Điều trị',
      },
    ],
  },
  Tomato___Early_blight: {
    name: 'Bệnh đốm vòng cháy lá sớm cà chua',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'tomato-early-blight-care',
        title: 'Tỉa lá già & Phủ rơm gốc',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Cắt sạch lá già sát đất bán kính 20cm và phủ rơm mặt chậu ngăn đất bắn bào tử lên lá.',
        badge: 'Cách ly',
      },
      {
        id: 'tomato-early-blight-treat',
        title: 'Phun trị nấm Alternaria',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun dầu Neem sinh học (5ml/lít) hoặc Mancozeb / Difenoconazole định kỳ 5 ngày/lần đến khi dứt vết bệnh.',
        badge: 'Điều trị',
      },
    ],
  },
  Tomato___Late_blight: {
    name: 'Bệnh mốc sương (sương mai) cà chua',
    pathogenType: 'FUNGI',
    severityLevel: 'CRITICAL',
    schedules: [
      {
        id: 'tomato-late-blight-care',
        title: 'Cách ly & Ngưng tưới tán lá',
        actionType: 'prune',
        intervalDay: 2,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Cách ly chậu bệnh, cắt bỏ triệt để cành lá thâm đen; chỉ tưới nhẹ vào gốc sáng sớm, giữ tán khô thoáng.',
        badge: 'Khẩn cấp',
      },
      {
        id: 'tomato-late-blight-treat',
        title: 'Phun đặc trị mốc sương',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun khẩn cấp Nano Bạc 50ppm hoặc thuốc đặc trị nấm Oomycete (Ridomil Gold 68WG / Aliette 800WG).',
        badge: 'Đặc trị',
      },
    ],
  },
  Tomato___Leaf_Mold: {
    name: 'Bệnh mốc lá cà chua',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    schedules: [
      {
        id: 'tomato-leaf-mold-care',
        title: 'Giảm ẩm & Thông thoáng tán',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Mở rộng khoảng cách chậu, tỉa lá rậm giảm ẩm không khí dưới 80%; tưới nhỏ giọt vào gốc buổi sáng.',
        badge: 'Cách ly',
      },
      {
        id: 'tomato-leaf-mold-treat',
        title: 'Phun trị nấm mốc lá',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun nấm đối kháng Trichoderma harzianum hàng tuần hoặc luân phiên Azoxystrobin / Difenoconazole.',
        badge: 'Điều trị',
      },
    ],
  },
  Tomato___Septoria_leaf_spot: {
    name: 'Bệnh đốm lá Septoria cà chua',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    schedules: [
      {
        id: 'tomato-septoria-care',
        title: 'Vặt lá bệnh & Che phủ gốc',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Vặt sạch lá đốm tròn xám tro dưới thấp và phủ rơm bề mặt chậu ngăn giọt nước bắn lên tán.',
        badge: 'Cách ly',
      },
      {
        id: 'tomato-septoria-treat',
        title: 'Phun trị đốm lá Septoria',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun baking soda (5g/lít) + dầu khoáng SK Enspray hoặc Copper Oxychloride / Chlorothalonil trong 2 tuần.',
        badge: 'Điều trị',
      },
    ],
  },
  Tomato___Spider_mites: {
    name: 'Nhện đỏ hại lá cà chua',
    pathogenType: 'PEST',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'tomato-spider-mites-care',
        title: 'Xịt rửa mặt dưới lá',
        actionType: 'water',
        intervalDay: 2,
        reminderTime: '07:00',
        dosageNotes: '[Điều chỉnh tưới] Dùng vòi áp lực vừa phải xịt rửa mặt dưới tán lá vào buổi sáng phá mạng tơ và tăng ẩm không khí.',
        badge: 'Rửa lá',
      },
      {
        id: 'tomato-spider-mites-treat',
        title: 'Phun diệt nhện đỏ & trứng',
        actionType: 'general',
        intervalDay: 3,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun dầu Neem ép lạnh 3 ngày/lần hoặc luân phiên Abamectin / Ortus 5SC ướt đều mặt dưới lá diệt trứng nhện.',
        badge: 'Đặc trị',
      },
    ],
  },
  Tomato___Target_Spot: {
    name: 'Bệnh đốm mắt cua trên cà chua',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    schedules: [
      {
        id: 'tomato-target-spot-care',
        title: 'Thu gom lá rụng & Bổ sung Canxi',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Thu gom tiêu hủy lá bệnh quanh gốc, tỉa thông tán và bổ sung Canxi-Silic làm dày vách tế bào lá.',
        badge: 'Cách ly',
      },
      {
        id: 'tomato-target-spot-treat',
        title: 'Phun trị đốm mắt cua',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun thuốc trừ nấm Pyraclostrobin, Boscalid hoặc Tebuconazole định kỳ 7 ngày/lần khi mới chớm đốm.',
        badge: 'Điều trị',
      },
    ],
  },
  Tomato___Tomato_mosaic_virus: {
    name: 'Bệnh virus khảm lá cà chua',
    pathogenType: 'VIRUS',
    severityLevel: 'CRITICAL',
    schedules: [
      {
        id: 'tomato-tomv-care',
        title: 'Cách ly & Khử trùng dụng cụ',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Loại bỏ cây nhiễm nặng, khử trùng kéo tỉa và tay bằng cồn 70 độ sau mỗi thao tác để chặn lây cơ giới.',
        badge: 'Cách ly',
      },
      {
        id: 'tomato-tomv-treat',
        title: 'Tăng đề kháng & Phun Chitosan',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Bổ sung vi lượng Kẽm-Magie, axit amin hữu cơ và phun Chitosan 1-2% kích hoạt miễn dịch cho cây lân cận.',
        badge: 'Bảo vệ',
      },
    ],
  },
  Pepper___Bacterial_spot: {
    name: 'Bệnh đốm vi khuẩn trên ớt',
    pathogenType: 'BACTERIA',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'pepper-bacterial-care',
        title: 'Dọn lá rụng & Tưới gốc sáng sớm',
        actionType: 'prune',
        intervalDay: 2,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Thu dọn sạch lá vàng rụng dưới gốc, ngưng tưới phun lên ngọn ban đêm để hạn chế vi khuẩn lây lan.',
        badge: 'Cách ly',
      },
      {
        id: 'pepper-bacterial-treat',
        title: 'Phun trị đốm vi khuẩn ớt',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun Nano Bạc / dịch tỏi ớt hoặc Copper Hydroxide kết hợp Kasugamycin định kỳ 5-7 ngày/lần.',
        badge: 'Điều trị',
      },
    ],
  },
  Potato___Early_blight: {
    name: 'Bệnh đốm vòng cháy lá sớm khoai tây',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'potato-early-blight-care',
        title: 'Vặt lá sát đất & Vun luống cao',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Tỉa bỏ lá già bệnh sát đất và vun cao luống giúp rễ ráo nước, hạn chế nấm Alternaria bám tán lá.',
        badge: 'Cách ly',
      },
      {
        id: 'potato-early-blight-treat',
        title: 'Phun trị cháy lá sớm khoai tây',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun nấm đối kháng Trichoderma + dầu Neem hoặc luân phiên Mancozeb, Difenoconazole, Chlorothalonil.',
        badge: 'Điều trị',
      },
    ],
  },
  Potato___Late_blight: {
    name: 'Bệnh mốc sương khoai tây',
    pathogenType: 'FUNGI',
    severityLevel: 'CRITICAL',
    schedules: [
      {
        id: 'potato-late-blight-care',
        title: 'Cắt cành thối & Ngưng phun sương',
        actionType: 'prune',
        intervalDay: 2,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Cắt tiêu hủy ngay cành thối đen, vun kín gốc bảo vệ củ và ngưng hoàn toàn việc tưới phun sương lên lá.',
        badge: 'Khẩn cấp',
      },
      {
        id: 'potato-late-blight-treat',
        title: 'Phun đặc trị mốc sương khoai tây',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun Nano Đồng hoặc thuốc đặc trị khẩn cấp Cymoxanil, Propamocarb hay Metalaxyl bảo vệ thân và củ.',
        badge: 'Đặc trị',
      },
    ],
  },
  Strawberry___Leaf_scorch: {
    name: 'Bệnh cháy lá dâu tây',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    schedules: [
      {
        id: 'strawberry-scorch-care',
        title: 'Tỉa lá cháy & Tưới nhỏ giọt',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Tỉa dọn sạch lá già khô cháy ở gốc giữ chậu thông thoáng; chỉ tưới nhỏ giọt quanh gốc không ướt lá.',
        badge: 'Cách ly',
      },
      {
        id: 'strawberry-scorch-treat',
        title: 'Phun trị cháy lá dâu tây',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun chế phẩm sinh học Chitosan / dịch chiết tỏi 5 ngày/lần hoặc Difenoconazole (Score 250EC).',
        badge: 'Điều trị',
      },
    ],
  },
  Corn___Cercospora_leaf_spot: {
    name: 'Bệnh đốm xám đốm lá ngô',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'corn-cercospora-care',
        title: 'Dọn tàn dư & Bổ sung Silic-Kali',
        actionType: 'fertilizer',
        intervalDay: 7,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Tỉa lá bệnh nặng dưới gốc tiêu hủy và bón bổ sung Silic, Kali hữu cơ giúp thành tế bào lá dày cứng.',
        badge: 'Cách ly',
      },
      {
        id: 'corn-cercospora-treat',
        title: 'Phun trị đốm xám lá ngô',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun Azoxystrobin kết hợp Difenoconazole hoặc Pyraclostrobin khi vết bệnh hình chữ nhật mới xuất hiện.',
        badge: 'Điều trị',
      },
    ],
  },
  Corn___Common_rust: {
    name: 'Bệnh rỉ sắt thông thường trên ngô',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    schedules: [
      {
        id: 'corn-rust-care',
        title: 'Vặt lá rỉ sắt nặng dưới gốc',
        actionType: 'prune',
        intervalDay: 4,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Vặt bỏ các lá già phía dưới nổi nhiều ổ bào tử rỉ sắt nặng đem chôn lấp, tránh lây bụi phấn sang lá non.',
        badge: 'Cách ly',
      },
      {
        id: 'corn-rust-treat',
        title: 'Phun trị nấm rỉ sắt ngô',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun dung dịch vôi lưu huỳnh (Sulfur spray) pha loãng hoặc thuốc Triazole (Tebuconazole / Hexaconazole).',
        badge: 'Điều trị',
      },
    ],
  },
  Corn___Northern_Leaf_Blight: {
    name: 'Bệnh cháy lá đốm lớn ngô',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'corn-nlb-care',
        title: 'Dọn lá cháy & Thông thoáng luống',
        actionType: 'prune',
        intervalDay: 4,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Loại bỏ lá cháy vết lớn ở tầng thấp, làm cỏ rãnh luống giảm ẩm độ quanh thân ngô.',
        badge: 'Cách ly',
      },
      {
        id: 'corn-nlb-treat',
        title: 'Phun trị cháy lá đốm lớn',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun chế phẩm đối kháng Trichoderma hoặc Mancozeb / Azoxystrobin + Difenoconazole chặn vệt cháy lan rộng.',
        badge: 'Điều trị',
      },
    ],
  },
  Grape___Black_rot: {
    name: 'Bệnh thối đen trên nho',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'grape-black-rot-care',
        title: 'Hái quả xác ướp & Dọn giàn',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Hái sạch toàn bộ chùm quả teo đen xác ướp và lá đốm nâu dưới giàn đem tiêu hủy xa vườn.',
        badge: 'Cách ly',
      },
      {
        id: 'grape-black-rot-treat',
        title: 'Phun trị thối đen quả nho',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun dung dịch Booc-đô 1% hoặc Myclobutanil / Kresoxim-methyl / Difenoconazole bảo vệ chùm quả.',
        badge: 'Điều trị',
      },
    ],
  },
  'Grape___Esca_(Black_Measles)': {
    name: 'Bệnh nấm sởi đen Esca trên nho',
    pathogenType: 'FUNGI',
    severityLevel: 'CRITICAL',
    schedules: [
      {
        id: 'grape-esca-care',
        title: 'Cắt cành bệnh & Bôi keo liền sẹo',
        actionType: 'prune',
        intervalDay: 7,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Cắt bỏ cành thoái hóa mạch gỗ, khử trùng kéo và quét keo liền sẹo sát khuẩn ngay lên vết cắt lớn.',
        badge: 'Cách ly',
      },
      {
        id: 'grape-esca-treat',
        title: 'Phục hồi rễ & Tưới Phosphonate',
        actionType: 'general',
        intervalDay: 10,
        reminderTime: '16:30',
        dosageNotes: '[Điều trị bệnh] Bón vi sinh đối kháng phục hồi vùng rễ và tưới hoạt chất Phosphonate bảo vệ hệ mạch dẫn cây nho.',
        badge: 'Đặc trị',
      },
    ],
  },
  Grape___Leaf_blight: {
    name: 'Bệnh đốm cháy lá trên nho',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    schedules: [
      {
        id: 'grape-leaf-blight-care',
        title: 'Tỉa thoáng giàn & Thu lá rụng',
        actionType: 'prune',
        intervalDay: 4,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Cắt tỉa cành rậm cho giàn nho đón nắng thoáng gió, quét thu gom toàn bộ lá bệnh rụng đem hủy.',
        badge: 'Cách ly',
      },
      {
        id: 'grape-leaf-blight-treat',
        title: 'Phun trị đốm cháy lá nho',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun Nano Đồng / dịch chiết nấm men hoặc Copper Hydroxide, Difenoconazole ướt đều 2 mặt lá.',
        badge: 'Điều trị',
      },
    ],
  },
  Apple___Apple_scab: {
    name: 'Bệnh vảy nấm trên táo',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'apple-scab-care',
        title: 'Thu gom lá rụng & Tỉa thông tán',
        actionType: 'prune',
        intervalDay: 4,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Cào sạch lá rụng dưới tán đem chôn sâu hoặc ủ nóng diệt bào tử qua đông; tỉa bớt cành rậm trong tán.',
        badge: 'Cách ly',
      },
      {
        id: 'apple-scab-treat',
        title: 'Phun trị bệnh vảy nấm táo',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun lưu huỳnh vôi hữu cơ hoặc Captan / Difenoconazole bảo vệ chồi non và quả non khỏi sẹo vảy.',
        badge: 'Điều trị',
      },
    ],
  },
  Apple___Black_rot: {
    name: 'Bệnh thối đen quả táo',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'apple-black-rot-care',
        title: 'Cắt cành loét & Quét vôi gốc',
        actionType: 'prune',
        intervalDay: 4,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Cắt bỏ cành khô chết, vết loét chảy nhựa, hái quả thối đen trên cây và quét vôi trắng pha Nano Đồng ở gốc.',
        badge: 'Cách ly',
      },
      {
        id: 'apple-black-rot-treat',
        title: 'Phun trị thối đen quả táo',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun Thiophanate-methyl hoặc Trifloxystrobin định kỳ bảo vệ lá và vỏ quả khỏi nấm Botryosphaeria.',
        badge: 'Điều trị',
      },
    ],
  },
  Apple___Cedar_apple_rust: {
    name: 'Bệnh rỉ sắt cây táo',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    schedules: [
      {
        id: 'apple-rust-care',
        title: 'Cách ly ký chủ phụ & Tỉa lá bệnh',
        actionType: 'prune',
        intervalDay: 5,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Kiểm tra và cách ly xa cây họ tùng/tuyết tùng (ký chủ trung gian), vặt bỏ lá mang ổ bào tử cam rực.',
        badge: 'Cách ly',
      },
      {
        id: 'apple-rust-treat',
        title: 'Phun trị nấm rỉ sắt cây táo',
        actionType: 'general',
        intervalDay: 7,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun dung dịch Booc-đô phòng ngừa hoặc thuốc đặc trị rỉ sắt Myclobutanil, Mancozeb từ giai đoạn nụ hoa.',
        badge: 'Điều trị',
      },
    ],
  },
  Peach___Bacterial_spot: {
    name: 'Bệnh đốm vi khuẩn trên đào',
    pathogenType: 'BACTERIA',
    severityLevel: 'HIGH',
    schedules: [
      {
        id: 'peach-bacterial-care',
        title: 'Ngưng bón đạm & Vệ sinh tán',
        actionType: 'prune',
        intervalDay: 4,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Tạm ngưng phân đạm để tránh lộc non mềm yếu, dọn lá thủng lỗ rụng dưới gốc và giữ mô gốc ráo nước.',
        badge: 'Cách ly',
      },
      {
        id: 'peach-bacterial-treat',
        title: 'Phun trị đốm vi khuẩn đào',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun Nano Bạc / Booc-đô hoặc Oxytetracycline kết hợp Copper Hydroxide bảo vệ lộc non.',
        badge: 'Điều trị',
      },
    ],
  },
  Cherry___Powdery_mildew: {
    name: 'Bệnh phấn trắng trên cây anh đào',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    schedules: [
      {
        id: 'cherry-powdery-care',
        title: 'Tỉa chồi phủ phấn & Mở tán',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Cắt bỏ các chồi ngọn bị phủ lớp bột phấn trắng tiêu hủy, mở thoáng tán giúp nắng chiếu đều vào trong.',
        badge: 'Cách ly',
      },
      {
        id: 'cherry-powdery-treat',
        title: 'Phun trị phấn trắng anh đào',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun sữa tươi pha loãng (1:9) / Kali bicacbonat 0.3% hoặc lưu huỳnh Kumulus 80DF / Myclobutanil.',
        badge: 'Điều trị',
      },
    ],
  },
  Orange___Haunglongbing: {
    name: 'Bệnh vàng lá gân xanh (Citrus Greening)',
    pathogenType: 'BACTERIA',
    severityLevel: 'CRITICAL',
    schedules: [
      {
        id: 'orange-hlb-care',
        title: 'Cách ly kiểm soát đọt & Vườn cam',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:30',
        dosageNotes: '[Vệ sinh cách ly] Kiểm tra toàn vườn, đào bỏ tiêu hủy cây nhiễm nặng để bảo vệ cây khỏe vì vi khuẩn chưa chữa khỏi triệt để.',
        badge: 'Khẩn cấp',
      },
      {
        id: 'orange-hlb-treat',
        title: 'Diệt rầy chổng cánh truyền bệnh',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '17:00',
        dosageNotes: '[Điều trị bệnh] Phun dầu khoáng SK Enspray 99EC hoặc Buprofezin, Thiamethoxam mỗi đợt nhú đọt non diệt rầy chổng cánh.',
        badge: 'Kiểm soát',
      },
    ],
  },
  Squash___Powdery_mildew: {
    name: 'Bệnh phấn trắng trên cây bí',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    schedules: [
      {
        id: 'squash-powdery-care',
        title: 'Vặt lá già & Giữ khô tán chiều',
        actionType: 'prune',
        intervalDay: 3,
        reminderTime: '07:00',
        dosageNotes: '[Vệ sinh cách ly] Vặt bỏ lá già sát gốc bị phủ phấn trắng đem hủy; chỉ tưới sát gốc sáng sớm, không làm ướt lá buổi chiều.',
        badge: 'Cách ly',
      },
      {
        id: 'squash-powdery-treat',
        title: 'Phun trị phấn trắng cây bí',
        actionType: 'general',
        intervalDay: 5,
        reminderTime: '07:30',
        dosageNotes: '[Điều trị bệnh] Phun hỗn hợp baking soda (5g) + dầu ăn (5ml)/1 lít nước vào sáng sớm hoặc Hexaconazole / Difenoconazole.',
        badge: 'Điều trị',
      },
    ],
  },
};

const CROP_TO_GROUP_MAP: Record<string, string> = {
  TOMATO: 'group-vegetable',
  PEPPER: 'group-vegetable',
  POTATO: 'group-vegetable',
  SQUASH: 'group-vegetable',
  STRAWBERRY: 'group-fruit-berry',
  BLUEBERRY: 'group-fruit-berry',
  RASPBERRY: 'group-fruit-berry',
  APPLE: 'group-fruit-woody',
  PEACH: 'group-fruit-woody',
  CHERRY: 'group-fruit-woody',
  ORANGE: 'group-fruit-woody',
  GRAPE: 'group-fruit-woody',
  CORN: 'group-crop',
  SOYBEAN: 'group-crop',
};

const buildFallbackSchedulesForPlantType = (pt: PlantTypeDTO): DefaultScheduleTemplate[] => {
  const interval = pt.wateringIntervalDay && pt.wateringIntervalDay > 0 ? pt.wateringIntervalDay : 3;
  const lightNote = pt.lightRequirement ? ` Đảm bảo ${pt.lightRequirement.toLowerCase()}.` : '';
  return [
    {
      id: `pt-${pt.id}-water`,
      title: 'Tưới nước theo khuyến nghị',
      actionType: 'water',
      intervalDay: interval,
      reminderTime: '07:00',
      dosageNotes: `[Tưới nước] Tưới gốc định kỳ mỗi ${interval} ngày vào sáng sớm, kiểm tra thoát nước tốt.${lightNote}`.slice(
        0,
        280
      ),
      badge: 'Chuẩn loài',
    },
    {
      id: `pt-${pt.id}-fertilizer`,
      title: 'Bổ sung dinh dưỡng định kỳ',
      actionType: 'fertilizer',
      intervalDay: 14,
      reminderTime: '08:00',
      dosageNotes:
        '[Dinh dưỡng] Bón phân hữu cơ vi sinh hoặc NPK cân đối định kỳ giúp cây phát triển tán và bộ rễ khỏe.',
    },
  ];
};

const readPayloadSchedules = (
  payload?: Record<string, unknown>,
  firstBadge?: string
): DefaultScheduleTemplate[] => {
  const raw = payload?.defaultSchedules;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' ? item.id : `payload-sch-${idx}`,
      title: typeof item.title === 'string' ? item.title : 'Lịch chăm sóc mặc định',
      actionType: normalizeActionType(typeof item.actionType === 'string' ? item.actionType : undefined),
      intervalDay: typeof item.intervalDay === 'number' && item.intervalDay >= 1 ? item.intervalDay : 3,
      reminderTime: typeof item.reminderTime === 'string' ? item.reminderTime : '07:00',
      dosageNotes: typeof item.dosageNotes === 'string' ? item.dosageNotes : '',
      badge: idx === 0 ? firstBadge : undefined,
    }))
    .filter((s) => s.dosageNotes.trim().length > 0);
};

export const buildPlantTypePresets = (plantTypes: PlantTypeDTO[]): DefaultSchedulePresetGroup[] => {
  // Nếu API /plant-types chưa tải xong hoặc trống, dùng danh mục 14 loài tích hợp sẵn
  if (!plantTypes || plantTypes.length === 0) {
    return Object.entries(BUILTIN_PLANT_TYPE_META).map(([cropCode, meta]) => ({
      id: `plant-crop-${cropCode}`,
      name: meta.name,
      subtitle: meta.subtitle,
      category: 'plant',
      cropCode,
      schedules: BUILTIN_PLANT_TYPE_SCHEDULES[cropCode] ?? [],
    }));
  }

  return plantTypes.map((pt) => {
    const cropCode = pt.cropCode || matchPlantToCropCode(pt.commonName);
    const payloadSchedules = readPayloadSchedules(pt.payload, 'Chuẩn loài');
    const builtinSchedules = cropCode ? BUILTIN_PLANT_TYPE_SCHEDULES[cropCode] : undefined;

    const schedules =
      payloadSchedules.length > 0
        ? payloadSchedules
        : builtinSchedules ?? buildFallbackSchedulesForPlantType(pt);

    const quickParams =
      pt.payload && typeof pt.payload.quickParameters === 'object' && pt.payload.quickParameters !== null
        ? (pt.payload.quickParameters as Record<string, unknown>)
        : undefined;

    const wateringText =
      (typeof quickParams?.watering === 'string' && quickParams.watering) ||
      (pt.wateringIntervalDay ? `Chu kỳ tưới ${pt.wateringIntervalDay} ngày/lần` : '');

    return {
      id: `plant-type-${pt.id}`,
      name: pt.commonName,
      subtitle: wateringText || pt.description || 'Bộ lịch chăm sóc mặc định theo loại cây',
      category: 'plant',
      cropCode,
      schedules,
    };
  });
};

const extractAffectedCropCodesFromDisease = (diseaseCode: string): string[] => {
  const prefix = diseaseCode.split('___')[0]?.trim().toUpperCase();
  return prefix ? [prefix] : [];
};

const buildFallbackSchedulesForDisease = (d: DiseaseReferenceItem): DefaultScheduleTemplate[] => {
  const pathogen = (d.pathogenType ?? 'FUNGI').toUpperCase();
  const baseGroup =
    PATHOGEN_GROUP_PRESETS.find((g) => g.pathogenType === pathogen) ?? PATHOGEN_GROUP_PRESETS[0];
  return baseGroup.schedules.map((s, idx) => ({
    ...s,
    id: `${d.diseaseCode}-fallback-${idx}`,
  }));
};

export const buildDiseasePresets = (diseases: DiseaseReferenceItem[]): DefaultSchedulePresetGroup[] => {
  // Nếu API /disease chưa tải hoặc trống, dùng 25 bệnh tích hợp sẵn
  if (!diseases || diseases.length === 0) {
    const builtinSpecific: DefaultSchedulePresetGroup[] = Object.entries(
      BUILTIN_DISEASE_SCHEDULES
    ).map(([diseaseCode, entry]) => ({
      id: `disease-${diseaseCode}`,
      name: entry.name,
      subtitle: `Phác đồ điều trị chuẩn (${entry.pathogenType})`,
      category: 'disease',
      pathogenType: entry.pathogenType,
      severityLevel: entry.severityLevel,
      affectedCropCodes: extractAffectedCropCodesFromDisease(diseaseCode),
      schedules: entry.schedules,
    }));
    return [...PATHOGEN_GROUP_PRESETS, ...builtinSpecific];
  }

  const diseaseItems = diseases.filter(
    (d) => !d.diseaseCode.toLowerCase().includes('healthy')
  );

  const specificPresets: DefaultSchedulePresetGroup[] = diseaseItems.map((d) => {
    const fromDetail = readPayloadSchedules(d.detail ?? undefined);
    const builtin = BUILTIN_DISEASE_SCHEDULES[d.diseaseCode];
    const schedules =
      fromDetail.length > 0
        ? fromDetail
        : builtin?.schedules ?? buildFallbackSchedulesForDisease(d);

    return {
      id: `disease-${d.diseaseCode}`,
      name: d.commonName || builtin?.name || d.diseaseCode,
      subtitle: d.scientificName
        ? `${d.scientificName} (${d.pathogenType || 'Bệnh hại'})`
        : 'Phác đồ chăm sóc và điều trị bệnh theo chuẩn hệ thống',
      category: 'disease',
      pathogenType: d.pathogenType ?? builtin?.pathogenType,
      severityLevel: d.severityLevel ?? builtin?.severityLevel,
      affectedCropCodes: extractAffectedCropCodesFromDisease(d.diseaseCode),
      schedules,
    };
  });

  return [...PATHOGEN_GROUP_PRESETS, ...specificPresets];
};

export const getRecommendedPresetsForPlant = (
  plant: PlantDTO | undefined,
  plantTypes: PlantTypeDTO[],
  plantTypePresets: DefaultSchedulePresetGroup[],
  diseasePresets: DefaultSchedulePresetGroup[],
  latestDiagnosis?: AIDiagnosisHistoryItemDTO | null
): RecommendedPresetsResult => {
  if (!plant) {
    return {
      matchedPlantTypePresetId: plantTypePresets[0]?.id,
      matchedGroupPresetId: 'group-indoor',
      suggestedTab: 'plant',
    };
  }

  let matchedPlantType = plant.plantTypeId
    ? plantTypes.find((pt) => pt.id === plant.plantTypeId)
    : undefined;

  const inferredCropCode = matchedPlantType?.cropCode || matchPlantToCropCode(plant.plantName);
  if (!matchedPlantType && inferredCropCode) {
    matchedPlantType = plantTypes.find((pt) => pt.cropCode === inferredCropCode);
  }

  const matchedPreset = matchedPlantType
    ? plantTypePresets.find((p) => p.id === `plant-type-${matchedPlantType!.id}`)
    : inferredCropCode
    ? plantTypePresets.find((p) => p.cropCode === inferredCropCode)
    : undefined;

  const matchedPlantTypePresetId = matchedPreset?.id ?? plantTypePresets[0]?.id;
  const matchedGroupPresetId =
    (inferredCropCode && CROP_TO_GROUP_MAP[inferredCropCode]) || 'group-indoor';

  let matchedDiseasePresetId: string | undefined;
  if (latestDiagnosis?.diseaseCode && !latestDiagnosis.diseaseCode.toLowerCase().includes('healthy')) {
    const found = diseasePresets.find((d) => d.id === `disease-${latestDiagnosis.diseaseCode}`);
    if (found) matchedDiseasePresetId = found.id;
  }

  if (plant.healthStatus === 'DISEASED' && matchedDiseasePresetId) {
    return {
      matchedCropCode: inferredCropCode,
      matchedPlantTypePresetId,
      matchedGroupPresetId,
      matchedDiseasePresetId,
      suggestedTab: 'disease',
    };
  }

  return {
    matchedCropCode: inferredCropCode,
    matchedPlantTypePresetId,
    matchedGroupPresetId,
    matchedDiseasePresetId,
    suggestedTab: matchedPreset ? 'plant' : 'group',
  };
};
