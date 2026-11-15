# Gộp guide_articles vào plant_types.payload và hoàn thiện AI đọc plant_types

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bảng `plant_types` (14 loại, cột `payload` jsonb) là nguồn dữ liệu cây duy nhất cho cả trang Cẩm nang lẫn AI chẩn đoán; xóa hẳn `guide_articles`.

**Architecture:** Giữ nguyên các khóa payload mà PR #49 (Vy) đã dùng cho AI (`quickParameters`, `careSchedule`, `commonIssues`, `safetyNotes`), thêm một khóa `guide` chỉ phục vụ giao diện Cẩm nang. FE đọc `GET /plant-types` rồi map sang thẻ/chi tiết bằng một mapper (giống cách `diseaseMapper.ts` đang làm với `/disease`). Backend bỏ toàn bộ chuỗi Guide (entity, repo, service, controller, seed). Phần AI sửa lỗi chọn nhầm payload và hiển thị `carePayload` ở FE.

**Tech Stack:** Spring Boot 4 (Java, JPA, jsonb), PostgreSQL/Supabase, React + TypeScript + Vite, JUnit.

## Global Constraints

- Chỉ giữ 14 loại cây đã có trong `plant-types-seed.json` (quyết định của nhóm trưởng, để thống nhất dữ liệu với mô hình ONNX). KHÔNG thêm 6 bài còn lại.
- Không đổi tên/kiểu 4 khóa payload mà AI đang đọc: `quickParameters` (object: `light`, `watering`, `soil`, `temperature`), `careSchedule` (string[]), `commonIssues` (string[]), `safetyNotes` (string[]).
- Cây ngoài 14 loại KHÔNG bị chặn: vẫn chẩn đoán kèm cảnh báo (quyết định của Vy, đã duyệt).
- Mã `crop_code` là một trong: TOMATO, PEPPER, POTATO, STRAWBERRY, APPLE, CORN, GRAPE, ORANGE, PEACH, CHERRY, SQUASH, SOYBEAN, BLUEBERRY, RASPBERRY.
- Không `DROP TABLE` trên Supabase khi chưa có xác nhận của nhóm (xem Task 6).
- Phần chẩn đoán đang được nhóm mở rộng sang phân tích ảnh đa luồng: Task 5 chỉ sửa trong `AIDiagnosisServiceImpl`, phải báo Vy trước khi merge.

## Hiện trạng đã kiểm tra (nhánh `main`, commit `21b90cb`)

