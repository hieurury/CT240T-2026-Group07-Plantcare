import zzPlantImage from "../../../assets/plant-guide/zz-plant.jpg";
import snakePlantImage from "../../../assets/plant-guide/snake-plant.jpg";
import type { CareGuideCard } from "../../../types/plantGuide";

// Data pack tĩnh: Cẩm nang cây ăn quả.
// BE chưa có endpoint cẩm nang nên nội dung nằm trong FE. id và publishedAt ghi cố định;
// publishedAt giảm dần theo thứ tự hiển thị "Mới nhất" của bản cũ.
export const FRUIT_GUIDES: CareGuideCard[] = [
  {
    id: "cay-buoi-dien",
    kind: "care",
    publishedAt: "2026-08-31",
    title: "Cây Bưởi Diễn",
    scientificName: "Citrus maxima",
    metaNote: "Ưa nắng toàn phần",
    category: "fruit",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Bưởi Diễn",
    tag: { label: "Cây ăn quả", icon: "leaf" },
    summary:
      "Lịch bón phân theo giai đoạn, kỹ thuật khoanh vỏ kích ra hoa và tỉa cành sau thu hoạch.",
    footnote: { text: "Tưới đẫm 2-3 ngày/lần", icon: "water", tone: "default" },
  },
  {
    id: "cay-chanh-day",
    kind: "care",
    publishedAt: "2026-08-30",
    title: "Cây Chanh Dây",
    scientificName: "Passiflora edulis",
    metaNote: "Leo giàn",
    category: "fruit",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Chanh Dây",
    tag: { label: "Cây ăn quả", icon: "leaf" },
    summary:
      "Hướng dẫn làm giàn, bấm ngọn cho ra nhánh cấp 2 và thụ phấn bổ sung bằng tay.",
    footnote: { text: "Nắng trực tiếp 6-8 giờ", icon: "light", tone: "default" },
  },
  {
    id: "cay-oi-le",
    kind: "care",
    publishedAt: "2026-08-29",
    title: "Cây Ổi Lê",
    scientificName: "Psidium guajava",
    metaNote: "Dễ trồng chậu",
    category: "fruit",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Ổi Lê",
    tag: { label: "Cây ăn quả", icon: "leaf" },
    summary:
      "Cách trồng ổi trong chậu ban công, bao trái chống ruồi vàng và bón kali tăng độ ngọt.",
    footnote: { text: "Bón kali trước thu hoạch", icon: "treatment", tone: "default" },
  },
];
