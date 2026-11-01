import type { DiseaseDetail } from "../../../types/plantGuideDetail";

// Chi tiết bệnh đã được biên soạn (khóa theo id của thẻ). Mục không có ở đây chỉ hiển thị dữ liệu của thẻ.
export const DISEASE_DETAILS: Record<string, DiseaseDetail> = {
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