| Hạng mục | Tình trạng |
|---|---|
| `plant_types.crop_code`, `payload` | ĐÃ CÓ (PR #49): entity, DTO, mapper, seed 14 loại, `findByCropCode` |
| AI đọc `plant_types` | ĐÃ CÓ một phần: `resolvePlantType`, `extractCareContext`, `buildHealthyCareProtocol`, `carePayload`, `isSupportedCrop`, `warningMessage` |
| FE hiển thị `carePayload` | CHƯA: chỉ khai báo type ở `gardenService.ts`, `plantHealthApi.ts`; không có component nào render |
| `guide_articles` | CÒN: 20 bài `kind=care` (cây nội thất/sen đá/bonsai/thủy sinh/ăn quả), 28 bài bệnh đã archive ở `docs/legacy-disease-guides.json` |
| Mức trùng giữa 20 bài và 14 loại | GẦN NHƯ KHÔNG: 14 loại là nông sản của ONNX (cà chua, ớt...), 20 bài là cây cảnh. Không có bài nào map 1-1 sang `crop_code` |
| Trang Cẩm nang | `useGuideList` = `/disease` + `/guides`; `useFeaturedGuides` (trang chủ) = `/guides`; `usePlantGuideDetail` = `/guides/{id}` rồi `/disease/{code}` |

Hệ quả: bỏ 6 bài đồng nghĩa bỏ luôn cả 20 bài (không phải "20 trừ 6"), nên trang Cẩm nang phải dựng lại thẻ chăm sóc từ 14 loại. Bộ lọc nhóm cây `indoor/succulent/bonsai/aquatic/fruit` không còn đúng (xem Task 1).

## Lỗi/khoảng trống trong code AI hiện tại (cần sửa ở Task 5)

1. `AIDiagnosisServiceImpl.resolvePlantType` (dòng ~333): nếu cây trong vườn không có `plantType` (ví dụ "Kim tiền") thì rơi xuống tra theo `hostCropEnglish` của mô hình, nên payload của CÀ CHUA bị gắn vào cây Kim tiền và đưa cho Gemini làm ngữ cảnh chăm sóc. Trái với yêu cầu "cây ngoài 14 loại chỉ kèm cảnh báo".
2. Khối tạo `warningMessage` bị lặp 3 lần (`diagnose`, `getHistoryDetail`, `consultGemini`).
3. `extractCareContext` dùng `qf.toString()` nên Gemini nhận chuỗi kiểu `{light=..., watering=...}`.
4. `getOrCreateDisease` ghi cứng phác đồ "khỏe mạnh" (dựng từ payload) vào bảng `diseases` ở lần đầu; sửa payload sau đó không còn tác dụng với dòng đã tạo.
5. FE chưa render `carePayload`/`warningMessage`/`isSupportedCrop`.

## Cấu trúc file

| File | Việc |
|---|---|
| `docs/legacy-care-guides.json` (tạo) | Lưu trữ 20 bài chăm sóc trước khi xóa |
| `docs/PLANT_TYPE_PAYLOAD_SPEC.md` (tạo) | Mô tả schema payload, thống nhất với Vy |
| `src/main/resources/plant-types-seed.json` (sửa) | Thêm khóa `guide` cho 14 loại |
| `config/PlantTypeSeedRunner.java` (sửa) | Đồng bộ đủ trường seed cho dòng đã tồn tại |
| `client/src/utils/plantTypeMapper.ts` (tạo) | `PlantTypeApiResponse` -> `CareGuideCard` / `CareGuideDetail` |
| `client/src/services/guideService.ts`, `hooks/useGuideList.ts`, `useFeaturedGuides.ts`, `usePlantGuideDetail.ts`, `constants/plantGuide.ts`, `types/plantGuide*.ts` (sửa) | Chuyển nguồn dữ liệu, đổi bộ lọc nhóm |
| `GuideController/Service/ServiceImpl/Mapper/Repository/Entity/SeedRunner`, 4 DTO `Guide*`, `guides-seed.json`, 4 test `Guide*`, dòng `/guides/**` trong `SecurityConfig`, `ErrorCode.GUIDE_NOT_FOUND` (xóa) | Gỡ chuỗi Guide |
| `AIDiagnosisServiceImpl.java` (sửa) | Task 5 |
| `client/src/components/ai/...` (tạo component hiển thị care payload) | Task 5 |

## Câu hỏi cần chốt trước khi code (đề xuất kèm theo)

1. Nhóm lọc ở trang Cẩm nang cho 14 loại. Đề xuất 3 nhóm: `fruit` (Táo, Đào, Anh đào, Cam, Nho, Dâu, Việt quất, Mâm xôi), `vegetable` (Cà chua, Ớt, Khoai tây, Bí), `crop` (Ngô, Đậu nành). Lưu trong `payload.guide.category`, không thêm cột.
2. Có drop bảng `guide_articles` trên Supabase ngay không? Đề xuất: merge code trước, drop sau khi cả nhóm pull và chạy ổn (Task 6).
3. Ai viết nội dung `guide` cho 14 loại (summary, careTopics, infoRows)? Đề xuất: Claude soạn nháp từ payload sẵn có, người phụ trách nội dung duyệt.
4. Vy đồng ý các sửa ở Task 5 không (đặc biệt mục 1 và 4)? Cần trả lời trước khi vào Task 5.

---

### Task 1: Chốt schema payload và bổ sung khóa `guide` cho 14 loại

**Files:**
- Create: `docs/PLANT_TYPE_PAYLOAD_SPEC.md`
- Create: `docs/legacy-care-guides.json` (xuất từ `guides-seed.json`)
- Modify: `src/main/resources/plant-types-seed.json`
- Modify: `src/test/java/com/plantcare/server/PlantTypeSeedRunnerTest.java`

**Interfaces:**
- Produces: schema payload dưới đây, FE (Task 3) và AI (Task 5) cùng dựa vào.

```json
{
  "quickParameters": { "light": "", "watering": "", "soil": "", "temperature": "" },
  "careSchedule": ["..."],
  "commonIssues": ["..."],
  "safetyNotes": ["..."],
  "guide": {
    "category": "fruit | vegetable | crop",
    "summary": "1-2 câu hiển thị trên thẻ",
    "metaNote": "Nhu cầu sáng: Cao",
    "tag": { "label": "Cây ăn quả", "icon": "leaf" },
    "footnote": { "text": "Tưới 2 ngày/lần", "icon": "water", "tone": "default" },
    "imageAlt": "Mô tả ảnh",
    "careTopics": [ { "icon": "sun|droplet|sprout|leaf|check", "title": "", "description": "" } ],
    "infoRows": [ { "label": "Độ khó chăm", "value": "Trung bình" } ],
    "relatedCropCodes": ["PEPPER", "POTATO"]
  }
}
```

- [ ] **Step 1: Lưu trữ 20 bài cũ**

```bash
cp src/main/resources/guides-seed.json docs/legacy-care-guides.json
```

- [ ] **Step 2: Viết test thất bại kiểm tra seed hợp lệ**

Thêm vào `PlantTypeSeedRunnerTest.java` (dùng đúng cách khởi tạo ObjectMapper/Resource đã có trong file):

```java
@Test
void seedHas14TypesAndEveryPayloadHasGuideSection() throws Exception {
    List<PlantTypeSeedRunner.PlantTypeSeedItem> items = objectMapper.readValue(
        new ClassPathResource("plant-types-seed.json").getInputStream(),
        new TypeReference<>() {});

    assertThat(items).hasSize(14);
    assertThat(items).extracting(PlantTypeSeedRunner.PlantTypeSeedItem::getCropCode)
        .containsExactlyInAnyOrderElementsOf(OnnxInferenceService.SUPPORTED_CROP_CODES);

    for (var item : items) {
        Map<String, Object> guide = (Map<String, Object>) item.getPayload().get("guide");
        assertThat(guide).as(item.getCropCode()).isNotNull();
        assertThat(guide.get("category")).isIn("fruit", "vegetable", "crop");
        assertThat((List<?>) guide.get("careTopics")).as(item.getCropCode()).hasSizeGreaterThanOrEqualTo(4);
        assertThat((List<?>) guide.get("relatedCropCodes"))
            .allSatisfy(code -> assertThat(OnnxInferenceService.isSupportedCropCode((String) code)).isTrue());
    }
}
```

- [ ] **Step 3: Chạy để thấy test thất bại**

Run: `./mvnw -q test -Dtest=PlantTypeSeedRunnerTest`
Expected: FAIL (`guide` còn null).

- [ ] **Step 4: Thêm khóa `guide` cho 14 loại trong `plant-types-seed.json`**

Dùng nội dung của 20 bài cũ làm mẫu về giọng văn/độ dài, soạn riêng cho từng loại. Ví dụ cà chua (chèn vào cuối `payload`):

```json
"guide": {
  "category": "vegetable",
  "summary": "Cà chua cần nắng 6-8 giờ, tưới đều và tỉa nhánh phụ; phòng nấm lá và thối đít quả bằng tưới sát gốc.",
  "metaNote": "Nhu cầu sáng: Cao",
  "tag": { "label": "Rau củ quả", "icon": "leaf" },
  "footnote": { "text": "Tưới 2 ngày/lần", "icon": "water", "tone": "default" },
  "imageAlt": "Cây cà chua đang ra quả",
  "careTopics": [
    { "icon": "sun", "title": "Ánh sáng", "description": "Cần nắng trực tiếp 6-8 giờ/ngày; thiếu sáng cây vươn dài, ít hoa." },
    { "icon": "droplet", "title": "Tưới nước", "description": "Tưới đẫm gốc buổi sáng, đều đặn để tránh nứt và thối đít quả; không tưới lên lá." },
    { "icon": "sprout", "title": "Đất và dinh dưỡng", "description": "Đất tơi xốp giàu mùn, pH 6.0-6.8; bón thúc đạm-lân giai đoạn tán, tăng kali khi ra quả." },
    { "icon": "leaf", "title": "Tỉa cành", "description": "Tỉa nhánh phụ sát gốc, giữ 1-2 thân chính để dồn dinh dưỡng cho quả." },
    { "icon": "check", "title": "Vệ sinh", "description": "Khử trùng kéo trước khi tỉa; nhặt lá bệnh khỏi vườn." }
  ],
  "infoRows": [
    { "label": "Tên khoa học", "value": "Solanum lycopersicum" },
    { "label": "Độ khó chăm", "value": "Trung bình" },
    { "label": "Chiều cao", "value": "1-2 m" }
  ],
  "relatedCropCodes": ["PEPPER", "POTATO"]
}
```

Làm tương tự cho 13 loại còn lại (`category` theo đề xuất ở câu hỏi 1).

- [ ] **Step 5: Viết `docs/PLANT_TYPE_PAYLOAD_SPEC.md`** với schema trên và ghi rõ: AI chỉ đọc 4 khóa gốc, FE Cẩm nang đọc cả `guide`.

- [ ] **Step 6: Chạy test**

Run: `./mvnw -q test -Dtest=PlantTypeSeedRunnerTest`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add docs/PLANT_TYPE_PAYLOAD_SPEC.md docs/legacy-care-guides.json src/main/resources/plant-types-seed.json src/test/java/com/plantcare/server/PlantTypeSeedRunnerTest.java
git commit -m "feat(plant-types): thêm payload.guide cho 14 loại cây và lưu trữ 20 bài cũ"
```

---

### Task 2: Seed runner đồng bộ đủ trường cho dòng đã tồn tại

Hiện `PlantTypeSeedRunner.run` chỉ cập nhật `cropCode` và `payload` khi dòng đã có, nên sửa `description`, `lightRequirement`, `wateringIntervalDay`, `soilType`, `defaultImageUrl` trong seed sẽ không vào DB đã có sẵn.

**Files:**
- Modify: `src/main/java/com/plantcare/server/config/PlantTypeSeedRunner.java:92-107`
- Test: `src/test/java/com/plantcare/server/PlantTypeSeedRunnerTest.java`

**Interfaces:**
- Produces: `private boolean syncSeedFields(PlantType existing, PlantTypeSeedItem item)` trả `true` nếu có thay đổi.

- [ ] **Step 1: Viết test thất bại** (dòng đã tồn tại có `description` cũ, seed có `description` mới, sau `run` phải đổi)

```java
@Test
void existingRowGetsAllSeedFieldsUpdated() {
    PlantType old = PlantType.builder().commonName("Cây Cà Chua").description("cũ").build();
    when(repository.findByCommonName("Cây Cà Chua")).thenReturn(Optional.of(old));

    runner.run(null);

    assertThat(old.getDescription()).isNotEqualTo("cũ");
    assertThat(old.getCropCode()).isEqualTo("TOMATO");
    assertThat(old.getPayload()).containsKey("guide");
}
```

- [ ] **Step 2: Chạy, thấy thất bại**

Run: `./mvnw -q test -Dtest=PlantTypeSeedRunnerTest#existingRowGetsAllSeedFieldsUpdated`
Expected: FAIL (description vẫn "cũ").

- [ ] **Step 3: Thay nhánh `else` bằng helper**

```java
} else {
    PlantType existing = existingOpt.get();
    if (syncSeedFields(existing, item)) {
        plantTypeRepository.save(existing);
        updated++;
    }
}
```

```java
private boolean syncSeedFields(PlantType e, PlantTypeSeedItem s) {
    boolean changed = false;
    if (s.getCropCode() != null && !Objects.equals(e.getCropCode(), s.getCropCode())) { e.setCropCode(s.getCropCode()); changed = true; }
    if (s.getScienificName() != null && !Objects.equals(e.getScienificName(), s.getScienificName())) { e.setScienificName(s.getScienificName()); changed = true; }
    if (s.getDescription() != null && !Objects.equals(e.getDescription(), s.getDescription())) { e.setDescription(s.getDescription()); changed = true; }
    if (s.getLightRequirement() != null && !Objects.equals(e.getLightRequirement(), s.getLightRequirement())) { e.setLightRequirement(s.getLightRequirement()); changed = true; }
    if (s.getWateringIntervalDay() != null && !Objects.equals(e.getWateringIntervalDay(), s.getWateringIntervalDay())) { e.setWateringIntervalDay(s.getWateringIntervalDay()); changed = true; }
    if (s.getSoilType() != null && !Objects.equals(e.getSoilType(), s.getSoilType())) { e.setSoilType(s.getSoilType()); changed = true; }
    if (s.getDefaultImageUrl() != null && !Objects.equals(e.getDefaultImageUrl(), s.getDefaultImageUrl())) { e.setDefaultImageUrl(s.getDefaultImageUrl()); changed = true; }
    if (s.getPayload() != null && !Objects.equals(e.getPayload(), s.getPayload())) { e.setPayload(s.getPayload()); changed = true; }
    return changed;
}
```

Ghi chú: seed là nguồn chuẩn cho 14 loại; chỉnh sửa tay trên DB cho các trường này sẽ bị ghi đè khi khởi động (báo nhóm).

- [ ] **Step 4: Chạy test, mong PASS** (`./mvnw -q test -Dtest=PlantTypeSeedRunnerTest`)

- [ ] **Step 5: Commit**

```bash
git add src/main/java/com/plantcare/server/config/PlantTypeSeedRunner.java src/test/java/com/plantcare/server/PlantTypeSeedRunnerTest.java
git commit -m "fix(plant-types): seed runner đồng bộ đủ trường cho loại cây đã tồn tại"
```

---

### Task 3: Frontend đọc Cẩm nang chăm sóc từ `/plant-types`

**Files:**
- Create: `client/src/types/plantTypeApi.ts`
- Create: `client/src/utils/plantTypeMapper.ts`
- Modify: `client/src/services/guideService.ts`
- Modify: `client/src/hooks/useGuideList.ts`, `useFeaturedGuides.ts`, `usePlantGuideDetail.ts`
- Modify: `client/src/types/plantGuide.ts` (`GuideCategory`), `client/src/constants/plantGuide.ts` (`GUIDE_CATEGORY_OPTIONS`)
- Modify: `client/src/components/users/plant-guide-detail/CareGuideDetailView.tsx` (commonIssues là chuỗi, không có nhãn)

**Interfaces:**
- Consumes: payload schema Task 1; `GET /plant-types` trả `PlantTypeResponse` (đã có `cropCode`, `payload`, `defaultImageUrl`, `updatedAt`).
- Produces:
  - `toCareCard(api: PlantTypeApiResponse): CareGuideCard`
  - `toCareGuide(api: PlantTypeApiResponse, all: PlantTypeApiResponse[]): { item: CareGuideCard; detail: CareGuideDetail; related: CareGuideCard[] }`
  - `guideService.getPlantTypes(): Promise<PlantTypeApiResponse[]>`
  - id của thẻ chăm sóc = `cropCode.toLowerCase()` (ví dụ `tomato`), URL `/plant-guide/tomato`. Không trùng id bệnh (dạng `Tomato___Early_blight`).

- [ ] **Step 1: Test mapper thất bại** (`client/src/utils/plantTypeMapper.test.ts`, dùng runner test đang có của client; nếu client chưa có test runner thì kiểm bằng `npm run build` + chạy thủ công ở Task 6)

```ts
import { toCareCard } from "./plantTypeMapper";

const tomato = {
  id: 1, cropCode: "TOMATO", commonName: "Cây Cà Chua", scienificName: "Solanum lycopersicum",
  defaultImageUrl: "https://x/cay-ca-chua.jpg", updatedAt: "2026-11-15",
  payload: {
    quickParameters: { light: "6-8h", watering: "2 ngày/lần", soil: "tơi xốp", temperature: "20-30°C" },
    guide: { category: "vegetable", summary: "s", metaNote: "m", tag: { label: "Rau củ quả", icon: "leaf" },
             footnote: { text: "f", icon: "water", tone: "default" }, imageAlt: "a", careTopics: [], infoRows: [], relatedCropCodes: [] },
  },
};

test("map card", () => {
  const card = toCareCard(tomato as never);
  expect(card).toMatchObject({ id: "tomato", kind: "care", category: "vegetable", title: "Cây Cà Chua", publishedAt: "2026-11-15" });
});
```

- [ ] **Step 2: Cài đặt mapper**

```ts
// client/src/utils/plantTypeMapper.ts
import type { CareGuideCard, CareGuideDetail } from "../types/plantGuide";
import type { PlantTypeApiResponse } from "../types/plantTypeApi";

const asRecord = (v: unknown): Record<string, any> =>
  v && typeof v === "object" ? (v as Record<string, any>) : {};

export const toCareId = (cropCode: string) => cropCode.toLowerCase();

export const toCareCard = (api: PlantTypeApiResponse): CareGuideCard => {
  const guide = asRecord(asRecord(api.payload).guide);
  return {
    id: toCareId(api.cropCode),
    kind: "care",
    title: api.commonName,
    scientificName: api.scienificName ?? "",
    metaNote: guide.metaNote ?? "",
    category: guide.category ?? "vegetable",
    imageUrl: api.defaultImageUrl ?? "",
    imageAlt: guide.imageAlt ?? api.commonName,
    tag: guide.tag ?? { label: "Cây trồng", icon: "leaf" },
    summary: guide.summary ?? api.description ?? "",
    footnote: guide.footnote ?? { text: "", icon: "water", tone: "default" },
    publishedAt: api.updatedAt ?? api.createdAt ?? "",
  };
};

export const toCareGuide = (api: PlantTypeApiResponse, all: PlantTypeApiResponse[]) => {
  const payload = asRecord(api.payload);
  const guide = asRecord(payload.guide);
  const qp = asRecord(payload.quickParameters);
  const byCode = new Map(all.map((p) => [p.cropCode, p]));
  const related = ((guide.relatedCropCodes ?? []) as string[])
    .map((c) => byCode.get(c))
    .filter((p): p is PlantTypeApiResponse => !!p)
    .map(toCareCard);

  const detail: CareGuideDetail = {
    id: toCareId(api.cropCode),
    description: api.description ?? "",
    careFacts: [
      { icon: "sun", label: "Ánh sáng", value: qp.light ?? "" },
      { icon: "droplet", label: "Tưới nước", value: qp.watering ?? "" },
      { icon: "thermo", label: "Nhiệt độ", value: qp.temperature ?? "" },
      { icon: "sprout", label: "Đất trồng", value: qp.soil ?? "" },
    ].filter((f) => f.value),
    careTopics: guide.careTopics ?? [],
    commonIssues: ((payload.commonIssues ?? []) as string[]).map((text) => ({ label: "", text })),
    safetyNote: ((payload.safetyNotes ?? []) as string[]).join(" ") || undefined,
    schedule: ((payload.careSchedule ?? []) as string[]).map((value, i) => ({ label: `Bước ${i + 1}`, value })),
    infoRows: guide.infoRows ?? [],
    relatedIds: related.map((r) => r.id),
  };
  return { item: toCareCard(api), detail, related };
};
```

Lưu ý khi làm: `CareGuideDetailView` hiện in `label` đậm trước `text`; với `label === ""` phải bỏ phần nhãn (sửa trong view). `schedule` của payload là câu dài theo giai đoạn nên hiển thị dạng danh sách thay vì hàng "nhãn – giá trị" nếu thấy chật.

- [ ] **Step 3: `guideService`**: thêm `getPlantTypes` (GET `/plant-types`, dùng `publicClient`), xóa `getGuides`, `getGuide`.

- [ ] **Step 4: Hooks**
  - `useGuideList.loadCards`: `Promise.allSettled([getDiseases(), getPlantTypes()])`, `careCards = plantTypes.filter(p => p.cropCode).map(toCareCard)`; bỏ `filter(kind === "care")`.
  - `useFeaturedGuides`: gọi `getPlantTypes()` rồi `pickFeaturedGuides(types.map(toCareCard), count)` (hàm `pickFeaturedGuides` giữ nguyên).
  - `usePlantGuideDetail`: `loadGuideArticle(id)` thành `loadCare(id)`: lấy `getPlantTypes()`, tìm `toCareId(p.cropCode) === id`; không thấy thì ném lỗi 404 giả để rơi xuống nhánh `/disease/{code}` như hiện tại (giữ nguyên logic `isNotFound`).

- [ ] **Step 5: Bộ lọc nhóm**: `GuideCategory = "fruit" | "vegetable" | "crop"`; `GUIDE_CATEGORY_OPTIONS` = Tất cả / Bệnh cây trồng / Cây ăn quả / Rau củ / Cây lương thực & đậu. Cập nhật mọi nơi dùng `indoor|succulent|bonsai|aquatic` (grep `"bonsai"` trong `client/src`).

- [ ] **Step 6: Build + chạy FE**

Run: `cd client && npm run build`
Expected: build sạch, không lỗi type. Mở `/plant-guide`: thấy 14 thẻ chăm sóc + thẻ bệnh, lọc nhóm hoạt động, `/plant-guide/tomato` hiện chi tiết, trang chủ `DailyCareGuides` hiện 4 thẻ.

- [ ] **Step 7: Commit**

```bash
git add client/src
git commit -m "feat(guide): Cẩm nang chăm sóc đọc dữ liệu từ plant_types.payload"
```

---

### Task 4: Gỡ chuỗi Guide ở backend

Làm sau Task 3 (FE không còn gọi `/guides`).

**Files (xóa):**
- `src/main/java/com/plantcare/server/controller/GuideController.java`
- `src/main/java/com/plantcare/server/service/interfaces/GuideService.java`, `service/implement/GuideServiceImpl.java`
- `src/main/java/com/plantcare/server/mapper/GuideMapper.java`
- `src/main/java/com/plantcare/server/repository/GuideRepository.java`
- `src/main/java/com/plantcare/server/entity/GuideArticle.java`
- `src/main/java/com/plantcare/server/config/GuideSeedRunner.java`
- `src/main/java/com/plantcare/server/dto/response/Guide{Detail,Summary,Tag,Footnote}Response.java`
- `src/main/resources/guides-seed.json`
- `src/test/java/com/plantcare/server/Guide{Controller,Mapper,SeedRunner,Service}Test.java`

**Files (sửa):**
- `config/SecurityConfig.java:139` bỏ dòng `.requestMatchers(HttpMethod.GET, "/guides/**").permitAll()`
- `exception/ErrorCode.java:27` bỏ `GUIDE_NOT_FOUND`
- `docs/DISEASE_IMAGE_CREDITS.md`, `docs/Architecture.md`: sửa chỗ nhắc `guide_articles` (grep để tìm)

- [ ] **Step 1: Xóa file**

```bash
git rm src/main/java/com/plantcare/server/controller/GuideController.java \
  src/main/java/com/plantcare/server/service/interfaces/GuideService.java \
  src/main/java/com/plantcare/server/service/implement/GuideServiceImpl.java \
  src/main/java/com/plantcare/server/mapper/GuideMapper.java \
  src/main/java/com/plantcare/server/repository/GuideRepository.java \
  src/main/java/com/plantcare/server/entity/GuideArticle.java \
  src/main/java/com/plantcare/server/config/GuideSeedRunner.java \
  src/main/java/com/plantcare/server/dto/response/GuideDetailResponse.java \
  src/main/java/com/plantcare/server/dto/response/GuideSummaryResponse.java \
  src/main/java/com/plantcare/server/dto/response/GuideTagResponse.java \
  src/main/java/com/plantcare/server/dto/response/GuideFootnoteResponse.java \
  src/main/resources/guides-seed.json \
  src/test/java/com/plantcare/server/GuideControllerTest.java \
  src/test/java/com/plantcare/server/GuideMapperTest.java \
  src/test/java/com/plantcare/server/GuideSeedRunnerTest.java \
  src/test/java/com/plantcare/server/GuideServiceTest.java
```

- [ ] **Step 2: Sửa `SecurityConfig` và `ErrorCode`** như danh sách trên.

- [ ] **Step 3: Kiểm tra không còn tham chiếu**

Run: `grep -rIn -i "GuideArticle\|GuideService\|GuideRepository\|guides-seed\|/guides" src client/src docs | grep -v legacy-`
Expected: không có kết quả.

- [ ] **Step 4: Chạy toàn bộ test**

Run: `./mvnw -q test`
Expected: PASS (nếu bị chặn bởi kết nối DB cloud thì ghi lại và chạy các test đơn vị liên quan).

- [ ] **Step 5: Commit**

```bash
git commit -m "refactor(guide): xóa guide_articles và toàn bộ API /guides"
```

---

### Task 5: AI chẩn đoán đọc plant_types đúng và hiển thị ra giao diện

Cần Vy xem lại trước khi merge (xem Global Constraints).

**Files:**
- Modify: `src/main/java/com/plantcare/server/service/implement/AIDiagnosisServiceImpl.java`
- Test: `src/test/java/com/plantcare/server/AIDiagnosisControllerTest.java` (đã có test cho nhánh crop_code; thêm ca dưới đây)
- Create: `client/src/components/ai/CarePayloadPanel.tsx` và gắn vào màn kết quả chẩn đoán (tìm component đang render `geminiAdvice` bằng `grep -rn geminiAdvice client/src`)

**Interfaces:**
- Consumes: `PlantType.getPayload()` (schema Task 1), `OnnxInferenceService.isSupportedCropCode`.
- Produces:
  - `resolvePlantType(Plant plant, String hostCropEnglish)` mới: chỉ tra theo mô hình khi `plant == null`, hoặc khi cây khớp tên với loại mô hình đoán.
  - `private String buildCropWarning(Plant plant, boolean isCropMatch, Float confidence)` dùng chung 3 nơi.
  - `extractCareContext(PlantType)` trả chuỗi nhiều dòng `Ánh sáng: ...\nTưới nước: ...`.

- [ ] **Step 1: Test thất bại cho lỗi mục 1** (cây "Kim tiền", `plantType = null`, mô hình đoán lá cà chua: phải KHÔNG có `carePayload`, `isSupportedCrop=false`, có `warningMessage`)

```java
@Test
void plantWithoutPlantTypeDoesNotInheritModelCropPayload() throws Exception {
    Plant kimTien = Plant.builder().id(7).plantName("Kim tiền").plantType(null).build();
    when(plantRepository.findById(7)).thenReturn(Optional.of(kimTien));
    // onnxInferenceService đã được mock trả lớp Tomato___Early_blight (xem các test hiện có trong file)

    DiagnosisResponse res = service.diagnose(file, 7, false);

    assertThat(res.getCarePayload()).isNull();
    assertThat(res.getIsSupportedCrop()).isFalse();
    assertThat(res.getWarningMessage()).contains("chưa nằm trong danh mục 14 cây trồng");
    verify(plantTypeRepository, never()).findByCropCode(any());
}
```

- [ ] **Step 2: Chạy, thấy thất bại**

Run: `./mvnw -q test -Dtest=AIDiagnosisControllerTest#plantWithoutPlantTypeDoesNotInheritModelCropPayload`
Expected: FAIL (`carePayload` đang là payload cà chua).

- [ ] **Step 3: Sửa `resolvePlantType`**

```java
private PlantType resolvePlantType(Plant plant, String hostCropEnglish) {
    if (plant != null) {
        if (plant.getPlantType() != null) {
            return plant.getPlantType();   // cây trong vườn: ưu tiên loại cây người dùng đã gán
        }
        // Chưa gán loại cây: chỉ dùng payload của loài mô hình đoán khi tên cây khớp loài đó
        return isPlantMatchingCrop(plant, hostCropEnglish) ? findByModelCrop(hostCropEnglish) : null;
    }
    return findByModelCrop(hostCropEnglish);  // chẩn đoán tự do
}

private PlantType findByModelCrop(String hostCropEnglish) {
    if (hostCropEnglish == null || hostCropEnglish.isBlank()) return null;
    return plantTypeRepository.findByCropCode(hostCropEnglish.trim().toUpperCase()).orElse(null);
}
```

Với test Step 1 ("Kim tiền" không khớp cà chua) `findByCropCode` không bao giờ được gọi, đúng như `verify(never())`.

- [ ] **Step 4: Chạy test, mong PASS**

- [ ] **Step 5: Dedupe cảnh báo**: thay 3 khối `warningMessage` trong `diagnose`, `getHistoryDetail`, `consultGemini` bằng

```java
private String buildCropWarning(Plant plant, boolean isCropMatch, Float confidence) {
    if (plant != null && !isCropMatch) {
        return "Loại cây này (" + plant.getPlantName() + ") chưa nằm trong danh mục 14 cây trồng tối ưu của mô hình AI. "
             + "Kết quả phân tích mang tính chất tham khảo dựa trên nhận diện hình thái tổn thương phiến lá tương đồng.";
    }
    if (confidence != null && confidence < 60.0f) {
        return "Độ tin cậy nhận diện ở mức trung bình (" + String.format("%.1f", confidence) + "%). "
             + "Khuyến nghị quan sát kỹ biểu hiện thực tế hoặc chụp lại góc ảnh rõ nét hơn.";
    }
    return null;
}
```

Test hiện có phải vẫn PASS (nội dung chuỗi không đổi).

- [ ] **Step 6: `extractCareContext` định dạng cho Gemini**

```java
private String extractCareContext(PlantType t) {
    if (t == null) return null;
    Object qf = t.getPayload() == null ? null : t.getPayload().get("quickParameters");
    if (qf instanceof Map<?, ?> m && !m.isEmpty()) {
        StringBuilder sb = new StringBuilder();
        appendLine(sb, "Ánh sáng", m.get("light"));
        appendLine(sb, "Tưới nước", m.get("watering"));
        appendLine(sb, "Đất", m.get("soil"));
        appendLine(sb, "Nhiệt độ", m.get("temperature"));
        return sb.toString().trim();
    }
    return "Ánh sáng: " + t.getLightRequirement() + "\nChu kỳ tưới: " + t.getWateringIntervalDay()
         + " ngày/lần\nĐất: " + t.getSoilType();
}

private static void appendLine(StringBuilder sb, String label, Object v) {
    if (v != null) sb.append(label).append(": ").append(v).append('\n');
}
```

Test: payload cà chua cho ra chuỗi chứa `Tưới nước: 2 ngày/lần` và không chứa `{` hay `=`.

- [ ] **Step 7: Không ghi cứng phác đồ "khỏe mạnh" vào `diseases`** (mục 4). Đề xuất: ở nhánh `classInfo.isHealthy()` lưu `treatmentProtocol` chung ngắn gọn trong `diseases`, còn hướng dẫn chi tiết lấy từ `carePayload` tại thời điểm trả response (đã có `response.setCarePayload`). Sửa `buildHealthyCareProtocol` chỉ dùng để dựng chuỗi hiển thị trong response, không truyền vào `getOrCreateDisease`. Cần Vy xác nhận vì ảnh hưởng đến luồng đa luồng đang làm.

- [ ] **Step 8: FE hiển thị**: `CarePayloadPanel` nhận `carePayload`, `isSupportedCrop`, `warningMessage`:
  - `warningMessage` hiện dạng banner vàng phía trên kết quả.
  - Có `carePayload.quickParameters`: tab "Lưu ý chăm sóc cho loài cây này" với 4 thông số, `careSchedule`, `commonIssues`, `safetyNotes`.
  - `isSupportedCrop === false`: ẩn tab, chỉ hiện banner.

- [ ] **Step 9: Chạy test + build**

Run: `./mvnw -q test` và `cd client && npm run build`
Expected: PASS và build sạch.

- [ ] **Step 10: Commit**

```bash
git add src client/src
git commit -m "fix(ai-diagnosis): chỉ dùng payload của loại cây đã gán, gộp cảnh báo và hiển thị care payload"
```

---

### Task 6: Dữ liệu thật, kiểm thử tích hợp, gửi PR

- [ ] **Step 1: Kiểm tra ảnh** của 14 `defaultImageUrl` còn truy cập được:

```bash
python -c "import json,urllib.request;[print(urllib.request.urlopen(urllib.request.Request(x['defaultImageUrl'],method='HEAD')).status,x['cropCode']) for x in json.load(open('src/main/resources/plant-types-seed.json',encoding='utf8'))]"
```
Expected: 14 dòng `200`. Dòng nào lỗi thì tải ảnh lên bucket hoặc đổi URL trong seed.

- [ ] **Step 2: Chạy backend với DB dev**, xem log `Đã đồng bộ 14 loại cây vào bảng plant_types (Thêm mới: 0, Cập nhật: 14)`; gọi `GET /plant-types` kiểm `payload.guide` có đủ.

- [ ] **Step 3: Kiểm thủ công** (5 ca): trang Cẩm nang (14 thẻ + bệnh, lọc, phân trang, chi tiết, thẻ liên quan); trang chủ 4 thẻ; chẩn đoán cây cà chua đã gán loại (có tab chăm sóc); chẩn đoán cây "Kim tiền" (chỉ có cảnh báo, không có payload cà chua); chẩn đoán tự do không chọn cây (payload theo loại mô hình đoán).

- [ ] **Step 4: Drop bảng cũ (CHỈ sau khi nhóm đồng ý và đã pull code mới)**

```sql
-- Chạy trên Supabase, sau khi sao lưu
DROP TABLE IF EXISTS guide_articles;
```
`ddl-auto=update` không tự xóa bảng nên bước này làm tay.

- [ ] **Step 5: Mở PR** từ nhánh `feature/merge-guide-into-plant-types`, mô tả rõ: bỏ `/guides`, schema payload mới, các sửa ở AI cần Vy duyệt.

---

## Self-Review

- Bao phủ yêu cầu: (1) xóa `guide_articles` + dùng payload của `plant_types`, giữ 14 loại: Task 1-4, 6. (2) AI đọc `plant_types`: phần lớn đã có ở PR #49; Task 5 vá lỗi chọn nhầm payload, dedupe, định dạng ngữ cảnh Gemini, hiển thị FE; ca cây ngoài 14 loại giữ hướng "chẩn đoán kèm cảnh báo" của Vy.
- Quét placeholder: Task 1 Step 4 chỉ nêu mẫu 1/14 loại đầy đủ và yêu cầu làm 13 loại còn lại theo mẫu; đây là nội dung biên soạn cần người duyệt (câu hỏi 3), không phải chỗ trống kỹ thuật.
- Nhất quán kiểu: `toCareId`, `toCareCard`, `toCareGuide`, `getPlantTypes`, `buildCropWarning`, `resolvePlantType`, `extractCareContext` dùng cùng tên ở mọi task; id thẻ chăm sóc = `cropCode.toLowerCase()` xuyên suốt.
- Rủi ro đã biết: ghi đè seed lên chỉnh sửa tay (Task 2), nội dung `guide` của 14 loại chưa có (Task 1), Vy đang làm đa luồng nên dễ xung đột ở `AIDiagnosisServiceImpl` (Task 5).
