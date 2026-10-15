import { getCategoryLabel, SEVERITY_META } from "../constants/plantGuide";
import type {
  CareGuideCard,
  DiseaseGuideCard,
  GuideCardData,
  GuideFootnoteIcon,
} from "../types/plantGuide";
import type {
  CareFactIcon,
  CareGuideDetail,
  DiseaseDetail,
} from "../types/plantGuideDetail";
import { PLANT_GUIDE_MOCK } from "./plantGuideMock";

// Dữ liệu giả cho trang chi tiết, khóa theo id (slug) của thẻ ở danh sách.
// TODO: thay bằng dữ liệu thật từ API (src/services/) khi backend sẵn sàng.

// Hai mục mẫu khớp thiết kế Figma (node 119:3871 và 120:3895).
const DISEASE_DETAIL_MOCK: Record<string, DiseaseDetail> = {
  "benh-dom-la-cercospora": {
    id: "benh-dom-la-cercospora",
    description:
      "Bệnh nấm phổ biến trên lá cây cảnh, gây các đốm tròn nâu vàng có quầng vàng bao quanh. Bệnh lan nhanh trong điều kiện ẩm, thông gió kém nhưng có thể kiểm soát tốt nếu phát hiện sớm.",
    quickFacts: [
      { label: "Bộ phận bị hại", value: "Lá, cuống lá" },
      { label: "Điều kiện thuận lợi", value: "Ẩm cao, lá đọng nước" },
      { label: "Thời gian hồi phục", value: "2–4 tuần" },
    ],
    symptoms: [
      {
        label: "Đốm tròn nâu vàng",
        text: "xuất hiện trên bề mặt lá, kích thước khoảng 2–10 mm.",
      },
      {
        label: "Quầng vàng",
        text: "viền đốm có vòng vàng rõ, tâm đốm dần chuyển xám.",
      },
      {
        label: "Đốm lan thành mảng",
        text: "nhiều đốm liên kết làm lá khô và rụng sớm.",
      },
      {
        label: "Bắt đầu từ lá già",
        text: "lá dưới thấp và lá gần mặt đất thường bị trước.",
      },
    ],
    causeIntro:
      "Do nấm Cercospora spp. phát tán bào tử qua nước bắn, gió và dụng cụ cắt tỉa chưa vệ sinh. Bệnh bùng phát khi:",
    causes: [
      "Độ ẩm không khí cao, lá ướt qua đêm",
      "Tưới phun lên lá hoặc để nước đọng trên lá",
      "Cây trồng dày, thiếu thông gió và ánh sáng",
      "Lá bệnh rụng xuống chậu không được dọn",
    ],
    treatmentSteps: [
      {
        title: "Cách ly và cắt bỏ lá bệnh",
        description:
          "Cắt các lá có nhiều đốm, cho vào túi kín và bỏ đi, không ủ làm phân. Khử trùng kéo bằng cồn sau mỗi lần cắt.",
      },
      {
        title: "Phun thuốc gốc đồng",
        description:
          "Phun đều hai mặt lá theo hướng dẫn trên nhãn, lặp lại sau 7–10 ngày. Có thể thay bằng thuốc sinh học nếu muốn hạn chế hóa chất.",
      },
      {
        title: "Điều chỉnh cách tưới",
        description:
          "Chỉ tưới vào gốc, tưới vào buổi sáng để lá khô nhanh, tránh để nước đọng trên lá.",
      },
      {
        title: "Tăng thông thoáng và theo dõi",
        description:
          "Dời cây ra nơi nhiều sáng, thoáng gió và kiểm tra lại sau 7 ngày. Nếu đốm vẫn lan, chụp ảnh để chẩn đoán lại bằng AI.",
      },
    ],
    prevention: [
      "Tưới vào gốc, giữ lá luôn khô ráo",
      "Giữ khoảng cách giữa các cây để thông gió",
      "Dọn lá rụng khỏi chậu thường xuyên",
      "Vệ sinh dụng cụ cắt tỉa trước khi dùng",
    ],
    infoRows: [
      { label: "Tác nhân", value: "Nấm Cercospora spp." },
      { label: "Loại bệnh", value: "Bệnh nấm" },
      { label: "Mức độ", value: "Trung bình" },
      { label: "Phổ biến ở", value: "Cây trong nhà" },
      { label: "Phác đồ", value: "Thuốc gốc đồng" },
    ],
    affectedPlants: ["Trầu bà", "Môn", "Lan hồ điệp", "Cây lá màu", "Cây trong nhà"],
    relatedIds: [
      "benh-phan-trang-oidium",
      "benh-thoi-re-do-ung-nuoc",
      "benh-rep-sap-trang",
    ],
  },
};

