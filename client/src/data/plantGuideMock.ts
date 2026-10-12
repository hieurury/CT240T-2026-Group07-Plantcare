import cercosporaImage from "../assets/plant-guide/cercospora-leaf-spot.jpg";
import mealybugImage from "../assets/plant-guide/mealybug-succulent.jpg";
import rootRotImage from "../assets/plant-guide/root-rot.jpg";
import powderyMildewImage from "../assets/plant-guide/powdery-mildew.jpg";
import zzPlantImage from "../assets/plant-guide/zz-plant.jpg";
import snakePlantImage from "../assets/plant-guide/snake-plant.jpg";
import type {
  CareGuideCard,
  DiseaseGuideCard,
  GuideCardData,
} from "../types/plantGuide";
import { slugify } from "../utils/text";

// Dữ liệu giả cho trang Cẩm nang cây trồng.
// TODO: thay bằng dữ liệu từ API (src/services/) khi backend sẵn sàng.

type DiseaseSeed = Omit<DiseaseGuideCard, "id" | "publishedAt">;
type CareSeed = Omit<CareGuideCard, "id" | "publishedAt">;
type GuideSeed = DiseaseSeed | CareSeed;

const disease = (seed: Omit<DiseaseSeed, "kind">): DiseaseSeed => ({
  kind: "disease",
  ...seed,
});

const care = (seed: Omit<CareSeed, "kind">): CareSeed => ({
  kind: "care",
  ...seed,
});

