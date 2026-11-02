import type { CareGuideDetail } from "../../../types/plantGuideDetail";

// Chi tiết cẩm nang chăm sóc đã được biên soạn (khóa theo id của thẻ). Mục không có ở đây chỉ hiển thị dữ liệu của thẻ.
export const CARE_GUIDE_DETAILS: Record<string, CareGuideDetail> = {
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