const CARE_GUIDE_DETAIL_MOCK: Record<string, CareGuideDetail> = {
  "cay-kim-tien-zz-plant": {
    id: "cay-kim-tien-zz-plant",
    description:
      "Cây nội thất dễ chăm, chịu hạn và chịu bóng râm tốt, rất hợp với văn phòng và phòng khách ít nắng. Điều quan trọng nhất là không tưới quá nhiều: củ rễ của cây tích nước nên đất cần khô hẳn giữa hai lần tưới.",
    careFacts: [
      { icon: "sun", label: "Ánh sáng", value: "Thấp, tán xạ nhẹ" },
      { icon: "droplet", label: "Tưới nước", value: "10–14 ngày/lần" },
      { icon: "thermo", label: "Nhiệt độ", value: "18–30°C" },
      { icon: "sprout", label: "Đất trồng", value: "Thoát nước tốt" },
    ],
    careTopics: [
      {
        icon: "sun",
        title: "Ánh sáng",
        description:
          "Chịu được ánh sáng yếu, đặt cách cửa sổ 1–2 m hoặc nơi sáng gián tiếp. Tránh nắng gắt trực tiếp làm cháy lá.",
      },
      {
        icon: "droplet",
        title: "Tưới nước",
        description:
          "Tưới khi đất khô hẳn, khoảng 10–14 ngày/lần; giảm còn 3–4 tuần/lần vào mùa lạnh. Đổ bỏ nước thừa ở đĩa lót.",
      },
      {
        icon: "sprout",
        title: "Đất và chậu",
        description:
          "Dùng đất tơi xốp, thoát nước tốt (trộn đất, perlite, xơ dừa). Chậu phải có lỗ thoát nước.",
      },
      {
        icon: "leaf",
        title: "Bón phân",
        description:
          "Bón phân tan chậm hoặc NPK pha loãng mỗi 6–8 tuần vào mùa sinh trưởng, ngừng bón khi trời lạnh.",
      },
      {
        icon: "check",
        title: "Vệ sinh lá",
        description:
          "Lau lá bằng khăn ẩm 2–3 tuần/lần để lá bóng và quang hợp tốt; cắt bỏ lá vàng sát gốc.",
      },
    ],
    commonIssues: [
      {
        label: "Lá vàng, thân mềm",
        text: "thường do tưới quá nhiều. Ngừng tưới, kiểm tra rễ và thay giá thể nếu có mùi hôi.",
      },
      {
        label: "Đầu lá nâu khô",
        text: "do không khí quá khô hoặc nắng gắt. Dời xa cửa sổ nắng và lau lá.",
      },
      {
        label: "Cây mọc chậm, thân vươn dài",
        text: "thiếu sáng. Dời ra nơi sáng hơn, xoay chậu định kỳ.",
      },
      {
        label: "Lá rụng đột ngột",
        text: "do thay đổi vị trí hoặc nhiệt độ đột ngột. Giữ cây ổn định một chỗ.",
      },
    ],
    safetyNote:
      "Cây có độc tính nhẹ nếu ăn phải. Hãy để xa tầm tay trẻ em và thú cưng, rửa tay sau khi cắt tỉa.",
    schedule: [
      { label: "Tưới nước", value: "10–14 ngày/lần" },
      { label: "Lau lá", value: "2–3 tuần/lần" },
      { label: "Bón phân", value: "6–8 tuần/lần (mùa ấm)" },
      { label: "Thay chậu", value: "2–3 năm/lần" },
    ],
    infoRows: [
      { label: "Tên khoa học", value: "Zamioculcas zamiifolia" },
      { label: "Nhóm", value: "Cây nội thất" },
      { label: "Độ khó chăm", value: "Dễ" },
      { label: "Chiều cao", value: "60–90 cm" },
      { label: "Tốc độ lớn", value: "Chậm" },
    ],
    relatedIds: [
      "cay-luoi-ho-snake-plant",
      "cay-trau-ba-pothos",
      "cay-lan-y-peace-lily",
    ],
  },
};

