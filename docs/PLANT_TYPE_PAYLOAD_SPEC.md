# Schema `plant_types.payload`

Cột `payload` (jsonb) của bảng `plant_types` là nguồn dữ liệu chăm sóc duy nhất cho 14 loại cây của dự án.
Hai nơi đọc nó:

| Nơi đọc | Khóa dùng | Ghi chú |
|---|---|---|
| AI chẩn đoán (`AIDiagnosisServiceImpl`, `GeminiConsultantService`) | `quickParameters`, `careSchedule`, `commonIssues`, `safetyNotes` | KHÔNG đổi tên/kiểu 4 khóa này khi chưa báo người phụ trách AI |
| Trang Cẩm nang (FE, `plantTypeMapper.ts`) | cả 4 khóa trên + `guide` | `guide` chỉ phục vụ giao diện, AI bỏ qua |

Nguồn chuẩn là `src/main/resources/plant-types-seed.json`. Khi khởi động, `PlantTypeSeedRunner` đồng bộ seed vào DB
(chỉnh tay trên DB cho các trường có trong seed sẽ bị ghi đè).

`crop_code` là mã chuẩn khớp trực tiếp với `hostCropEnglish` của mô hình ONNX:
TOMATO, PEPPER, POTATO, STRAWBERRY, APPLE, CORN, GRAPE, ORANGE, PEACH, CHERRY, SQUASH, SOYBEAN, BLUEBERRY, RASPBERRY.

## Cấu trúc

```json
{
  "quickParameters": {
    "light": "Nắng trực tiếp 6-8 giờ/ngày",
    "watering": "2 ngày/lần, tưới đẫm gốc buổi sáng sớm",
    "soil": "Đất thịt nhẹ, giàu mùn hữu cơ, pH 6.0 - 6.8",
    "temperature": "20°C - 30°C"
  },
  "careSchedule": ["Giai đoạn ...: ...", "..."],
  "commonIssues": ["Mô tả vấn đề/bệnh thường gặp", "..."],
  "safetyNotes": ["Lưu ý an toàn/chăm sóc", "..."],
  "guide": {
    "category": "fruit | vegetable | crop",
    "summary": "1-2 câu hiển thị trên thẻ danh sách",
    "metaNote": "Nhu cầu sáng: Cao",
    "tag": { "label": "Rau củ quả", "icon": "leaf" },
    "footnote": { "text": "Tưới 2 ngày/lần", "icon": "water", "tone": "default" },
    "imageAlt": "Mô tả ảnh cho trình đọc màn hình",
    "careTopics": [
      { "icon": "sun | droplet | sprout | leaf | check", "title": "Ánh sáng", "description": "..." }
    ],
    "infoRows": [ { "label": "Độ khó chăm", "value": "Trung bình" } ],
    "relatedCropCodes": ["PEPPER", "POTATO"]
  }
}
```

## Quy ước

- `guide.category`: `fruit` (cây ăn quả), `vegetable` (rau củ quả), `crop` (cây lương thực và đậu). Là nhóm lọc ở trang Cẩm nang.
- `guide.tag.icon`: một trong `fungus | insect | soil | leaf | air`. `guide.footnote.icon`: một trong `treatment | warning | neem | water | light | alert`; `tone`: `default | danger`.
- `guide.careTopics`: tối thiểu 4 mục; `icon` chỉ nhận 5 giá trị ở bảng trên.
- `guide.infoRows`: tối thiểu 3 mục.
- `guide.relatedCropCodes`: các `crop_code` hợp lệ, không tự tham chiếu chính mình.
- `quickParameters.light/watering/soil/temperature` cũng được trang Cẩm nang dùng làm 4 ô "thông số nhanh".
- Id của thẻ chăm sóc trên URL là `crop_code` viết thường, ví dụ `/plant-guide/tomato`.

Các ràng buộc trên được kiểm bởi `PlantTypeSeedRunnerTest.seedFile_everyPayloadHasGuideSectionForCareGuidePage`.
