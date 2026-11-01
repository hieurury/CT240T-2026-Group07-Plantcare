import zzPlantImage from "../../../assets/plant-guide/zz-plant.jpg";
import snakePlantImage from "../../../assets/plant-guide/snake-plant.jpg";
import type { CareGuideCard } from "../../../types/plantGuide";

// Data pack tĩnh: Cẩm nang cây trong nhà.
// BE chưa có endpoint cẩm nang nên nội dung nằm trong FE. id và publishedAt ghi cố định;
// publishedAt giảm dần theo thứ tự hiển thị "Mới nhất" của bản cũ.
export const INDOOR_GUIDES: CareGuideCard[] = [
  {
    id: "cay-kim-tien-zz-plant",
    kind: "care",
    publishedAt: "2026-10-08",
    title: "Cây Kim Tiền (ZZ Plant)",
    scientificName: "Zamioculcas zamiifolia",
    metaNote: "Nhu cầu sáng: Thấp",
    category: "indoor",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Kim Tiền trong phòng khách",
    tag: { label: "Cây nội thất", icon: "leaf" },
    summary:
      "Hướng dẫn kiểm soát cữ tưới 2 tuần/lần, kỹ thuật phòng ngừa vàng củ tích nước và thối nhũn thân mùa mưa.",
    footnote: { text: "Tưới ít: 10-14 ngày/lần", icon: "water", tone: "default" },
  },
  {
    id: "cay-luoi-ho-snake-plant",
    kind: "care",
    publishedAt: "2026-10-07",
    title: "Cây Lưỡi Hổ (Snake Plant)",
    scientificName: "Sansevieria trifasciata",
    metaNote: "Chịu hạn xuất sắc",
    category: "indoor",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Lưỡi Hổ",
    tag: { label: "Lọc không khí", icon: "air" },
    summary:
      "Hướng dẫn nhận biết nấm đốm đỏ, xử lý vết sẹo nâu trên lá do đọng nước trong mùa nồm ẩm miền Bắc.",
    footnote: { text: "Ánh sáng tán xạ nhẹ", icon: "light", tone: "default" },
  },
  {
    id: "cay-trau-ba-pothos",
    kind: "care",
    publishedAt: "2026-09-12",
    title: "Cây Trầu Bà (Pothos)",
    scientificName: "Epipremnum aureum",
    metaNote: "Nhu cầu sáng: Trung bình",
    category: "indoor",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Trầu Bà",
    tag: { label: "Cây nội thất", icon: "leaf" },
    summary:
      "Hướng dẫn giâm cành trong nước, cắt tỉa dây dài và xử lý vàng lá do tưới quá tay.",
    footnote: { text: "Tưới khi mặt đất khô 2 cm", icon: "water", tone: "default" },
  },
  {
    id: "cay-lan-y-peace-lily",
    kind: "care",
    publishedAt: "2026-09-11",
    title: "Cây Lan Ý (Peace Lily)",
    scientificName: "Spathiphyllum wallisii",
    metaNote: "Ưa bóng râm",
    category: "indoor",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Lan Ý",
    tag: { label: "Lọc không khí", icon: "air" },
    summary:
      "Cách giữ ẩm đều cho bầu rễ, kích ra hoa trắng và cắt bỏ lá già sát gốc.",
    footnote: { text: "Tưới 2-3 lần/tuần", icon: "water", tone: "default" },
  },
  {
    id: "cay-bang-singapore",
    kind: "care",
    publishedAt: "2026-09-10",
    title: "Cây Bàng Singapore",
    scientificName: "Ficus lyrata",
    metaNote: "Nhu cầu sáng: Cao",
    category: "indoor",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Bàng Singapore",
    tag: { label: "Cây nội thất", icon: "leaf" },
    summary:
      "Xoay chậu định kỳ để tán cân đối, lau bóng lá và phòng rụng lá khi đổi chỗ đặt.",
    footnote: { text: "Ánh sáng tán xạ mạnh", icon: "light", tone: "default" },
  },
  {
    id: "cay-co-lan-chi",
    kind: "care",
    publishedAt: "2026-09-07",
    title: "Cây Cỏ Lan Chi",
    scientificName: "Chlorophytum comosum",
    metaNote: "Dễ nhân giống",
    category: "indoor",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Cỏ Lan Chi",
    tag: { label: "Lọc không khí", icon: "air" },
    summary:
      "Hướng dẫn tách cây con từ ngồng, bón phân loãng và xử lý cháy đầu lá do nước máy.",
    footnote: { text: "Tưới 2 lần/tuần", icon: "water", tone: "default" },
  },
  {
    id: "cay-thuong-xuan-ivy",
    kind: "care",
    publishedAt: "2026-08-28",
    title: "Cây Thường Xuân (Ivy)",
    scientificName: "Hedera helix",
    metaNote: "Ưa khí hậu mát",
    category: "indoor",
    imageUrl: snakePlantImage,
    imageAlt: "Cây Thường Xuân",
    tag: { label: "Lọc không khí", icon: "air" },
    summary:
      "Hướng dẫn trồng giỏ treo, phun sương giữ ẩm và phòng nhện đỏ khi để gần điều hòa.",
    footnote: { text: "Phun sương hằng ngày", icon: "water", tone: "default" },
  },
  {
    id: "cay-phat-tai-dracaena",
    kind: "care",
    publishedAt: "2026-08-27",
    title: "Cây Phát Tài (Dracaena)",
    scientificName: "Dracaena fragrans",
    metaNote: "Chịu bóng tốt",
    category: "indoor",
    imageUrl: zzPlantImage,
    imageAlt: "Cây Phát Tài",
    tag: { label: "Cây nội thất", icon: "leaf" },
    summary:
      "Cách trồng thủy canh hoặc trồng đất, thay nước định kỳ và xử lý vàng chóp lá.",
    footnote: { text: "Tưới ít: 7 ngày/lần", icon: "water", tone: "default" },
  },
];