// 6 mục đầu đúng theo thiết kế Figma (node 21:8448).
const DESIGN_ITEMS: GuideSeed[] = [
  disease({
    title: "Bệnh Đốm Lá (Cercospora)",
    scientificName: "Cercospora spp.",
    metaNote: "Phổ biến ở Cây trong nhà",
    category: "indoor",
    severity: "moderate",
    imageUrl: cercosporaImage,
    imageAlt: "Lá có đốm Cercospora",
    tag: { label: "Bệnh nấm", icon: "fungus" },
    summary:
      "Xuất hiện đốm tròn nâu vàng hoại tử lan dần trên phiến lá già, mép đốm có quầng vàng rực rõ rệt.",
    footnote: { text: "Phác đồ: Thuốc gốc đồng", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Rệp sáp trắng",
    scientificName: "Pseudococcidae",
    metaNote: "Sen đá & Cây mọng nước",
    category: "succulent",
    severity: "severe",
    imageUrl: mealybugImage,
    imageAlt: "Rệp sáp trắng trên sen đá",
    tag: { label: "Côn trùng hại", icon: "insect" },
    summary:
      "Bám trắng như bông tại kẽ lá và ngọn non, hút nhựa liên tục làm lá biến dạng, vàng héo và rụng.",
    footnote: { text: "Lây lan cực nhanh", icon: "alert", tone: "danger" },
  }),
  disease({
    title: "Bệnh Thối rễ do úng nước",
    scientificName: "Phytophthora spp.",
    metaNote: "Độ ẩm đất > 85%",
    category: "indoor",
    severity: "severe",
    imageUrl: rootRotImage,
    imageAlt: "Rễ cây bị thối do úng nước",
    tag: { label: "Đất & Rễ", icon: "soil" },
    summary:
      "Gốc mềm nhũn, đất bốc mùi yếm khí, lá vàng rụng hàng loạt từ dưới lên dù giá thể vẫn ướt đẫm.",
    footnote: { text: "Cần thay giá thể ngay", icon: "warning", tone: "danger" },
  }),
  disease({
    title: "Bệnh Phấn trắng (Oidium)",
    scientificName: "Oidium neolycopersici",
    metaNote: "Cây kiểng lá & Bonsai",
    category: "bonsai",
    severity: "mild",
    imageUrl: powderyMildewImage,
    imageAlt: "Lá phủ phấn trắng",
    tag: { label: "Bệnh nấm mặt lá", icon: "leaf" },
    summary:
      "Xuất hiện lớp bột mịn trắng xám bao phủ phiến lá và chồi, cản trở quang hợp nhưng dễ điều trị sớm.",
    footnote: { text: "Trị bằng dầu neem hữu cơ", icon: "neem", tone: "default" },
  }),
  care({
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
  }),
  care({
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
  }),
];

// 42 mục bổ sung để đủ 48 tài liệu (8 trang × 6 thẻ).
// TODO: các mục này đang dùng lại 6 ảnh của thiết kế, cần thay ảnh thật.
const EXTRA_ITEMS: GuideSeed[] = [
  disease({
    title: "Bệnh Thán thư (Anthracnose)",
    scientificName: "Colletotrichum spp.",
    metaNote: "Phổ biến ở Cây ăn quả",
    category: "fruit",
    severity: "moderate",
    imageUrl: cercosporaImage,
    imageAlt: "Lá cây bị bệnh thán thư",
    tag: { label: "Bệnh nấm", icon: "fungus" },
    summary:
      "Vết bệnh lõm màu nâu đen trên lá và quả, có vòng đồng tâm, lan mạnh khi trời nồm ẩm.",
    footnote: { text: "Phác đồ: Mancozeb", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Rệp vảy nâu",
    scientificName: "Coccus hesperidum",
    metaNote: "Cây kiểng lá & Bonsai",
    category: "bonsai",
    severity: "moderate",
    imageUrl: mealybugImage,
    imageAlt: "Rệp vảy nâu bám trên cành",
    tag: { label: "Côn trùng hại", icon: "insect" },
    summary:
      "Vảy nâu bám dọc gân lá và thân non, tiết dịch ngọt gây nấm bồ hóng đen phủ lá.",
    footnote: { text: "Lau cồn 70° rồi xịt dầu khoáng", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Nhện đỏ",
    scientificName: "Tetranychus urticae",
    metaNote: "Mùa khô nóng",
    category: "indoor",
    severity: "severe",
    imageUrl: mealybugImage,
    imageAlt: "Lá cây bị nhện đỏ gây hại",
    tag: { label: "Côn trùng hại", icon: "insect" },
    summary:
      "Lá lốm đốm chấm vàng li ti, mặt dưới có tơ mảnh, lá khô giòn và rụng sớm.",
    footnote: { text: "Lây lan cực nhanh", icon: "alert", tone: "danger" },
  }),
  disease({
    title: "Bệnh Thối nhũn vi khuẩn",
    scientificName: "Erwinia carotovora",
    metaNote: "Sen đá & Xương rồng",
    category: "succulent",
    severity: "severe",
    imageUrl: rootRotImage,
    imageAlt: "Thân sen đá bị thối nhũn",
    tag: { label: "Đất & Rễ", icon: "soil" },
    summary:
      "Thân mọng chuyển trong suốt, nhũn nước và bốc mùi hôi chỉ sau 2–3 ngày.",
    footnote: { text: "Cắt bỏ phần thối ngay", icon: "warning", tone: "danger" },
  }),
  disease({
    title: "Bệnh Gỉ sắt",
    scientificName: "Puccinia spp.",
    metaNote: "Cây kiểng lá & Bonsai",
    category: "bonsai",
    severity: "moderate",
    imageUrl: cercosporaImage,
    imageAlt: "Lá cây bị bệnh gỉ sắt",
    tag: { label: "Bệnh nấm", icon: "fungus" },
    summary:
      "Mặt dưới lá nổi ụ bào tử màu cam gỉ sắt, mặt trên có đốm vàng nhạt tương ứng.",
    footnote: { text: "Phác đồ: Thuốc gốc lưu huỳnh", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Vàng lá thiếu sắt",
    scientificName: "Iron chlorosis",
    metaNote: "Đất kiềm, pH > 7.5",
    category: "indoor",
    severity: "mild",
    imageUrl: powderyMildewImage,
    imageAlt: "Lá non vàng do thiếu sắt",
    tag: { label: "Dinh dưỡng", icon: "leaf" },
    summary:
      "Lá non vàng nhạt trong khi gân lá vẫn xanh, cây chậm lớn và kém ra hoa.",
    footnote: { text: "Bổ sung sắt chelate", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Tảo sợi bám lá",
    scientificName: "Cladophora spp.",
    metaNote: "Bể thủy sinh thiếu sáng",
    category: "aquatic",
    severity: "mild",
    imageUrl: powderyMildewImage,
    imageAlt: "Tảo sợi bám trên lá thủy sinh",
    tag: { label: "Tảo hại", icon: "leaf" },
    summary:
      "Sợi tảo xanh mảnh quấn quanh lá và giá thể, che khuất ánh sáng của cây thủy sinh.",
    footnote: { text: "Giảm giờ chiếu sáng", icon: "light", tone: "default" },
  }),
  disease({
    title: "Bệnh Thối thân cây thủy sinh",
    scientificName: "Pythium spp.",
    metaNote: "Nhiệt độ nước > 30°C",
    category: "aquatic",
    severity: "severe",
    imageUrl: rootRotImage,
    imageAlt: "Gốc cây thủy sinh bị thối",
    tag: { label: "Đất & Rễ", icon: "soil" },
    summary:
      "Gốc thân chuyển nâu đen, mềm nhũn và đứt rời khỏi giá thể, nước bể đục nhanh.",
    footnote: { text: "Thay 30% nước ngay", icon: "warning", tone: "danger" },
  }),
  disease({
    title: "Bệnh Sương mai",
    scientificName: "Phytophthora infestans",
    metaNote: "Cây ăn quả & Rau màu",
    category: "fruit",
    severity: "severe",
    imageUrl: cercosporaImage,
    imageAlt: "Lá cây bị bệnh sương mai",
    tag: { label: "Bệnh nấm", icon: "fungus" },
    summary:
      "Vết bệnh xanh xám như bị dội nước sôi, mặt dưới lá có lớp mốc trắng vào sáng sớm.",
    footnote: { text: "Lây lan cực nhanh", icon: "alert", tone: "danger" },
  }),
  disease({
    title: "Bệnh Bồ hóng",
    scientificName: "Capnodium spp.",
    metaNote: "Đi kèm rệp, rầy",
    category: "fruit",
    severity: "mild",
    imageUrl: powderyMildewImage,
    imageAlt: "Lá cây phủ muội đen bồ hóng",
    tag: { label: "Bệnh nấm mặt lá", icon: "leaf" },
    summary:
      "Lớp muội đen phủ mặt lá như bồ hóng, lau được bằng tay, cản trở quang hợp.",
    footnote: { text: "Trị rệp, rầy trước", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Sâu vẽ bùa",
    scientificName: "Phyllocnistis citrella",
    metaNote: "Cây có múi",
    category: "fruit",
    severity: "moderate",
    imageUrl: mealybugImage,
    imageAlt: "Lá non bị sâu vẽ bùa",
    tag: { label: "Côn trùng hại", icon: "insect" },
    summary:
      "Đường hầm ngoằn ngoèo màu bạc trên lá non, lá quăn queo và dễ nhiễm bệnh loét.",
    footnote: { text: "Trị bằng dầu neem hữu cơ", icon: "neem", tone: "default" },
  }),
  disease({
    title: "Bệnh Thối rễ sen đá",
    scientificName: "Fusarium oxysporum",
    metaNote: "Tưới quá nhiều",
    category: "succulent",
    severity: "severe",
    imageUrl: rootRotImage,
    imageAlt: "Rễ sen đá bị thối đen",
    tag: { label: "Đất & Rễ", icon: "soil" },
    summary:
      "Lá dưới gốc teo nhăn dù đất ẩm, rễ chuyển nâu đen và tuột vỏ khi nhổ lên.",
    footnote: { text: "Cần thay giá thể ngay", icon: "warning", tone: "danger" },
  }),
  disease({
    title: "Bệnh Bọ trĩ",
    scientificName: "Thrips palmi",
    metaNote: "Phổ biến ở Cây trong nhà",
    category: "indoor",
    severity: "moderate",
    imageUrl: mealybugImage,
    imageAlt: "Lá cây bị bọ trĩ gây hại",
    tag: { label: "Côn trùng hại", icon: "insect" },
    summary:
      "Vệt bạc lấp lánh trên mặt lá kèm chấm phân đen nhỏ, hoa và chồi non biến dạng.",
    footnote: { text: "Đặt bẫy dính màu xanh dương", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Cháy lá do nắng",
    scientificName: "Sunscald",
    metaNote: "Đổi chỗ đặt cây đột ngột",
    category: "succulent",
    severity: "mild",
    imageUrl: powderyMildewImage,
    imageAlt: "Lá sen đá bị cháy nắng",
    tag: { label: "Môi trường", icon: "leaf" },
    summary:
      "Mảng lá bạc trắng hoặc nâu khô ở phía hướng nắng, mép vết cháy rõ ràng.",
    footnote: { text: "Ánh sáng tán xạ nhẹ", icon: "light", tone: "default" },
  }),
  disease({
    title: "Bệnh Nấm hồng",
    scientificName: "Corticium salmonicolor",
    metaNote: "Cây ăn quả lâu năm",
    category: "fruit",
    severity: "severe",
    imageUrl: cercosporaImage,
    imageAlt: "Cành cây bị nấm hồng",
    tag: { label: "Bệnh nấm", icon: "fungus" },
    summary:
      "Lớp nấm màu hồng phấn bao quanh cành, vỏ nứt và cành phía trên héo khô.",
    footnote: { text: "Cạo vết bệnh, quét thuốc gốc đồng", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Ốc bươu hại cây thủy sinh",
    scientificName: "Pomacea canaliculata",
    metaNote: "Bể thủy sinh & Ao",
    category: "aquatic",
    severity: "moderate",
    imageUrl: mealybugImage,
    imageAlt: "Lá thủy sinh bị ốc gặm",
    tag: { label: "Côn trùng hại", icon: "insect" },
    summary:
      "Lá thủy sinh bị gặm thủng lỗ lớn, trứng màu hồng bám thành chùm trên thành bể.",
    footnote: { text: "Bắt thủ công, hớt bỏ trứng", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Khô đầu lá",
    scientificName: "Leaf tip burn",
    metaNote: "Độ ẩm không khí < 40%",
    category: "indoor",
    severity: "mild",
    imageUrl: powderyMildewImage,
    imageAlt: "Chóp lá bị khô nâu",
    tag: { label: "Môi trường", icon: "leaf" },
    summary:
      "Chóp lá khô nâu giòn lan dần vào trong, thường gặp ở cây để phòng máy lạnh.",
    footnote: { text: "Phun sương tăng độ ẩm", icon: "water", tone: "default" },
  }),
  disease({
    title: "Bệnh Đốm đen hoa hồng",
    scientificName: "Diplocarpon rosae",
    metaNote: "Bonsai & Cây hoa",
    category: "bonsai",
    severity: "moderate",
    imageUrl: cercosporaImage,
    imageAlt: "Lá hồng bị đốm đen",
    tag: { label: "Bệnh nấm", icon: "fungus" },
    summary:
      "Đốm đen viền tua trên lá, lá vàng quanh đốm rồi rụng hàng loạt từ gốc lên.",
    footnote: { text: "Phác đồ: Thuốc gốc đồng", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Rệp muội",
    scientificName: "Aphis gossypii",
    metaNote: "Tập trung ở chồi non",
    category: "fruit",
    severity: "moderate",
    imageUrl: mealybugImage,
    imageAlt: "Rệp muội bám trên đọt non",
    tag: { label: "Côn trùng hại", icon: "insect" },
    summary:
      "Rệp xanh đen bu dày ở đọt non, lá xoăn lại và có dịch ngọt dẫn dụ kiến.",
    footnote: { text: "Xịt nước xà phòng loãng", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Tuyến trùng rễ",
    scientificName: "Meloidogyne spp.",
    metaNote: "Đất trồng tái sử dụng",
    category: "bonsai",
    severity: "severe",
    imageUrl: rootRotImage,
    imageAlt: "Rễ cây sưng u do tuyến trùng",
    tag: { label: "Đất & Rễ", icon: "soil" },
    summary:
      "Rễ sưng u bướu từng chuỗi, cây còi cọc và héo vào buổi trưa dù đủ nước.",
    footnote: { text: "Cần thay giá thể ngay", icon: "warning", tone: "danger" },
  }),
  disease({
    title: "Bệnh Mốc xám",
    scientificName: "Botrytis cinerea",
    metaNote: "Độ ẩm > 85%",
    category: "indoor",
    severity: "moderate",
    imageUrl: powderyMildewImage,
    imageAlt: "Lá và hoa bị mốc xám",
    tag: { label: "Bệnh nấm", icon: "fungus" },
    summary:
      "Lớp mốc xám tro phủ hoa và lá già, phần mô bị bệnh mềm nhũn rồi khô teo.",
    footnote: { text: "Cắt tỉa cho thông thoáng", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Tảo nâu (Diatom)",
    scientificName: "Bacillariophyta",
    metaNote: "Bể mới thiết lập",
    category: "aquatic",
    severity: "mild",
    imageUrl: powderyMildewImage,
    imageAlt: "Tảo nâu phủ trên lá thủy sinh",
    tag: { label: "Tảo hại", icon: "leaf" },
    summary:
      "Lớp phủ màu nâu bụi trên lá và đá, lau nhẹ là sạch, thường tự hết sau vài tuần.",
    footnote: { text: "Thả ốc Nerita dọn tảo", icon: "treatment", tone: "default" },
  }),
  disease({
    title: "Bệnh Loét cam",
    scientificName: "Xanthomonas citri",
    metaNote: "Cây có múi",
    category: "fruit",
    severity: "severe",
    imageUrl: cercosporaImage,
    imageAlt: "Lá cam bị bệnh loét",
    tag: { label: "Bệnh vi khuẩn", icon: "leaf" },
    summary:
      "Vết loét sần sùi nâu nhạt có quầng vàng trên lá, cành và quả, quả dễ rụng sớm.",
    footnote: { text: "Lây lan cực nhanh", icon: "alert", tone: "danger" },
  }),
  disease({
    title: "Bệnh Sâu đục thân",
    scientificName: "Zeuzera coffeae",
    metaNote: "Cây ăn quả lâu năm",
    category: "fruit",
    severity: "severe",
    imageUrl: rootRotImage,
    imageAlt: "Thân cây bị sâu đục",
    tag: { label: "Côn trùng hại", icon: "insect" },
    summary:
      "Lỗ đục nhỏ trên thân có mùn cưa đùn ra, cành phía trên héo đột ngột.",
    footnote: { text: "Bơm thuốc vào lỗ đục", icon: "treatment", tone: "default" },
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
  care({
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
  }),
];

const LATEST_PUBLISHED = Date.UTC(2026, 9, 12);
const DAY_MS = 24 * 60 * 60 * 1000;

// Mục đứng trước được xem là mới hơn, để trang 1 ("Mới nhất") khớp thiết kế.
export const PLANT_GUIDE_MOCK: GuideCardData[] = [
  ...DESIGN_ITEMS,
  ...EXTRA_ITEMS,
].map((item, index) => ({
  ...item,
  id: slugify(item.title),
  publishedAt: new Date(LATEST_PUBLISHED - index * DAY_MS)
    .toISOString()
    .slice(0, 10),
}));
