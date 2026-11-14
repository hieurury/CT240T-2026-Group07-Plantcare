// scripts/generate-seeds.js
// Script sinh du lieu seed cho 14 plant_types va 38 diseases theo docs/DISEASES_DATASET_SPEC.md

const fs = require('fs');
const path = require('path');

const SUPABASE_STORAGE_DISEASES = 'https://bqkurddcpedlfgndwczi.supabase.co/storage/v1/object/public/avatars/diseases/';
const SUPABASE_STORAGE_GUIDES = 'https://bqkurddcpedlfgndwczi.supabase.co/storage/v1/object/public/avatars/guides/';

const PLANT_TYPES = [
  {
    commonName: 'Cây Cà Chua',
    scienificName: 'Solanum lycopersicum',
    description: 'Cây cà chua là loại cây thực phẩm phổ biến, ưa sáng, cần tưới nước đều đặn và đất tơi xốp giàu dinh dưỡng.',
    lightRequirement: 'Nắng trực tiếp 6-8 giờ/ngày',
    wateringIntervalDay: 2,
    soilType: 'Đất thịt nhẹ, tơi xốp, thoát nước tốt, pH 6.0 - 6.8',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-ca-chua.jpg'
  },
  {
    commonName: 'Cây Ớt / Ớt chuông',
    scienificName: 'Capsicum annuum',
    description: 'Cây ớt và ớt chuông ưa nhiệt độ ấm áp, ánh sáng đầy đủ và đất thoát nước tốt để tránh thối rễ.',
    lightRequirement: 'Nắng toàn phần 6-8 giờ/ngày',
    wateringIntervalDay: 3,
    soilType: 'Đất pha cát hoặc đất thịt nhẹ, pH 6.0 - 7.0',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-ot.jpg'
  },
  {
    commonName: 'Cây Khoai tây',
    scienificName: 'Solanum tuberosum',
    description: 'Cây khoai tây phát triển củ dưới lòng đất, cần đất tơi xốp, vun gốc định kỳ và tránh ngập úng.',
    lightRequirement: 'Ánh sáng đầy đủ 6 giờ/ngày',
    wateringIntervalDay: 3,
    soilType: 'Đất thịt pha cát, tơi xốp, giàu mùn hữu cơ, pH 5.0 - 6.0',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-khoai-tay.jpg'
  },
  {
    commonName: 'Cây Dâu tây',
    scienificName: 'Fragaria × ananassa',
    description: 'Cây dâu tây ưa mát mẻ, thích hợp trồng chậu hoặc luống phủ rơm, cần độ ẩm ổn định.',
    lightRequirement: 'Nắng tán xạ hoặc nắng trực tiếp 5-6 giờ/ngày',
    wateringIntervalDay: 2,
    soilType: 'Đất mùn tơi xốp, giữ ẩm tốt nhưng thoát nước nhanh, pH 5.5 - 6.5',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-dau-tay.jpg'
  },
  {
    commonName: 'Cây Ngô (Bắp)',
    scienificName: 'Zea mays',
    description: 'Cây ngô là cây lương thực thân thảo lớn, rễ chân kiềng, cần nhiều ánh sáng và dinh dưỡng đạm - kali.',
    lightRequirement: 'Nắng toàn phần trên 8 giờ/ngày',
    wateringIntervalDay: 3,
    soilType: 'Đất phù sa hoặc đất thịt giàu dinh dưỡng, pH 5.8 - 7.0',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-ngo.jpg'
  },
  {
    commonName: 'Cây Nho',
    scienificName: 'Vitis vinifera',
    description: 'Cây nho là cây thân leo lâu năm, cần giàn đỡ chắc chắn, ưa khí hậu khô ráo nhiều nắng và thoát nước tốt.',
    lightRequirement: 'Nắng trực tiếp 7-8 giờ/ngày',
    wateringIntervalDay: 4,
    soilType: 'Đất pha cát hoặc đất sỏi tơi xốp sâu, thoát nước cực tốt, pH 6.0 - 7.0',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-nho.jpg'
  },
  {
    commonName: 'Cây Táo',
    scienificName: 'Malus domestica',
    description: 'Cây táo là cây ăn quả ôn đới, tán rộng, cần cắt tỉa thông thoáng và quét vôi gốc phòng nấm bệnh.',
    lightRequirement: 'Nắng trực tiếp 6-8 giờ/ngày',
    wateringIntervalDay: 4,
    soilType: 'Đất thịt pha sét nhẹ giàu hữu cơ, thoát nước tốt, pH 6.0 - 7.0',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-tao.jpg'
  },
  {
    commonName: 'Cây Đào',
    scienificName: 'Prunus persica',
    description: 'Cây đào ưa đất cao ráo, rất sợ úng rễ, cần cắt tỉa cành định kỳ để kích thích nảy chồi hoa mới.',
    lightRequirement: 'Nắng toàn phần 6-8 giờ/ngày',
    wateringIntervalDay: 4,
    soilType: 'Đất thịt pha cát sâu, ráo nước, pH 6.0 - 6.5',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-dao.jpg'
  },
  {
    commonName: 'Cây Anh đào (Cherry)',
    scienificName: 'Prunus avium',
    description: 'Cây anh đào (cherry) ưa khí hậu mát mẻ, đất tơi xốp giàu dinh dưỡng và độ thông thoáng cao.',
    lightRequirement: 'Nắng trực tiếp 6-8 giờ/ngày',
    wateringIntervalDay: 3,
    soilType: 'Đất thịt pha cát sâu, thoát nước tốt, giàu mùn, pH 6.2 - 6.8',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-anh-dao.jpg'
  },
  {
    commonName: 'Cây Cam / Chanh / Quýt',
    scienificName: 'Citrus sinensis',
    description: 'Cây họ có múi (cam, quýt, chanh, bưởi) cần đất tơi xốp, giữ ẩm tốt, phòng trừ rầy chổng cánh và nấm gốc.',
    lightRequirement: 'Nắng toàn phần 6-8 giờ/ngày',
    wateringIntervalDay: 3,
    soilType: 'Đất thịt nhẹ, đất phù sa tầng canh tác dày, pH 5.5 - 6.5',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-cam-quyt.jpg'
  },
  {
    commonName: 'Cây Bí / Bí đỏ',
    scienificName: 'Cucurbita pepo',
    description: 'Cây bí đỏ là cây leo hoặc bò đất sinh trưởng nhanh, phiến lá lớn cần nhiều nước nhưng chậu/luống phải thoát nước tốt.',
    lightRequirement: 'Nắng trực tiếp 6-8 giờ/ngày',
    wateringIntervalDay: 2,
    soilType: 'Đất thịt giàu mùn hữu cơ, tơi xốp, giữ ẩm tốt, pH 6.0 - 6.8',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-bi-do.jpg'
  },
  {
    commonName: 'Cây Đậu nành (Đậu tương)',
    scienificName: 'Glycine max',
    description: 'Cây họ đậu có nốt sần rễ cố định đạm sinh học, giúp cải tạo đất, cần bón lân kích thích phát triển bộ rễ.',
    lightRequirement: 'Nắng toàn phần 6-8 giờ/ngày',
    wateringIntervalDay: 3,
    soilType: 'Đất thịt pha cát hoặc đất phù sa màu mỡ, pH 6.0 - 6.8',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-dau-nanh.jpg'
  },
  {
    commonName: 'Cây Việt quất',
    scienificName: 'Vaccinium corymbosum',
    description: 'Cây việt quất là cây bụi đặc thù ưa đất chua (pH 4.5 - 5.5), giá thể vỏ thông/rêu than bùn, rễ chùm ăn nông.',
    lightRequirement: 'Nắng toàn phần hoặc bán râm nhẹ 6 giờ/ngày',
    wateringIntervalDay: 2,
    soilType: 'Đất chua giàu chất hữu cơ, than bùn (Peat moss), pH 4.5 - 5.5',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-viet-quat.jpg'
  },
  {
    commonName: 'Cây Mâm xôi',
    scienificName: 'Rubus idaeus',
    description: 'Cây mâm xôi là cây bụi có cành leo mềm mại, cần giàn đỡ, cành ra quả sau 1 năm và ưa đất mát ẩm ráo rễ.',
    lightRequirement: 'Nắng trực tiếp 6-7 giờ/ngày',
    wateringIntervalDay: 3,
    soilType: 'Đất mùn tơi xốp sâu, thoát nước tốt, pH 5.6 - 6.5',
    defaultImageUrl: SUPABASE_STORAGE_GUIDES + 'cay-mam-xoi.jpg'
  }
];

