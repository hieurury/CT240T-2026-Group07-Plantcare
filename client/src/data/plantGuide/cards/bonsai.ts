import zzPlantImage from "../../../assets/plant-guide/zz-plant.jpg";
import snakePlantImage from "../../../assets/plant-guide/snake-plant.jpg";
import type { CareGuideCard } from "../../../types/plantGuide";

// Data pack tĩnh: Cẩm nang bonsai.
// BE chưa có endpoint cẩm nang nên nội dung nằm trong FE. id và publishedAt ghi cố định;
// publishedAt giảm dần theo thứ tự hiển thị "Mới nhất" của bản cũ.
export const BONSAI_GUIDES: CareGuideCard[] = [
  {
    id: "cay-sanh-bonsai",
    kind: "care",
    publishedAt: "2026-09-06",
    title: "Cây Sanh Bonsai",
    scientificName: "Ficus microcarpa",
    metaNote: "Thế dáng trực",
    category: "bonsai",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Sanh Bonsai",
    tag: { label: "Bonsai", icon: "leaf" },
    summary:
      "Kỹ thuật uốn dây, cắt tỉa tạo tán, thay chậu và cắt rễ định kỳ 2 năm/lần.",
    footnote: { text: "Bón phân hữu cơ 1 lần/tháng", icon: "treatment", tone: "default" },
  },
  {
    id: "cay-tung-la-han-bonsai",
    kind: "care",
    publishedAt: "2026-09-05",
    title: "Cây Tùng La Hán Bonsai",
    scientificName: "Podocarpus macrophyllus",
    metaNote: "Sinh trưởng chậm",
    category: "bonsai",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Tùng La Hán Bonsai",
    tag: { label: "Bonsai", icon: "leaf" },
    summary:
      "Hướng dẫn tỉa đọt non tạo tầng, kiểm soát độ ẩm giá thể và phòng nấm rễ mùa mưa.",
    footnote: { text: "Nắng sáng 3-4 giờ", icon: "light", tone: "default" },
  },
  {
    id: "cay-kim-quyt-bonsai",
    kind: "care",
    publishedAt: "2026-09-04",
    title: "Cây Kim Quýt Bonsai",
    scientificName: "Triphasia trifolia",
    metaNote: "Cây cảnh ra quả",
    category: "bonsai",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Kim Quýt Bonsai",
    tag: { label: "Bonsai", icon: "leaf" },
    summary:
      "Cách tạo dáng, xử lý ra hoa đậu quả đúng dịp Tết và phòng rệp sáp bám cành.",
    footnote: { text: "Tưới đều 1 lần/ngày", icon: "water", tone: "default" },
  },
];
