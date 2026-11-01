import snakePlantImage from "../../../assets/plant-guide/snake-plant.jpg";
import zzPlantImage from "../../../assets/plant-guide/zz-plant.jpg";
import type { CareGuideCard } from "../../../types/plantGuide";

// Data pack tĩnh: Cẩm nang sen đá & mọng nước.
// BE chưa có endpoint cẩm nang nên nội dung nằm trong FE. id và publishedAt ghi cố định;
// publishedAt giảm dần theo thứ tự hiển thị "Mới nhất" của bản cũ.
export const SUCCULENT_GUIDES: CareGuideCard[] = [
  {
    id: "cay-sen-da-nau",
    kind: "care",
    publishedAt: "2026-09-09",
    title: "Cây Sen Đá Nâu",
    scientificName: "Echeveria 'Chocolate'",
    metaNote: "Chịu hạn xuất sắc",
    category: "succulent",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Sen Đá Nâu",
    tag: { label: "Mọng nước", icon: "leaf" },
    summary:
      "Hướng dẫn phối giá thể thoát nước, tưới ngấm rồi để khô hoàn toàn và tách nhánh con.",
    footnote: { text: "Tưới ít: 7-10 ngày/lần", icon: "water", tone: "default" },
  },
  {
    id: "cay-xuong-rong-tai-tho",
    kind: "care",
    publishedAt: "2026-09-08",
    title: "Cây Xương Rồng Tai Thỏ",
    scientificName: "Opuntia microdasys",
    metaNote: "Nhu cầu sáng: Cao",
    category: "succulent",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Xương Rồng Tai Thỏ",
    tag: { label: "Mọng nước", icon: "leaf" },
    summary:
      "Cách đặt cây nơi nắng trực tiếp, hạn chế tưới mùa đông và đeo găng khi thay chậu.",
    footnote: { text: "Nắng trực tiếp 4-6 giờ", icon: "light", tone: "default" },
  },
  {
    id: "cay-ngoc-bich-jade-plant",
    kind: "care",
    publishedAt: "2026-08-26",
    title: "Cây Ngọc Bích (Jade Plant)",
    scientificName: "Crassula ovata",
    metaNote: "Dễ nhân giống",
    category: "succulent",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Ngọc Bích",
    tag: { label: "Mọng nước", icon: "leaf" },
    summary:
      "Hướng dẫn giâm lá và giâm cành, tạo dáng bonsai mini và kích lá đỏ viền khi đủ nắng.",
    footnote: { text: "Tưới ít: 10-14 ngày/lần", icon: "water", tone: "default" },
  },
];