const DISEASES = [
  // 1. Tomato
  {
    diseaseCode: 'Tomato___Bacterial_spot',
    commonName: 'Bệnh đốm vi khuẩn trên cà chua',
    scientificName: 'Xanthomonas campestris pv. vesicatoria',
    pathogenType: 'BACTERIA',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___Bacterial_spot.jpg',
    symptoms: 'Xuất hiện các đốm nhỏ úng nước 1-3mm màu nâu sẫm đến đen ở cả 2 mặt lá, xung quanh có quầng vàng tươi. Bệnh nặng làm phiến lá khô giòn rách nát, rụng lá nhanh.',
    treatmentProtocol: 'Bước 1: Vặt bỏ lá bệnh sát gốc, không tưới phun mưa vào chiều tối.\nBước 2: Phun Nano Đồng nồng độ 30ppm hoặc chế phẩm vi khuẩn đối kháng Bacillus subtilis.\nBước 3: Phun luân phiên thuốc gốc đồng kết hợp kháng sinh Kasugamycin (Kasumin 2SL) hoặc Copper Hydroxide.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Xanthomonas campestris pv. vesicatoria' },
        { label: 'Cây ảnh hưởng', value: 'Cà chua, ớt' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Đốm nhỏ 1-3mm màu nâu sẫm đến đen có quầng vàng viền quanh',
        'Mặt dưới vết bệnh có dấu hiệu úng nước ngậm dầu',
        'Lá khô giòn, rụng nhanh từ gốc lên ngọn trơ cành'
      ],
      causes: [
        'Vi khuẩn xâm nhập qua khí khổng hoặc vết thương cơ giới',
        'Nhiệt độ cao 25-30°C kèm mưa nhiều hoặc tưới phun mưa chiều tối',
        'Mật độ trồng quá dày, vườn kém thông thoáng'
      ],
      prevention: [
        'Sử dụng hạt giống sạch bệnh hoặc ngâm nước nóng 50°C trong 25 phút',
        'Tưới sát gốc vào sáng sớm, tuyệt đối không tưới ướt tán lá ban đêm',
        'Luân canh cây trồng khác họ cà ít nhất 2 năm'
      ],
      affectedPlants: ['Cây Cà Chua', 'Cây Ớt / Ớt chuông'],
      relatedIds: ['Tomato___Early_blight', 'Tomato___Late_blight', 'Pepper___Bacterial_spot']
    }
  },
  {
    diseaseCode: 'Tomato___Early_blight',
    commonName: 'Bệnh đốm vòng cháy lá sớm cà chua',
    scientificName: 'Alternaria solani',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___Early_blight.jpg',
    symptoms: 'Vết bệnh hình tròn màu nâu sẫm có các vòng tròn đồng tâm như bia bắn đạn, thịt lá xung quanh ngả vàng, xuất hiện trước tiên ở tầng lá già sát gốc.',
    treatmentProtocol: 'Bước 1: Tỉa bỏ toàn bộ lá già sát mặt đất, vệ sinh mặt luống chậu.\nBước 2: Phun tinh dầu Neem (5ml/lít) kết hợp nước rửa chén sinh học 5 ngày/lần.\nBước 3: Phun Mancozeb (Dithane M-45), Chlorothalonil hoặc Difenoconazole.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Alternaria solani' },
        { label: 'Cây ảnh hưởng', value: 'Cà chua, khoai tây' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Vết bệnh tròn có các đường vân gờ vòng tròn đồng tâm đặc trưng',
        'Thịt lá bao quanh vết bệnh chuyển vàng úa',
        'Bệnh khởi phát từ các tầng lá già dưới thấp sát mặt đất'
      ],
      causes: [
        'Bào tử nấm Alternaria tồn lưu trong đất và tàn dư lá bệnh',
        'Thời tiết ấm ẩm luân phiên mưa nắng thất thường',
        'Đất bắn lên mặt lá khi tưới hoặc mưa to'
      ],
      prevention: [
        'Tỉa sạch lá sát gốc trong bán kính 20cm từ mặt đất',
        'Phủ rơm hoặc màng phủ nông nghiệp cách ly đất với lá',
        'Phun phòng ngừa nấm đối kháng Trichoderma định kỳ'
      ],
      affectedPlants: ['Cây Cà Chua', 'Cây Khoai tây'],
      relatedIds: ['Tomato___Late_blight', 'Potato___Early_blight', 'Tomato___Septoria_leaf_spot']
    }
  },
  {
    diseaseCode: 'Tomato___Late_blight',
    commonName: 'Bệnh mốc sương (sương mai) cà chua',
    scientificName: 'Phytophthora infestans',
    pathogenType: 'FUNGI',
    severityLevel: 'CRITICAL',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___Late_blight.jpg',
    symptoms: 'Đốm úng nước xanh xám loang nhanh thành mảng nâu đen. Mặt dưới lá phủ lớp mốc trắng mịn như sương muối khi ẩm. Thân bị thâm đen gãy rạp.',
    treatmentProtocol: 'Bước 1: Cách ly khẩn cấp cây bệnh, cắt bỏ cành lá nhiễm bệnh tiêu hủy, ngưng tưới phun tán lá.\nBước 2: Phun Nano Bạc 50ppm hoặc dịch tỏi ớt diệt bào tử phát tán.\nBước 3: Phun Ridomil Gold 68WG (Metalaxyl + Mancozeb) hoặc Aliette 800WG.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Phytophthora infestans' },
        { label: 'Cây ảnh hưởng', value: 'Cà chua, khoai tây' },
        { label: 'Mức độ', value: 'Rất nguy hiểm' }
      ],
      symptoms: [
        'Vết hoại tử nâu đen lớn lan rất nhanh từ chóp hoặc mép lá',
        'Màng tơ nấm trắng mịn như sương muối phủ ở mặt dưới phiến lá ẩm',
        'Thân cây xuất hiện vệt thâm đen dài, giòn gãy đột ngột'
      ],
      causes: [
        'Nấm thủy sinh Oomycete phát tán qua gió và giọt nước',
        'Nhiệt độ mát 18-22°C kèm độ ẩm không khí rất cao >90% (nhiều sương mù)',
        'Cây trồng sát nhau không có độ lưu thông gió'
      ],
      prevention: [
        'Cách ly chậu bệnh ngay, giảm độ ẩm tối đa',
        'Chỉ tưới nhẹ vào gốc vào buổi sáng',
        'Phun thuốc nội hấp gốc Metalaxyl phòng ngừa khi trời nồm ẩm kéo dài'
      ],
      affectedPlants: ['Cây Cà Chua', 'Cây Khoai tây'],
      relatedIds: ['Tomato___Early_blight', 'Potato___Late_blight']
    }
  },
  {
    diseaseCode: 'Tomato___Leaf_Mold',
    commonName: 'Bệnh mốc lá cà chua',
    scientificName: 'Passalora fulva',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___Leaf_Mold.jpg',
    symptoms: 'Mặt trên lá có đốm vàng nhạt không rõ viền, mặt dưới phủ lớp nấm mốc mịn màu xám ô-liu đến nâu mượt như nhung.',
    treatmentProtocol: 'Bước 1: Giảm ẩm độ không khí (<80%), tăng độ thông gió nhà kính/vườn.\nBước 2: Phun nấm đối kháng Trichoderma harzianum định kỳ hàng tuần.\nBước 3: Phun Azoxystrobin (Amistar 250SC) hoặc Difenoconazole.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Passalora fulva' },
        { label: 'Cây ảnh hưởng', value: 'Cà chua' },
        { label: 'Mức độ', value: 'Trung bình' }
      ],
      symptoms: [
        'Đốm màu vàng nhạt hoặc xanh lục nhạt loang lổ ở mặt trên lá',
        'Lớp mốc mịn như nhung màu nâu ô-liu ở mặt dưới phiến lá',
        'Lá già chuyển vàng khô rụi dần nhưng vẫn dính trên cành'
      ],
      causes: [
        'Độ ẩm không khí cao trên 85% trong nhà kính hoặc mùa mưa nồm',
        'Không gian kín gió, khoảng cách chậu quá chật chội'
      ],
      prevention: [
        'Tăng cường thông gió, giảm độ ẩm không khí dưới 80%',
        'Tưới nhỏ giọt tránh làm ướt phiến lá',
        'Phun nấm đối kháng Trichoderma định kỳ'
      ],
      affectedPlants: ['Cây Cà Chua'],
      relatedIds: ['Tomato___Early_blight', 'Tomato___Septoria_leaf_spot']
    }
  },
  {
    diseaseCode: 'Tomato___Septoria_leaf_spot',
    commonName: 'Bệnh đốm lá Septoria cà chua',
    scientificName: 'Septoria lycopersici',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___Septoria_leaf_spot.jpg',
    symptoms: 'Dày đặc đốm tròn nhỏ 2-3mm tâm màu xám tro viền nâu đen đậm, bên trong có chấm đen nhỏ li ti (quả thể nấm).',
    treatmentProtocol: 'Bước 1: Tỉa sạch lá bệnh dưới thấp, phủ rơm cách ly đất với lá.\nBước 2: Phun baking soda (5g/lít) kết hợp dầu khoáng SK Enspray 99EC.\nBước 3: Phun Copper Oxychloride hoặc Chlorothalonil 7 ngày/lần.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Septoria lycopersici' },
        { label: 'Cây ảnh hưởng', value: 'Cà chua' },
        { label: 'Mức độ', value: 'Trung bình' }
      ],
      symptoms: [
        'Vô số đốm tròn nhỏ li ti đường kính 2-3mm rải đều mặt lá',
        'Tâm đốm xám tro, viền màu nâu đậm hoặc đen sắc nét',
        'Chấm đen quả thể nấm tí hon nhìn rõ ở tâm đốm'
      ],
      causes: [
        'Bào tử nấm lây lan từ tàn dư lá vụ trước qua giọt bắn nước',
        'Thời tiết ẩm ướt, nhiệt độ ấm áp 20-25°C'
      ],
      prevention: [
        'Vặt bỏ lá bệnh sát gốc, phủ rơm bề mặt chậu',
        'Tránh tưới nước bắn từ đất lên lá',
        'Phun Nano Đồng hoặc Chlorothalonil phòng ngừa'
      ],
      affectedPlants: ['Cây Cà Chua'],
      relatedIds: ['Tomato___Early_blight', 'Tomato___Target_Spot']
    }
  },
  {
    diseaseCode: 'Tomato___Spider_mites',
    commonName: 'Nhện đỏ hại lá cà chua',
    scientificName: 'Tetranychus urticae',
    pathogenType: 'PEST',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___Spider_mites.jpg',
    symptoms: 'Mặt trên lá lấm tấm chấm vàng li ti như hạt cát, lá xỉn màu giòn rụm; mặt dưới lá có mạng tơ mỏng và nhiều con nhện đỏ li ti chích hút nhựa.',
    treatmentProtocol: 'Bước 1: Dùng vòi xịt nước áp lực rửa sạch mặt dưới lá vào sáng sớm.\nBước 2: Phun dầu Neem nguyên chất ép lạnh 3 ngày/lần diệt trứng nhện.\nBước 3: Phun luân phiên thuốc đặc trị nhện Abamectin (Reasgant 3.6EC) hoặc Ortus 5SC.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Tetranychus urticae (Nhện đỏ)' },
        { label: 'Cây ảnh hưởng', value: 'Cà chua, ớt, dâu tây' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Lấm tấm vô số chấm trắng hoặc vàng nhỏ li ti như cát rắc trên mặt lá',
        'Mặt dưới có mạng tơ mỏng dính bám đầy chồi và đọt non',
        'Lá xơ xác, mất màu xanh bóng, giòn khô và rụng sớm'
      ],
      causes: [
        'Thời tiết hanh khô, nhiệt độ cao, độ ẩm không khí thấp',
        'Nhện đỏ sinh sản cực nhanh chu kỳ 5-7 ngày/lứa'
      ],
      prevention: [
        'Xịt nước áp lực rửa mặt dưới tán lá vào buổi sáng',
        'Phun dầu Neem hữu cơ định kỳ phòng ngừa',
        'Tăng độ ẩm không khí xung quanh chậu cây'
      ],
      affectedPlants: ['Cây Cà Chua', 'Cây Ớt / Ớt chuông', 'Cây Dâu tây'],
      relatedIds: ['Tomato___Early_blight', 'Tomato___Tomato_mosaic_virus']
    }
  },
  {
    diseaseCode: 'Tomato___Target_Spot',
    commonName: 'Bệnh đốm mắt cua trên cà chua',
    scientificName: 'Corynespora cassiicola',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___Target_Spot.jpg',
    symptoms: 'Đốm tròn màu nâu sáng có vân đồng tâm rõ nét bao bọc bởi quầng vàng rộng, nhìn giống mắt cua hoặc bia mục tiêu.',
    treatmentProtocol: 'Bước 1: Thu gom lá bệnh rơi rụng tiêu hủy, giữ khoảng cách trồng thoáng.\nBước 2: Phun phân bón Canxi - Bo hữu cơ tăng độ dày biểu bì lá.\nBước 3: Phun Pyraclostrobin, Boscalid hoặc Tebuconazole.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Corynespora cassiicola' },
        { label: 'Cây ảnh hưởng', value: 'Cà chua' },
        { label: 'Mức độ', value: 'Trung bình' }
      ],
      symptoms: [
        'Đốm tròn màu nâu có vân đồng tâm sắc sảo giống hình mắt cua',
        'Quầng viền vàng tươi bao quanh đốm bệnh rộng',
        'Lá già rụng sớm, quả non xuất hiện đốm tròn trũng lõm màu nâu'
      ],
      causes: [
        'Nhiệt độ ấm 25-30°C kèm độ ẩm cao kéo dài',
        'Bón phân mất cân đối thiếu canxi làm mỏng tế bào lá'
      ],
      prevention: [
        'Dọn sạch tàn dư lá rụng quanh gốc cây',
        'Bổ sung phân bón lá Canxi - Bo hữu cơ',
        'Phun thuốc phòng trừ nấm phổ rộng khi mới chớm đốm'
      ],
      affectedPlants: ['Cây Cà Chua'],
      relatedIds: ['Tomato___Early_blight', 'Tomato___Septoria_leaf_spot']
    }
  },
  {
    diseaseCode: 'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
    commonName: 'Bệnh virus xoăn vàng lá cà chua',
    scientificName: 'Tomato yellow leaf curl virus',
    pathogenType: 'VIRUS',
    severityLevel: 'CRITICAL',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___Tomato_Yellow_Leaf_Curl_Virus.jpg',
    symptoms: 'Đọt non co cụm, mép lá cong queo cuộn đứng hình lòng thuyền, lá vàng chanh dày giòn. Cây còi cọc không ra hoa đậu quả.',
    treatmentProtocol: 'Bước 1: Nhổ bỏ tiêu hủy cây bệnh để cắt nguồn virus lây lan.\nBước 2: Treo bẫy dính màu vàng tiêu diệt bọ phấn trắng (véc-tơ truyền bệnh).\nBước 3: Phun Dinotefuran (Oshin) hoặc Pymetrozine trừ bọ phấn trắng.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Tomato yellow leaf curl virus (TYLCV)' },
        { label: 'Cây ảnh hưởng', value: 'Cà chua, ớt' },
        { label: 'Mức độ', value: 'Rất nguy hiểm' }
      ],
      symptoms: [
        'Mép phiến lá cuộn đứng ngược lên trên hình chiếc thìa/lòng thuyền',
        'Lá ngọn màu vàng chanh, phiến lá dày, cứng và giòn dễ gãy',
        'Cây còi cọc, đốt thân ngắn lại, hoa rụng hàng loạt không đậu quả'
      ],
      causes: [
        'Virus truyền qua bọ phấn trắng (Bemisia tabaci) chích hút',
        'Virus không thể điều trị bằng thuốc hóa học một khi đã nhiễm'
      ],
      prevention: [
        'Treo bẫy dính vàng tiêu diệt bọ phấn trắng triệt để',
        'Nhổ bỏ cây nhiễm bệnh sớm để cắt đứt nguồn lây lan',
        'Phun thuốc phòng trừ bọ phấn trắng định kỳ'
      ],
      affectedPlants: ['Cây Cà Chua', 'Cây Ớt / Ớt chuông'],
      relatedIds: ['Tomato___Tomato_mosaic_virus', 'Pepper___Bacterial_spot']
    }
  },
  {
    diseaseCode: 'Tomato___Tomato_mosaic_virus',
    commonName: 'Bệnh virus khảm lá cà chua',
    scientificName: 'Tomato mosaic virus',
    pathogenType: 'VIRUS',
    severityLevel: 'CRITICAL',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___Tomato_mosaic_virus.jpg',
    symptoms: 'Phiến lá loang lổ mảng xanh đậm xen kẽ vàng nhạt dạng khảm gạch, mặt lá gồ ghề phồng rộp, lá nhỏ hẹp như sợi dây giày.',
    treatmentProtocol: 'Bước 1: Nhổ tiêu hủy cây bệnh, rửa tay và khử trùng kéo cắt bằng cồn 70 độ.\nBước 2: Bổ sung axit amin và phân vi lượng nâng cao đề kháng.\nBước 3: Phun Chitosan kích hoạt hệ thống miễn dịch tự vệ của cây.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Tomato mosaic virus (ToMV)' },
        { label: 'Cây ảnh hưởng', value: 'Cà chua, ớt, thuốc lá' },
        { label: 'Mức độ', value: 'Rất nguy hiểm' }
      ],
      symptoms: [
        'Mặt lá loang lổ xen kẽ các mảng màu xanh đậm và vàng nhạt như gạch khảm',
        'Bề mặt phiến lá phồng rộp, gồ ghề bất thường',
        'Lá ngọn biến dạng nhỏ hẹp kéo dài như sợi dây giày'
      ],
      causes: [
        'Lây lan cực mạnh qua tiếp xúc cơ học, dụng cụ tỉa cành, bàn tay người',
        'Tồn lưu lâu trong hạt giống và tàn dư rễ cây'
      ],
      prevention: [
        'Khử trùng kéo tỉa và chậu trồng bằng cồn 70° sau mỗi lần dùng',
        'Nhổ bỏ tiêu hủy cây bệnh ngay khi phát hiện triệu chứng',
        'Không hút thuốc lá hoặc chạm vào cây khi chưa rửa tay xà phòng'
      ],
      affectedPlants: ['Cây Cà Chua', 'Cây Ớt / Ớt chuông'],
      relatedIds: ['Tomato___Tomato_Yellow_Leaf_Curl_Virus']
    }
  },
  {
    diseaseCode: 'Tomato___healthy',
    commonName: 'Cây cà chua khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Tomato___healthy.jpg',
    symptoms: 'Phiến lá màu xanh tươi đồng nhất, phẳng mịn, không có đốm nấm hay sâu hại, đọt non vươn thẳng phát triển tốt.',
    treatmentProtocol: 'Bước 1: Duy trì tưới ẩm gốc vào buổi sáng khi đất mặt khô ráo.\nBước 2: Bón phân hữu cơ vi sinh định kỳ 15 ngày/lần.\nBước 3: Phun phòng ngừa tinh dầu Neem định kỳ 10 ngày/lần.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Cà chua' }],
      symptoms: ['Lá xanh đều, không đốm nấm, ngọn vươn tốt'],
      causes: [],
      prevention: ['Duy trì chế độ tưới nước và dinh dưỡng đều đặn'],
      affectedPlants: ['Cây Cà Chua'],
      relatedIds: []
    }
  },

  // 2. Pepper
  {
    diseaseCode: 'Pepper___Bacterial_spot',
    commonName: 'Bệnh đốm vi khuẩn trên ớt',
    scientificName: 'Xanthomonas campestris pv. vesicatoria',
    pathogenType: 'BACTERIA',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Pepper___Bacterial_spot.jpg',
    symptoms: 'Đốm nhỏ 1-3mm màu nâu đen, mặt dưới lá có viền úng nước ngậm dầu. Lá vàng nhanh và rụng hàng loạt từ dưới lên trơ cành.',
    treatmentProtocol: 'Bước 1: Thu dọn lá rụng, ngưng tưới phun nước lên ngọn vào ban đêm.\nBước 2: Phun chế phẩm Nano Bạc hoặc dịch tỏi ớt ức chế vi khuẩn.\nBước 3: Phun Copper Hydroxide kết hợp kháng sinh Kasugamycin.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Xanthomonas campestris pv. vesicatoria' },
        { label: 'Cây ảnh hưởng', value: 'Ớt, ớt chuông' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Đốm nhỏ tròn hoặc góc cạnh 1-3mm màu nâu sẫm trên lá',
        'Mặt dưới lá có vết úng nước nhờn ngậm dầu',
        'Lá vàng nhanh và rụng hàng loạt từ dưới lên'
      ],
      causes: [
        'Vi khuẩn phát tán qua hạt mưa và nước tưới té văng',
        'Nhiệt độ nóng ẩm 25-30°C'
      ],
      prevention: [
        'Thu dọn lá rụng, giữ mặt đất luống sạch sẽ',
        'Tưới nước sát gốc vào sáng sớm',
        'Phun phòng bằng dung dịch Nano Bạc hoặc Booc-đô'
      ],
      affectedPlants: ['Cây Ớt / Ớt chuông', 'Cây Cà Chua'],
      relatedIds: ['Tomato___Bacterial_spot']
    }
  },
  {
    diseaseCode: 'Pepper___healthy',
    commonName: 'Cây ớt khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Pepper___healthy.jpg',
    symptoms: 'Lá xanh bóng bẩy, dày dặn, tán lá xòe đều, không có vết cháy viền hay cong queo.',
    treatmentProtocol: 'Bước 1: Đặt chậu nơi đón 6-8 tiếng nắng, tưới nước thoát đáy tốt.\nBước 2: Bón phân hữu cơ vi sinh định kỳ 2 tuần/lần.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Ớt' }],
      symptoms: ['Tán lá bóng khỏe, hoa quả đậu đều'],
      causes: [],
      prevention: ['Tưới nước đủ ẩm và bón phân định kỳ'],
      affectedPlants: ['Cây Ớt / Ớt chuông'],
      relatedIds: []
    }
  },

  // 3. Potato
  {
    diseaseCode: 'Potato___Early_blight',
    commonName: 'Bệnh đốm vòng cháy lá sớm khoai tây',
    scientificName: 'Alternaria solani',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Potato___Early_blight.jpg',
    symptoms: 'Đốm hoại tử màu nâu đen có vân vòng đồng tâm xuất hiện trên các lá già sát đất, phiến lá khô giòn dễ rách.',
    treatmentProtocol: 'Bước 1: Tỉa bỏ lá già sát đất, vun luống đất cao giữ rễ thông thoáng.\nBước 2: Phun nấm đối kháng Trichoderma kết hợp tinh dầu Neem.\nBước 3: Phun Mancozeb, Difenoconazole hoặc Chlorothalonil.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Alternaria solani' },
        { label: 'Cây ảnh hưởng', value: 'Khoai tây, cà chua' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Đốm nâu sẫm vân vòng tròn đồng tâm như bia bắn đạn',
        'Xuất hiện trước tiên trên tầng lá sát mặt đất',
        'Lá khô giòn và dễ rách khi có gió'
      ],
      causes: [
        'Nấm tồn dư trong đất và tàn dư củ vụ trước',
        'Nhiệt độ ấm và độ ẩm xen kẽ'
      ],
      prevention: [
        'Vun luống cao, dọn sạch lá già dưới gốc',
        'Luân canh không trồng liên tiếp cây họ Cà'
      ],
      affectedPlants: ['Cây Khoai tây', 'Cây Cà Chua'],
      relatedIds: ['Potato___Late_blight', 'Tomato___Early_blight']
    }
  },
  {
    diseaseCode: 'Potato___Late_blight',
    commonName: 'Bệnh mốc sương khoai tây',
    scientificName: 'Phytophthora infestans',
    pathogenType: 'FUNGI',
    severityLevel: 'CRITICAL',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Potato___Late_blight.jpg',
    symptoms: 'Đốm úng nước loang nhanh từ mép lá, màu nâu đen ẩm ướt; mặt dưới có tơ mốc trắng khi trời ẩm. Thân thối đen, củ ung thối.',
    treatmentProtocol: 'Bước 1: Cắt bỏ cành thối tiêu hủy ngay, ngưng tưới phun sương.\nBước 2: Phun Nano Đồng hoặc dịch chiết vỏ liễu trắng.\nBước 3: Phun khẩn cấp Cymoxanil, Propamocarb hoặc Metalaxyl.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Phytophthora infestans' },
        { label: 'Cây ảnh hưởng', value: 'Khoai tây, cà chua' },
        { label: 'Mức độ', value: 'Rất nguy hiểm' }
      ],
      symptoms: [
        'Đốm úng nước loang rộng từ mép lá, màu nâu đen nhũn ướt',
        'Lớp mốc trắng xuất hiện ở mặt dưới phiến lá trong điều kiện ẩm sương',
        'Thân cây thối đen gục ngã, củ khoai tây bị thối nâu khô xốp bên trong'
      ],
      causes: [
        'Nấm Oomycete phát triển bùng nổ khi nhiệt độ 15-20°C kèm ẩm độ >90%'
      ],
      prevention: [
        'Trồng bằng củ giống sạch bệnh',
        'Vun gốc đất cao che kín củ',
        'Phun thuốc phòng ngừa gốc đồng hoặc Ridomil Gold khi thời tiết lạnh ẩm'
      ],
      affectedPlants: ['Cây Khoai tây', 'Cây Cà Chua'],
      relatedIds: ['Tomato___Late_blight', 'Potato___Early_blight']
    }
  },
  {
    diseaseCode: 'Potato___healthy',
    commonName: 'Cây khoai tây khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Potato___healthy.jpg',
    symptoms: 'Tán lá rậm rạp xanh thẫm, cuống lá cứng cáp, bề mặt phiến lá phẳng mịn không có đốm thối.',
    treatmentProtocol: 'Bước 1: Vun đất tơi xốp xung quanh gốc định kỳ che kín củ.\nBước 2: Bón phân chuồng hoai mục kết hợp kali sunfat nuôi củ.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Khoai tây' }],
      symptoms: ['Tán lá rậm rạp xanh thẫm, phát triển củ tốt'],
      causes: [],
      prevention: ['Vun xới đất và thoát nước tốt'],
      affectedPlants: ['Cây Khoai tây'],
      relatedIds: []
    }
  },

  // 4. Strawberry
  {
    diseaseCode: 'Strawberry___Leaf_scorch',
    commonName: 'Bệnh cháy lá dâu tây',
    scientificName: 'Diplocarpon earlianum',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Strawberry___Leaf_scorch.jpg',
    symptoms: 'Đốm bệnh tròn màu đỏ tía hoặc tím sẫm, tâm sau chuyển nâu đen, mép lá bị khô cháy cong gập như bị hơ lửa.',
    treatmentProtocol: 'Bước 1: Tỉa dọn toàn bộ lá già, lá khô héo ở gốc cây.\nBước 2: Phun chế phẩm sinh học Chitosan hoặc dịch chiết tỏi 5 ngày/lần.\nBước 3: Phun Score 250EC (Difenoconazole) hoặc Propiconazole.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Diplocarpon earlianum' },
        { label: 'Cây ảnh hưởng', value: 'Dâu tây' },
        { label: 'Mức độ', value: 'Trung bình' }
      ],
      symptoms: [
        'Đốm bất định màu đỏ tía hoặc tím sẫm trên phiến lá',
        'Tâm đốm chuyển dần sang màu nâu đen',
        'Mép lá khô cháy, cong quăn queo như bị hơ nhiệt'
      ],
      causes: [
        'Nấm tồn lưu trên lá già qua mùa đông',
        'Thời tiết ẩm ướt, đọng nước trên tán lá'
      ],
      prevention: [
        'Tỉa sạch lá già, lá sát gốc',
        'Tưới nhỏ giọt quanh gốc, tránh làm ướt tán lá'
      ],
      affectedPlants: ['Cây Dâu tây'],
      relatedIds: []
    }
  },
  {
    diseaseCode: 'Strawberry___healthy',
    commonName: 'Cây dâu tây khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Strawberry___healthy.jpg',
    symptoms: 'Lá chét 3 phiến xanh mướt, rìa răng cưa đều đặn, hoa và quả non đậu đều không bị thối đen.',
    treatmentProtocol: 'Bước 1: Phủ rơm sạch hoặc vỏ trấu dưới gốc cách ly quả khỏi đất ẩm.\nBước 2: Tưới nhỏ giọt quanh gốc, tránh tưới ướt chùm hoa quả non.\nBước 3: Bón bổ sung Canxi-Bo hữu cơ tăng chất lượng quả ngọt.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Dâu tây' }],
      symptoms: ['Lá xanh mướt 3 phiến, quả đậu trắng hồng đều'],
      causes: [],
      prevention: ['Phủ gốc giữ ẩm và tưới nhỏ giọt'],
      affectedPlants: ['Cây Dâu tây'],
      relatedIds: []
    }
  },

  // 5. Corn
  {
    diseaseCode: 'Corn___Cercospora_leaf_spot',
    commonName: 'Bệnh đốm xám đốm lá ngô',
    scientificName: 'Cercospora zeae-maydis',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Corn___Cercospora_leaf_spot.jpg',
    symptoms: 'Vết bệnh hẹp dài hình chữ nhật chạy song song gân lá (dài 1-6cm) màu xám tro hoặc nâu sáng viền sắc cạnh.',
    treatmentProtocol: 'Bước 1: Dọn tàn dư vụ trước, trồng thông thoáng hàng cây.\nBước 2: Bón phân Silic và Kali hữu cơ tăng độ dày vách lá.\nBước 3: Phun Azoxystrobin kết hợp Difenoconazole hoặc Pyraclostrobin.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Cercospora zeae-maydis' },
        { label: 'Cây ảnh hưởng', value: 'Ngô (bắp)' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Vết bệnh hình chữ nhật hẹp dài chạy song song giữa 2 gân lá',
        'Vết bệnh màu xám tro hoặc nâu nhạt có góc cạnh vuông vắn',
        'Lá khô rụi từng dải làm giảm năng suất bắp'
      ],
      causes: [
        'Nấm lây lan trong điều kiện ẩm độ cao và nhiệt độ ấm 25-30°C'
      ],
      prevention: [
        'Dọn sạch tàn dư thân lá ngô vụ trước',
        'Bón bổ sung phân Kali và Silic giúp lá cứng cáp'
      ],
      affectedPlants: ['Cây Ngô (Bắp)'],
      relatedIds: ['Corn___Northern_Leaf_Blight', 'Corn___Common_rust']
    }
  },
  {
    diseaseCode: 'Corn___Common_rust',
    commonName: 'Bệnh rỉ sắt thông thường trên ngô',
    scientificName: 'Puccinia sorghi',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Corn___Common_rust.jpg',
    symptoms: 'Nổi u sần nhỏ hình bầu dục màu nâu đỏ như gỉ sắt trên cả 2 mặt lá, nứt vỡ phóng thích bụi phấn màu gỉ sắt.',
    treatmentProtocol: 'Bước 1: Vặt bỏ lá già bị rỉ sắt nặng đem chôn lấp.\nBước 2: Phun vôi lưu huỳnh (Sulfur spray) pha loãng theo tỷ lệ.\nBước 3: Phun Tebuconazole hoặc Anvil 5SC (Hexaconazole).',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Puccinia sorghi' },
        { label: 'Cây ảnh hưởng', value: 'Ngô (bắp)' },
        { label: 'Mức độ', value: 'Trung bình' }
      ],
      symptoms: [
        'Nổi các mụn u sần nhỏ màu nâu đỏ như gỉ kim loại ở cả 2 mặt lá',
        'Nốt u nứt vỡ giải phóng bụi bào tử màu rỉ sắt dính tay'
      ],
      causes: [
        'Bào tử nấm phát tán xa theo gió trong điều kiện ẩm mát 16-25°C'
      ],
      prevention: [
        'Trồng giống kháng rỉ sắt',
        'Phun thuốc lưu huỳnh hoặc Triazole khi mới xuất hiện nốt u đầu tiên'
      ],
      affectedPlants: ['Cây Ngô (Bắp)'],
      relatedIds: ['Corn___Cercospora_leaf_spot', 'Corn___Northern_Leaf_Blight']
    }
  },
  {
    diseaseCode: 'Corn___Northern_Leaf_Blight',
    commonName: 'Bệnh cháy lá đốm lớn ngô',
    scientificName: 'Exserohilum turcicum',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Corn___Northern_Leaf_Blight.jpg',
    symptoms: 'Vết bệnh hình thoi khổng lồ dài như điếu xì-gà (3-15cm) màu xám xanh sau khô bạc, lá rách nát từng mảng lớn.',
    treatmentProtocol: 'Bước 1: Tiêu hủy tàn dư thân lá ngô sau mùa thu hoạch.\nBước 2: Phun chế phẩm sinh học đối kháng Trichoderma.\nBước 3: Phun Mancozeb hoặc hỗn hợp Azoxystrobin + Difenoconazole.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Exserohilum turcicum' },
        { label: 'Cây ảnh hưởng', value: 'Ngô (bắp)' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Vết bệnh hình thoi dài như điếu xì gà kích thước 3-15cm',
        'Màu xám xanh úng nước sau khô lại thành màu xám bạc',
        'Nhiều vết bệnh liên kết làm phiến lá rách nát cháy khô'
      ],
      causes: [
        'Thời tiết ẩm ướt kéo dài, nhiệt độ mát mẻ 18-27°C'
      ],
      prevention: [
        'Tiêu hủy tàn dư cây bệnh sau thu hoạch',
        'Phun Mancozeb hoặc Azoxystrobin phòng ngừa'
      ],
      affectedPlants: ['Cây Ngô (Bắp)'],
      relatedIds: ['Corn___Cercospora_leaf_spot', 'Corn___Common_rust']
    }
  },
  {
    diseaseCode: 'Corn___healthy',
    commonName: 'Cây ngô (bắp) khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Corn___healthy.jpg',
    symptoms: 'Bản lá to dài màu xanh đậm khỏe khoắn, gân chính trắng ngà rõ nét, thân cây mập mạp bẹ ôm sát thân.',
    treatmentProtocol: 'Bước 1: Bón thúc đạm urê và kali vào giai đoạn 7-9 lá và xoắn nõn trổ cờ.\nBước 2: Làm cỏ, vun xới đất cao giúp bộ rễ chân kiềng vững chắc.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Ngô (bắp)' }],
      symptoms: ['Bản lá to dài xanh mướt, thân mập mạp'],
      causes: [],
      prevention: ['Vun gốc cao và bón phân đúng thời kỳ'],
      affectedPlants: ['Cây Ngô (Bắp)'],
      relatedIds: []
    }
  },

  // 6. Grape
  {
    diseaseCode: 'Grape___Black_rot',
    commonName: 'Bệnh thối đen trên nho',
    scientificName: 'Guignardia bidwellii',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Grape___Black_rot.jpg',
    symptoms: 'Lá có đốm tròn nâu đỏ viền sẫm có chấm đen; quả non thối úng nước chuyển đen teo tóp nhăn nheo như xác ướp treo trên chùm.',
    treatmentProtocol: 'Bước 1: Hái bỏ toàn bộ chùm quả khô đen xác ướp và cành lá bệnh.\nBước 2: Phun dung dịch Booc-đô 1% phòng ngừa định kỳ.\nBước 3: Phun Myclobutanil, Kresoxim-methyl hoặc Difenoconazole.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Guignardia bidwellii' },
        { label: 'Cây ảnh hưởng', value: 'Nho' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Đốm tròn màu nâu đỏ trên lá, có chấm đen nhỏ viền quanh',
        'Quả non thối úng nước chuyển nhanh sang màu đen kịt',
        'Quả teo tóp nhăn nheo hóa xác ướp treo lơ lửng trên giàn'
      ],
      causes: [
        'Nấm phát triển mạnh vào mùa mưa ẩm, nhiệt độ 22-28°C'
      ],
      prevention: [
        'Cắt tỉa thông thoáng giàn nho, dọn sạch quả khô xác ướp vụ trước',
        'Phun Booc-đô 1% phòng ngừa từ giai đoạn nụ hoa'
      ],
      affectedPlants: ['Cây Nho'],
      relatedIds: ['Grape___Esca_(Black_Measles)', 'Grape___Leaf_blight']
    }
  },
  {
    diseaseCode: 'Grape___Esca_(Black_Measles)',
    commonName: 'Bệnh nấm sởi đen Esca trên nho',
    scientificName: 'Phaeomoniella chlamydospora',
    pathogenType: 'FUNGI',
    severityLevel: 'CRITICAL',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Grape___Esca_(Black_Measles).jpg',
    symptoms: 'Lá xuất hiện họa tiết sọc da hổ (vùng thịt lá giữa gân hoại tử nâu đỏ viền vàng sáng); vỏ quả non lấm tấm chấm đen như nốt sởi.',
    treatmentProtocol: 'Bước 1: Cắt bỏ cành thoái hóa gỗ, quét keo liền sẹo sát khuẩn vết cắt.\nBước 2: Bón vi sinh đối kháng phục hồi hệ vi sinh vùng rễ.\nBước 3: Bơm hoặc tưới thuốc nội hấp bảo vệ mạch dẫn Phosphonate.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Phaeomoniella chlamydospora' },
        { label: 'Cây ảnh hưởng', value: 'Nho' },
        { label: 'Mức độ', value: 'Rất nguy hiểm' }
      ],
      symptoms: [
        'Lá có họa tiết sọc da hổ đặc trưng giữa các gân phụ',
        'Vỏ quả non có các chấm đen li ti như nốt sởi',
        'Thân cành bị mục thối mạch gỗ từ bên trong'
      ],
      causes: [
        'Tổ hợp nấm xâm nhập qua vết cắt cành trong mùa tỉa'
      ],
      prevention: [
        'Khử trùng kéo tỉa và quét sơn sát khuẩn lên vết cắt lớn',
        'Tránh để giàn nho bị ngập úng gốc'
      ],
      affectedPlants: ['Cây Nho'],
      relatedIds: ['Grape___Black_rot', 'Grape___Leaf_blight']
    }
  },
  {
    diseaseCode: 'Grape___Leaf_blight',
    commonName: 'Bệnh đốm cháy lá trên nho',
    scientificName: 'Pseudocercospora cladosporioides',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Grape___Leaf_blight.jpg',
    symptoms: 'Đốm bệnh góc cạnh màu nâu sẫm đến tím than, mặt dưới có màng tơ nhung xám, lá già rụng sớm làm giảm quang hợp.',
    treatmentProtocol: 'Bước 1: Cắt tỉa tạo tán thoáng cho giàn nho, quét sạch lá rụng đem đốt.\nBước 2: Phun Nano Đồng hoặc dịch chiết nấm men tăng đề kháng.\nBước 3: Phun Copper Hydroxide hoặc Difenoconazole.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Pseudocercospora cladosporioides' },
        { label: 'Cây ảnh hưởng', value: 'Nho' },
        { label: 'Mức độ', value: 'Trung bình' }
      ],
      symptoms: [
        'Đốm góc cạnh màu nâu sẫm đến tím than giới hạn bởi gân lá',
        'Mặt dưới đốm có màng tơ mịn như nhung màu xám ô-liu',
        'Lá già vàng úa rụng sớm'
      ],
      causes: [
        'Thời tiết ẩm ướt kéo dài, giàn nho rậm rạp thiếu nắng'
      ],
      prevention: [
        'Cắt tỉa cành tạo tán thông thoáng hứng nắng',
        'Phun chế phẩm gốc đồng phòng ngừa'
      ],
      affectedPlants: ['Cây Nho'],
      relatedIds: ['Grape___Black_rot', 'Grape___Esca_(Black_Measles)']
    }
  },
  {
    diseaseCode: 'Grape___healthy',
    commonName: 'Cây nho khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Grape___healthy.jpg',
    symptoms: 'Lá xẻ thùy xanh mướt, phiến lá dày bóng, tua cuốn vươn dài bám chắc giàn, chùm hoa quả tươi tắn không vết nấm.',
    treatmentProtocol: 'Bước 1: Bấm ngọn tỉa chồi nách phụ tập trung dinh dưỡng nuôi chùm quả.\nBước 2: Bón phân chuồng hoai mục kết hợp kali nuôi quả ngọt.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Nho' }],
      symptoms: ['Lá xẻ thùy xanh mướt, tua cuốn bám chắc giàn'],
      causes: [],
      prevention: ['Tỉa cành tạo tán và bón phân kali'],
      affectedPlants: ['Cây Nho'],
      relatedIds: []
    }
  },

  // 7. Apple
  {
    diseaseCode: 'Apple___Apple_scab',
    commonName: 'Bệnh vảy nấm trên táo',
    scientificName: 'Venturia inaequalis',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Apple___Apple_scab.jpg',
    symptoms: 'Đốm màu ô-liu đến nâu đen nhung mịn màng trên cả 2 mặt lá, lá quăn queo rụng sớm; quả non xuất hiện sẹo nứt nẻ đóng vảy hóa bần.',
    treatmentProtocol: 'Bước 1: Cào sạch lá rụng mùa đông dưới gốc đem ủ sâu diệt bào tử qua đông.\nBước 2: Phun lưu huỳnh vôi hữu cơ khi cây nảy chồi xuân.\nBước 3: Phun Captan hoặc Difenoconazole bảo vệ quả non.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Venturia inaequalis' },
        { label: 'Cây ảnh hưởng', value: 'Táo' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Đốm màu xanh ô-liu đến nâu đen nhung mịn trên cả 2 mặt lá',
        'Lá quăn queo cong vênh và rụng sớm',
        'Quả non xuất hiện các vết sẹo đóng vảy sần sùi nứt nẻ'
      ],
      causes: [
        'Bào tử nấm qua đông trong lá rụng, phát tán mạnh vào mùa xuân ẩm ướt'
      ],
      prevention: [
        'Cào sạch lá rụng đem chôn sâu tiêu hủy',
        'Phun thuốc phòng trừ khi cây mới nhú chồi non'
      ],
      affectedPlants: ['Cây Táo'],
      relatedIds: ['Apple___Black_rot', 'Apple___Cedar_apple_rust']
    }
  },
  {
    diseaseCode: 'Apple___Black_rot',
    commonName: 'Bệnh thối đen quả táo',
    scientificName: 'Botryosphaeria obtusa',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Apple___Black_rot.jpg',
    symptoms: 'Đốm mắt ếch trên lá với tâm xám trắng viền nâu tím sẫm; cành nứt loét chảy nhựa thâm đen; quả thối đen khô cứng hóa xác ướp.',
    treatmentProtocol: 'Bước 1: Cắt bỏ cành chết cành loét, hái sạch quả khô đen treo trên cành.\nBước 2: Quét vôi trắng trộn Nano Đồng lên gốc cây ngừa nấm.\nBước 3: Phun Thiophanate-methyl hoặc Trifloxystrobin.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Botryosphaeria obtusa' },
        { label: 'Cây ảnh hưởng', value: 'Táo' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Đốm mắt ếch trên lá: tâm xám trắng viền nâu tím sẫm',
        'Cành có vết loét nứt vỏ chảy nhựa đen',
        'Quả thối vòng tròn lan rộng rồi khô cứng như xác ướp'
      ],
      causes: [
        'Nấm xâm nhập qua vết thương côn trùng hoặc cành gãy'
      ],
      prevention: [
        'Cắt bỏ cành khô chết, quét vôi sát khuẩn gốc cây'
      ],
      affectedPlants: ['Cây Táo'],
      relatedIds: ['Apple___Apple_scab', 'Apple___Cedar_apple_rust']
    }
  },
  {
    diseaseCode: 'Apple___Cedar_apple_rust',
    commonName: 'Bệnh rỉ sắt cây táo',
    scientificName: 'Gymnosporangium juniperi-virginianae',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Apple___Cedar_apple_rust.jpg',
    symptoms: 'Mặt trên lá nổi đốm tròn màu vàng cam rực rỡ; mặt dưới mọc ra các chùm gai hình ống màu nâu nhạt phóng thích bụi bào tử.',
    treatmentProtocol: 'Bước 1: Không trồng táo gần cây tùng xà, tuyết tùng (ký chủ phụ).\nBước 2: Phun Booc-đô phòng ngừa từ lúc hé nụ hoa.\nBước 3: Phun đặc trị nấm rỉ sắt Myclobutanil hoặc Mancozeb.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Gymnosporangium juniperi-virginianae' },
        { label: 'Cây ảnh hưởng', value: 'Táo' },
        { label: 'Mức độ', value: 'Trung bình' }
      ],
      symptoms: [
        'Mặt trên lá có đốm tròn màu vàng cam sáng rực',
        'Mặt dưới mọc ra các ống gai nhỏ màu nâu phóng thích bào tử'
      ],
      causes: [
        'Chu kỳ sinh sản bắt buộc qua cây tuyết tùng / tùng xà'
      ],
      prevention: [
        'Không trồng táo gần cây ký chủ phụ tuyết tùng',
        'Phun Booc-đô phòng ngừa lúc nụ hoa bắt đầu hé'
      ],
      affectedPlants: ['Cây Táo'],
      relatedIds: ['Apple___Apple_scab', 'Apple___Black_rot']
    }
  },
  {
    diseaseCode: 'Apple___healthy',
    commonName: 'Cây táo khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Apple___healthy.jpg',
    symptoms: 'Tán lá rậm rạp màu xanh bóng, cành nhánh cứng cáp vỏ nhẵn nhụi, hoa quả phát triển đồng đều.',
    treatmentProtocol: 'Bước 1: Quét vôi gốc cây định kỳ chống sâu đục thân và rêu mốc.\nBước 2: Bón phân hữu cơ vi sinh và bổ sung vi lượng Bo đầu mùa sinh trưởng.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Táo' }],
      symptoms: ['Tán lá xanh bóng rậm rạp, thân vỏ nhẵn nhụi'],
      causes: [],
      prevention: ['Quét vôi gốc cây định kỳ'],
      affectedPlants: ['Cây Táo'],
      relatedIds: []
    }
  },

  // 8. Peach
  {
    diseaseCode: 'Peach___Bacterial_spot',
    commonName: 'Bệnh đốm vi khuẩn trên đào',
    scientificName: 'Xanthomonas arboricola pv. pruni',
    pathogenType: 'BACTERIA',
    severityLevel: 'HIGH',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Peach___Bacterial_spot.jpg',
    symptoms: 'Đốm nhỏ góc cạnh màu tím sẫm hoặc nâu đen, tâm đốm khô rụng ra để lại lỗ thủng như vết đạn bắn (shot-hole) trên lá.',
    treatmentProtocol: 'Bước 1: Tránh bón thừa đạm làm cành lá quá mềm yếu.\nBước 2: Phun Nano Bạc hoặc Booc-đô vào giai đoạn ngủ đông rụng lá.\nBước 3: Phun Oxytetracycline kết hợp Copper Hydroxide khi ra lộc non.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Xanthomonas arboricola pv. pruni' },
        { label: 'Cây ảnh hưởng', value: 'Đào, mận' },
        { label: 'Mức độ', value: 'Nguy hiểm' }
      ],
      symptoms: [
        'Đốm nhỏ góc cạnh màu tím sẫm đến nâu đen',
        'Tâm đốm khô rụng để lại lỗ thủng như vết đạn bắn trên phiến lá',
        'Vỏ quả non xuất hiện đốm nứt nẻ chảy gôm nhựa'
      ],
      causes: [
        'Vi khuẩn qua đông trong chồi và vết loét cành, phát tán qua mưa gió'
      ],
      prevention: [
        'Phun Booc-đô phòng ngừa vào mùa đông',
        'Tránh bón thừa phân đạm làm lộc non quá mềm yếu'
      ],
      affectedPlants: ['Cây Đào'],
      relatedIds: []
    }
  },
  {
    diseaseCode: 'Peach___healthy',
    commonName: 'Cây đào khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Peach___healthy.jpg',
    symptoms: 'Lá đào thon dài hình mũi mác xanh tươi mềm mại, cành nhánh không bị nứt nẻ hay ứa mủ thân.',
    treatmentProtocol: 'Bước 1: Đào rãnh thoát nước sâu giữ đất không bị ngập úng gốc đào.\nBước 2: Bón phân lân và kali định kỳ đón đợt hoa và lộc mùa xuân.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Đào' }],
      symptoms: ['Lá hình mũi mác xanh mướt, cành nhánh cứng cáp'],
      causes: [],
      prevention: ['Thoát nước rễ tốt và bón phân đón hoa xuân'],
      affectedPlants: ['Cây Đào'],
      relatedIds: []
    }
  },

  // 9. Cherry
  {
    diseaseCode: 'Cherry___Powdery_mildew',
    commonName: 'Bệnh phấn trắng trên cây anh đào',
    scientificName: 'Podosphaera clandestina',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Cherry___Powdery_mildew.jpg',
    symptoms: 'Lớp nấm mốc trắng như bột phấn phủ kín đọt non và mặt dưới lá, phiến lá quăn queo biến dạng còi cọc và rụng sớm.',
    treatmentProtocol: 'Bước 1: Cắt tỉa chồi ngọn phủ phấn trắng tiêu hủy.\nBước 2: Phun dung dịch sữa tươi pha loãng (tỷ lệ 1:9 với nước) hoặc Kali bicacbonat 0.3%.\nBước 3: Phun lưu huỳnh hạt vi sinh (Kumulus 80DF) hoặc Myclobutanil.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Podosphaera clandestina' },
        { label: 'Cây ảnh hưởng', value: 'Anh đào (Cherry)' },
        { label: 'Mức độ', value: 'Trung bình' }
      ],
      symptoms: [
        'Lớp mốc trắng như bột phấn rắc phủ mặt dưới lá và đọt non',
        'Lá bị quăn mép cuộn ngược, biến dạng còi cọc',
        'Quả non bị phủ phấn trắng và nứt nẻ'
      ],
      causes: [
        'Thời tiết ấm áp hanh khô kèm độ ẩm ban đêm cao'
      ],
      prevention: [
        'Cắt tỉa chồi ngọn nhiễm bệnh, mở tán cho ánh nắng chiếu vào',
        'Phun dung dịch sữa tươi pha loãng hoặc lưu huỳnh hạt vi sinh'
      ],
      affectedPlants: ['Cây Anh đào (Cherry)'],
      relatedIds: ['Squash___Powdery_mildew']
    }
  },
  {
    diseaseCode: 'Cherry___healthy',
    commonName: 'Cây anh đào khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Cherry___healthy.jpg',
    symptoms: 'Lá hình trứng có răng cưa xanh tươi bóng mượt, thân cây nhẵn bóng không có vết phấn trắng.',
    treatmentProtocol: 'Bước 1: Phủ gốc bằng rơm khô hoặc vỏ thông giữ ẩm điều hòa nhiệt độ đất.\nBước 2: Bón phân hữu cơ cân đối vào đầu mùa xuân.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Anh đào (Cherry)' }],
      symptoms: ['Lá răng cưa xanh tươi bóng mượt, không vết nấm'],
      causes: [],
      prevention: ['Phủ gốc giữ ẩm và bón phân hữu cơ'],
      affectedPlants: ['Cây Anh đào (Cherry)'],
      relatedIds: []
    }
  },

  // 10. Orange
  {
    diseaseCode: 'Orange___Haunglongbing',
    commonName: 'Bệnh vàng lá gân xanh (Citrus Greening)',
    scientificName: 'Candidatus Liberibacter asiaticus',
    pathogenType: 'BACTERIA',
    severityLevel: 'CRITICAL',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Orange___Haunglongbing.jpg',
    symptoms: 'Lá vàng lốm đốm không đối xứng, gân lá có thể sưng dày và xanh đậm. Lá nhỏ hẹp mọc dựng đứng; quả nhỏ méo mó lệch tâm, hạt lép đen.',
    treatmentProtocol: 'Bước 1: Đào bỏ và tiêu hủy cây bệnh để bảo vệ các cây cam quýt khác trong vườn.\nBước 2: Nuôi kiến vàng hoặc trồng xen ổi xua đuổi rầy chổng cánh (véc-tơ truyền bệnh).\nBước 3: Phun dầu khoáng nông nghiệp SK Enspray 99EC hoặc Buprofezin diệt rầy chổng cánh khi ra đọt non.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Candidatus Liberibacter asiaticus' },
        { label: 'Cây ảnh hưởng', value: 'Cam, chanh, quýt, bưởi' },
        { label: 'Mức độ', value: 'Rất nguy hiểm' }
      ],
      symptoms: [
        'Lá vàng lốm đốm không đối xứng qua gân chính (vàng loang lổ)',
        'Gân lá sưng dày và giữ màu xanh đậm, phiến lá nhỏ dựng đứng',
        'Quả nhỏ méo mó lệch tâm, hạt lép thâm đen, chín ngược'
      ],
      causes: [
        'Vi khuẩn truyền qua rầy chổng cánh (Diaphorina citri) chích hút',
        'Bệnh không thể chữa khỏi triệt để một khi cây đã nhiễm vi khuẩn'
      ],
      prevention: [
        'Trồng bằng cây giống sạch bệnh chiết ghép cách ly',
        'Phun dầu khoáng hoặc thuốc diệt rầy chổng cánh mỗi đợt nhú đọt non',
        'Tiêu hủy triệt để cây bệnh để bảo vệ cả vườn cam quýt'
      ],
      affectedPlants: ['Cây Cam / Chanh / Quýt'],
      relatedIds: []
    }
  },

  // 11. Squash
  {
    diseaseCode: 'Squash___Powdery_mildew',
    commonName: 'Bệnh phấn trắng trên cây bí',
    scientificName: 'Podosphaera xanthii',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    showInGuide: true,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Squash___Powdery_mildew.jpg',
    symptoms: 'Đốm trắng tròn như rắc bột phấn lan rộng khắp 2 mặt lá và thân bò, lá bị vàng úa khô giòn và tàn lụi nhanh.',
    treatmentProtocol: 'Bước 1: Vặt bỏ lá già sát gốc bị phủ phấn trắng đem tiêu hủy.\nBước 2: Phun baking soda (5g) + dầu ăn (5ml) / 1 lít nước đều 2 mặt lá vào sáng sớm.\nBước 3: Phun Hexaconazole (Anvil 5SC) hoặc Difenoconazole.',
    detail: {
      quickFacts: [
        { label: 'Tác nhân', value: 'Podosphaera xanthii' },
        { label: 'Cây ảnh hưởng', value: 'Bí đỏ, bí đao, dưa leo' },
        { label: 'Mức độ', value: 'Trung bình' }
      ],
      symptoms: [
        'Đốm bột phấn trắng tròn xuất hiện ở mặt trên và mặt dưới phiến lá',
        'Bột phấn lan rộng bao phủ toàn bộ phiến lá và cuống lá',
        'Lá chuyển vàng úa, khô giòn rụm và tàn lụi sớm'
      ],
      causes: [
        'Bào tử nấm phát triển mạnh khi trời ấm áp 20-27°C, độ ẩm râm mát'
      ],
      prevention: [
        'Vặt bỏ lá già phía dưới sát đất, tăng thông thoáng',
        'Phun baking soda pha loãng kết hợp dầu ăn vào sáng sớm'
      ],
      affectedPlants: ['Cây Bí / Bí đỏ'],
      relatedIds: ['Cherry___Powdery_mildew']
    }
  },

  // 12. Soybean
  {
    diseaseCode: 'Soybean___healthy',
    commonName: 'Cây đậu nành (đậu tương) khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Soybean___healthy.jpg',
    symptoms: 'Lá chét 3 phiến xanh nõn chuối đến xanh thẫm phủ lông tơ mịn, rễ nhiều nốt sần vi khuẩn nốt sần cố định đạm tốt.',
    treatmentProtocol: 'Bước 1: Giữ độ ẩm luống trồng vừa phải, bón bổ sung lân vi sinh kích thích nốt sần rễ.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Đậu nành' }],
      symptoms: ['Lá xanh nõn chuối phủ lông tơ mịn, rễ nhiều nốt sần'],
      causes: [],
      prevention: ['Bón lân vi sinh kích thích nốt sần rễ phát triển'],
      affectedPlants: ['Cây Đậu nành (Đậu tương)'],
      relatedIds: []
    }
  },

  // 13. Blueberry
  {
    diseaseCode: 'Blueberry___healthy',
    commonName: 'Cây việt quất khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Blueberry___healthy.jpg',
    symptoms: 'Lá hình bầu dục xanh thẫm bóng bẩy, mép lá nguyên vẹn, không bị cháy chóp lá do mất cân bằng pH đất.',
    treatmentProtocol: 'Bước 1: Trồng giá thể chua pH 4.5 - 5.5 (mùn vỏ thông mục), tưới nước sạch không nhiễm kiềm.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Việt quất' }],
      symptoms: ['Lá xanh thẫm bóng bẩy, không bị cháy viền do lệch pH'],
      causes: [],
      prevention: ['Duy trì độ chua đất pH 4.5 - 5.5'],
      affectedPlants: ['Cây Việt quất'],
      relatedIds: []
    }
  },

  // 14. Raspberry
  {
    diseaseCode: 'Raspberry___healthy',
    commonName: 'Cây mâm xôi khỏe mạnh',
    scientificName: null,
    pathogenType: 'NONE',
    severityLevel: 'LOW',
    showInGuide: false,
    sampleImageUrl: SUPABASE_STORAGE_DISEASES + 'Raspberry___healthy.jpg',
    symptoms: 'Thân cành leo khỏe khoắn, mặt trên lá xanh đậm, mặt dưới phủ lông xám bạc ánh sáng, hoa quả đậu chùm đều.',
    treatmentProtocol: 'Bước 1: Cắt tỉa cành già sau thu hoạch, làm giàn đỡ cành quả không chạm đất ẩm.',
    detail: {
      quickFacts: [{ label: 'Trạng thái', value: 'Khỏe mạnh' }, { label: 'Cây trồng', value: 'Mâm xôi' }],
      symptoms: ['Thân cành leo khỏe khoắn, mặt dưới phủ lông xám bạc'],
      causes: [],
      prevention: ['Làm giàn đỡ cành quả không chạm đất ẩm'],
      affectedPlants: ['Cây Mâm xôi'],
      relatedIds: []
    }
  }
];

const targetDir = path.resolve(__dirname, '../src/main/resources');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

fs.writeFileSync(
  path.join(targetDir, 'plant-types-seed.json'),
  JSON.stringify(PLANT_TYPES, null, 2),
  'utf-8'
);
console.log(`Đã tạo plant-types-seed.json với ${PLANT_TYPES.length} loại cây trồng.`);

fs.writeFileSync(
  path.join(targetDir, 'diseases-seed.json'),
  JSON.stringify(DISEASES, null, 2),
  'utf-8'
);
console.log(`Đã tạo diseases-seed.json với ${DISEASES.length} trạng thái/bệnh lý.`);