const RELATED_LIMIT = 3;

/** Ưu tiên mục cùng loại và cùng danh mục, sau đó tới mục cùng loại khác. */
function pickRelatedIds(card: GuideCardData): string[] {
  const sameKind = PLANT_GUIDE_MOCK.filter(
    (item) => item.kind === card.kind && item.id !== card.id,
  );
  const sameCategory = sameKind.filter((item) => item.category === card.category);
  const others = sameKind.filter((item) => item.category !== card.category);

  return [...sameCategory, ...others].slice(0, RELATED_LIMIT).map((item) => item.id);
}

// ----- Nội dung dự phòng sinh từ dữ liệu thẻ -----
// TODO: xóa khi mọi mục đều có dữ liệu chi tiết thật.

function buildDiseaseDetail(card: DiseaseGuideCard): DiseaseDetail {
  const categoryLabel = getCategoryLabel(card.category);
  const recommendation = card.footnote.text.replace(/^Phác đồ:\s*/, "");

  return {
    id: card.id,
    description: card.summary,
    quickFacts: [
      { label: "Nhóm tác nhân", value: card.tag.label },
      { label: "Điều kiện thường gặp", value: card.metaNote },
      { label: "Mức độ", value: SEVERITY_META[card.severity].label },
    ],
    symptoms: [
      { label: "Dấu hiệu chính", text: card.summary },
      {
        label: "Theo dõi thêm",
        text: "kiểm tra cả mặt dưới lá, thân và gốc để đánh giá mức độ lan rộng.",
      },
    ],
    causeIntro: `Tác nhân gây bệnh: ${card.scientificName}. Bệnh dễ bùng phát khi:`,
    causes: [
      `Điều kiện thuận lợi cho bệnh: ${card.metaNote}`,
      "Cây suy yếu do thiếu ánh sáng hoặc dinh dưỡng",
      "Không cách ly cây mới mua hoặc cây đã nhiễm bệnh",
    ],
    treatmentSteps: [
      {
        title: "Cách ly cây bệnh",
        description:
          "Tách cây ra khỏi khu vực trồng chung để tránh lây lan, cắt bỏ phần bị hại nặng.",
      },
      {
        title: "Xử lý theo khuyến nghị",
        description: `${card.footnote.text}. Làm theo hướng dẫn trên nhãn thuốc hoặc của kỹ sư thực vật.`,
      },
      {
        title: "Điều chỉnh chế độ chăm sóc",
        description:
          "Cân đối lại lượng nước tưới, ánh sáng và độ thông thoáng để cây phục hồi.",
      },
      {
        title: "Theo dõi và chẩn đoán lại",
        description:
          "Kiểm tra lại sau 7 ngày. Nếu triệu chứng vẫn lan, chụp ảnh để chẩn đoán lại bằng AI.",
      },
    ],
    prevention: [
      "Kiểm tra cây định kỳ để phát hiện sớm",
      "Giữ nơi trồng thông thoáng, đủ ánh sáng",
      "Cách ly cây mới mua trong 1–2 tuần",
      "Vệ sinh dụng cụ cắt tỉa trước khi dùng",
    ],
    infoRows: [
      { label: "Tác nhân", value: card.scientificName },
      { label: "Loại bệnh", value: card.tag.label },
      { label: "Mức độ", value: SEVERITY_META[card.severity].label },
      { label: "Phổ biến ở", value: categoryLabel },
      { label: "Khuyến nghị", value: recommendation },
    ],
    affectedPlants: [categoryLabel],
    relatedIds: pickRelatedIds(card),
  };
}

