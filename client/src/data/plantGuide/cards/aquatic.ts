import snakePlantImage from "../../../assets/plant-guide/snake-plant.jpg";
import zzPlantImage from "../../../assets/plant-guide/zz-plant.jpg";
import type { CareGuideCard } from "../../../types/plantGuide";

// Data pack tĩnh: Cẩm nang cây thủy sinh.
// BE chưa có endpoint cẩm nang nên nội dung nằm trong FE. id và publishedAt ghi cố định;
// publishedAt giảm dần theo thứ tự hiển thị "Mới nhất" của bản cũ.
export const AQUATIC_GUIDES: CareGuideCard[] = [
  {
    id: "cay-ray-thuy-sinh-anubias",
    kind: "care",
    publishedAt: "2026-09-03",
    title: "Cây Ráy Thủy Sinh (Anubias)",
    scientificName: "Anubias barteri",
    metaNote: "Nhu cầu sáng: Thấp",
    category: "aquatic",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Ráy Thủy Sinh",
    tag: { label: "Thủy sinh", icon: "leaf" },
    summary:
      "Hướng dẫn buộc thân rễ lên lũa, đá; tránh vùi thân xuống nền và cắt bỏ lá già.",
    footnote: { text: "Ánh sáng tán xạ nhẹ", icon: "light", tone: "default" },
  },
  {
    id: "cay-duong-xi-java",
    kind: "care",
    publishedAt: "2026-09-02",
    title: "Cây Dương Xỉ Java",
    scientificName: "Microsorum pteropus",
    metaNote: "Dễ chăm sóc",
    category: "aquatic",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Dương Xỉ Java",
    tag: { label: "Thủy sinh", icon: "leaf" },
    summary:
      "Kỹ thuật gắn lên lũa, nhân giống từ cây con trên lá và xử lý lá đen do thiếu dinh dưỡng.",
    footnote: { text: "Thay 20% nước mỗi tuần", icon: "water", tone: "default" },
  },
  {
    id: "cay-rong-duoi-cho",
    kind: "care",
    publishedAt: "2026-09-01",
    title: "Cây Rong Đuôi Chó",
    scientificName: "Ceratophyllum demersum",
    metaNote: "Sinh trưởng nhanh",
    category: "aquatic",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Rong Đuôi Chó",
    tag: { label: "Lọc nước", icon: "air" },
    summary:
      "Hướng dẫn thả nổi hoặc trồng nền, tỉa bớt khi mọc dày để hạn chế tảo và giữ nước trong.",
    footnote: { text: "Tỉa bớt 2 tuần/lần", icon: "treatment", tone: "default" },
  },
];