const FOOTNOTE_TO_FACT_ICON: Partial<Record<GuideFootnoteIcon, CareFactIcon>> = {
  water: "droplet",
  light: "sun",
};

function buildCareGuideDetail(card: CareGuideCard): CareGuideDetail {
  return {
    id: card.id,
    description: card.summary,
    careFacts: [
      { icon: "sprout", label: "Nhóm cây", value: card.tag.label },
      { icon: "sun", label: "Đặc điểm", value: card.metaNote },
      {
        icon: FOOTNOTE_TO_FACT_ICON[card.footnote.icon] ?? "droplet",
        label: "Lưu ý",
        value: card.footnote.text,
      },
      { icon: "thermo", label: "Nhiệt độ", value: "18–30°C" },
    ],
    careTopics: [
      {
        icon: "sun",
        title: "Ánh sáng",
        description:
          "Đặt cây nơi có ánh sáng phù hợp với đặc điểm của loài, tránh thay đổi vị trí đột ngột.",
      },
      {
        icon: "droplet",
        title: "Tưới nước",
        description:
          "Kiểm tra độ ẩm đất trước khi tưới, đổ bỏ nước thừa ở đĩa lót để tránh úng rễ.",
      },
      {
        icon: "sprout",
        title: "Đất và chậu",
        description: "Dùng giá thể tơi xốp, thoát nước tốt; chậu cần có lỗ thoát nước.",
      },
      {
        icon: "leaf",
        title: "Bón phân",
        description:
          "Bón phân loãng định kỳ vào mùa sinh trưởng, giảm hoặc ngừng bón khi trời lạnh.",
      },
      {
        icon: "check",
        title: "Vệ sinh lá",
        description: "Lau lá bằng khăn ẩm định kỳ, cắt bỏ lá vàng, lá hư sát gốc.",
      },
    ],
    commonIssues: [
      {
        label: "Lá vàng",
        text: "thường do tưới quá nhiều hoặc thiếu sáng. Kiểm tra lại độ ẩm đất và vị trí đặt cây.",
      },
      {
        label: "Cháy mép lá",
        text: "do nắng gắt hoặc không khí quá khô. Dời cây ra nơi có ánh sáng tán xạ.",
      },
      {
        label: "Sâu bệnh",
        text: "kiểm tra mặt dưới lá thường xuyên, tra cứu Thư viện bệnh nếu thấy dấu hiệu lạ.",
      },
    ],
    safetyNote:
      "Đeo găng tay khi cắt tỉa, rửa tay sau khi chăm sóc và để cây xa tầm tay trẻ em, thú cưng nếu chưa rõ độc tính.",
    schedule: [
      {
        label: "Tưới nước",
        value: card.footnote.icon === "water" ? card.footnote.text : "Khi mặt đất khô",
      },
      { label: "Lau lá", value: "2–3 tuần/lần" },
      { label: "Bón phân", value: "4–6 tuần/lần (mùa ấm)" },
      { label: "Thay chậu", value: "1–2 năm/lần" },
    ],
    infoRows: [
      { label: "Tên khoa học", value: card.scientificName },
      { label: "Nhóm", value: card.tag.label },
      { label: "Danh mục", value: getCategoryLabel(card.category) },
      { label: "Đặc điểm", value: card.metaNote },
    ],
    relatedIds: pickRelatedIds(card),
  };
}

export const getDiseaseDetail = (card: DiseaseGuideCard): DiseaseDetail =>
  DISEASE_DETAIL_MOCK[card.id] ?? buildDiseaseDetail(card);

export const getCareGuideDetail = (card: CareGuideCard): CareGuideDetail =>
  CARE_GUIDE_DETAIL_MOCK[card.id] ?? buildCareGuideDetail(card);
