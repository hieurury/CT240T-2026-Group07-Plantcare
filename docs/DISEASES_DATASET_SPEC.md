# TÀI LIỆU QUY CHUẨN DỮ LIỆU BẢNG BỆNH HẠI (`diseases`) THEO MODEL ONNX
> **Dự án:** PlantCare (Hệ thống Chăm sóc & Chẩn đoán Bệnh Cây trồng)  
> **Tác giả:** Trần Tường Vy   
> **Cập nhật:** Tháng 11/2026  
> **Mục đích:** Quy chuẩn hóa 38 nhãn phân loại của mô hình thị giác máy tính `model.onnx` (MobileNetV2 PlantVillage) tương thích 1:1 với 14 loài cây trồng trong cơ sở dữ liệu PostgreSQL.

---

## 1. SƠ ĐỒ ĐỒNG BỘ DỮ LIỆU TỪ MÔ HÌNH SANG CƠ SỞ DỮ LIỆU

```text
       [Ảnh chụp lá cây] (user_plants / file upload)
                │
                ▼
      [Tiền xử lý ảnh] (224x224 RGB, ImageNet Normalize NCHW)
                │
                ▼
      [Inference model.onnx] (Output: 38 Logits qua Softmax)
                │
                ▼
     [Tìm Top 1: ClassInfo.code] (Ví dụ: "Tomato___Late_blight")
                │
                ▼
 [Truy vấn CSDL: SELECT * FROM diseases WHERE disease_code = ?]
                │
         ┌──────┴────────────────────────┐
         ▼                               ▼
   [Đã có sẵn trong DB]         [Chưa có trong DB]
   Lấy phác đồ, triệu chứng     Tự động tạo mới (fallback adapt)
   trả về cho Frontend          lưu vào DB và trả về kết quả
                │
                ▼
   [Lưu lịch sử chẩn đoán vào bảng ai_diagnosis_history]
                │
                ▼
   [Thẩm định phản hồi & Xuất Dataset phục vụ Retrain]
   (ai_model_feedback ──> dataset_annotations.json ──> Retrain ONNX)
```

---

## 2. BẢNG DANH MỤC 14 LOÀI CÂY TRỒNG VÀ PHÂN BỐ 38 TRẠNG THÁI

| STT | Loài cây (Tiếng Việt) | Tên tiếng Anh | Số trạng thái | Danh sách mã nhãn (`disease_code`) |
|:---:|:---|:---|:---:|:---|
| **1** | Cây Cà chua | Tomato | **10** | `Tomato___Bacterial_spot`, `Tomato___Early_blight`, `Tomato___Late_blight`, `Tomato___Leaf_Mold`, `Tomato___Septoria_leaf_spot`, `Tomato___Spider_mites`, `Tomato___Target_Spot`, `Tomato___Tomato_Yellow_Leaf_Curl_Virus`, `Tomato___Tomato_mosaic_virus`, `Tomato___healthy` |
| **2** | Cây Ớt / Ớt chuông | Pepper | **2** | `Pepper___Bacterial_spot`, `Pepper___healthy` |
| **3** | Cây Khoai tây | Potato | **3** | `Potato___Early_blight`, `Potato___Late_blight`, `Potato___healthy` |
| **4** | Cây Dâu tây | Strawberry | **2** | `Strawberry___Leaf_scorch`, `Strawberry___healthy` |
| **5** | Cây Ngô (Bắp) | Corn | **4** | `Corn___Cercospora_leaf_spot`, `Corn___Common_rust`, `Corn___Northern_Leaf_Blight`, `Corn___healthy` |
| **6** | Cây Nho | Grape | **4** | `Grape___Black_rot`, `Grape___Esca_(Black_Measles)`, `Grape___Leaf_blight`, `Grape___healthy` |
| **7** | Cây Táo | Apple | **4** | `Apple___Apple_scab`, `Apple___Black_rot`, `Apple___Cedar_apple_rust`, `Apple___healthy` |
| **8** | Cây Đào | Peach | **2** | `Peach___Bacterial_spot`, `Peach___healthy` |
| **9** | Cây Anh đào (Cherry) | Cherry | **2** | `Cherry___Powdery_mildew`, `Cherry___healthy` |
| **10** | Cây Cam / Quýt / Chanh | Orange | **1** | `Orange___Haunglongbing` |
| **11** | Cây Bí / Bí đỏ | Squash | **1** | `Squash___Powdery_mildew` |
| **12** | Cây Đậu nành (Đậu tương) | Soybean | **1** | `Soybean___healthy` |
| **13** | Cây Việt quất | Blueberry | **1** | `Blueberry___healthy` |
| **14** | Cây Mâm xôi | Raspberry | **1** | `Raspberry___healthy` |
| **TỔNG** | **14 loài cây** | — | **38 nhãn** | **26 bệnh lý hại thực vật + 12 trạng thái mô khỏe mạnh** |

---

## 3. CẤU TRÚC CHI TIẾT 38 TRẠNG THÁI / BỆNH HẠI ĐƯA VÀO BẢNG `diseases`

### Quy ước các trường dữ liệu:
* `disease_code`: Mã nhãn chuẩn xác xuất từ đầu ra của `model.onnx`.
* `common_name`: Tên thông dụng tiếng Việt hiển thị trên giao diện người dùng.
* `scientific_name`: Tên khoa học của tác nhân gây bệnh (nấm, vi khuẩn, virus, nhện hại).
* `pathogen_type`: Loại tác nhân (`FUNGI`, `BACTERIA`, `VIRUS`, `PEST`, `NONE`).
* `severity_level`: Cấp độ nguy hiểm (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
* `treatment_protocol`: Phác đồ 3 cấp độ (Cơ học/Cách ly - Sinh học - Hóa học/Đặc trị).

---

### NHÓM 1: CÂY CÀ CHUA (TOMATO) — 10 TRẠNG THÁI

#### 1. `Tomato___Bacterial_spot`
* **Tên tiếng Việt:** Bệnh đốm vi khuẩn trên cà chua
* **Tên khoa học:** *Xanthomonas campestris pv. vesicatoria*
* **Tác nhân:** `BACTERIA` | **Mức độ:** `HIGH`
* **Triệu chứng:** Xuất hiện các đốm nhỏ úng nước 1-3mm màu nâu sẫm đến đen ở cả 2 mặt lá, xung quanh đốm có quầng viền màu vàng tươi. Khi bệnh nặng các đốm liên kết làm phiến lá khô giòn rách nát, cây rụng lá nhanh chóng để lại cành trơ trụi.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Vặt bỏ toàn bộ lá bệnh dưới gốc cho vào túi nilon đem tiêu hủy xa vườn. Tránh tưới phun mưa lên tán lá vào buổi chiều tối.
  * *Bước 2 (Chế phẩm sinh học):* Phun sương đều 2 mặt lá dung dịch Nano Đồng (nồng độ 30-40ppm) hoặc chế phẩm vi khuẩn đối kháng *Bacillus subtilis*.
  * *Bước 3 (Can thiệp đặc trị):* Phun luân phiên thuốc gốc đồng kết hợp kháng sinh thực vật chứa hoạt chất Kasugamycin (Kasumin 2SL) hoặc Copper Hydroxide (Champion 77WP).

#### 2. `Tomato___Early_blight`
* **Tên tiếng Việt:** Bệnh đốm vòng cháy lá sớm cà chua
* **Tên khoa học:** *Alternaria solani*
* **Tác nhân:** `FUNGI` | **Mức độ:** `HIGH`
* **Triệu chứng:** Vết bệnh hình tròn hoặc bầu dục màu nâu sẫm, đặc trưng bởi các đường gờ vân vòng tròn đồng tâm xếp lớp như bia bắn đạn. Vùng thịt lá bao quanh vết bệnh ngả vàng úa, thường phát sinh trước tiên ở các tầng lá già sát mặt đất.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Cắt tỉa sạch sẽ toàn bộ lá già, lá sát mặt đất trong bán kính 20cm tính từ gốc để tạo độ thông thoáng.
  * *Bước 2 (Chế phẩm sinh học):* Phun tinh dầu Neem (Neem oil) pha loãng với nước rửa chén sinh học (tỷ lệ 5ml Neem + 2ml nước rửa chén / 1 lít nước ấm), phun 5 ngày/lần.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc diệt nấm phổ rộng chứa hoạt chất Mancozeb (Dithane M-45), Chlorothalonil hoặc Difenoconazole (Score 250EC).

#### 3. `Tomato___Late_blight`
* **Tên tiếng Việt:** Bệnh mốc sương (sương mai) cà chua
* **Tên khoa học:** *Phytophthora infestans*
* **Tác nhân:** `FUNGI` | **Mức độ:** `CRITICAL`
* **Triệu chứng:** Vết bệnh ban đầu xuất hiện ở mép hoặc chóp phiến lá dạng úng nước màu xanh xám, sau lan rất nhanh thành mảng hoại tử màu nâu đen ẩm ướt. Khi trời ẩm ướt hoặc nhiều sương, mặt dưới phiến lá xuất hiện một lớp màng nấm trắng mịn như sương muối. Thân cây bị đốm thâm đen, dễ gãy gục đột ngột.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Lập tức cách ly chậu cây bệnh, cắt bỏ triệt để cành lá nhiễm bệnh nặng. Ngưng tuyệt đối việc tưới nước lên lá, chỉ tưới nhẹ vào gốc vào buổi sáng.
  * *Bước 2 (Chế phẩm sinh học):* Phun dung dịch Nano Bạc nồng độ 50ppm hoặc dịch chiết tỏi - ớt tươi để ngăn chặn bào tử nấm phóng thích trong không khí.
  * *Bước 3 (Can thiệp đặc trị):* Phun khẩn cấp thuốc đặc trị nấm Oomycete chứa Metalaxyl + Mancozeb (Ridomil Gold 68WG) hoặc Fosetyl Aluminium (Aliette 800WG) ướt đều 2 mặt tán lá.

#### 4. `Tomato___Leaf_Mold`
* **Tên tiếng Việt:** Bệnh mốc lá cà chua
* **Tên khoa học:** *Passalora fulva* (đồng nghĩa *Cladosporium fulvum*)
* **Tác nhân:** `FUNGI` | **Mức độ:** `MEDIUM`
* **Triệu chứng:** Mặt trên phiến lá xuất hiện các đốm màu vàng nhạt hoặc xanh lục nhạt không rõ viền ranh giới. Mặt dưới lá ngay tại vị trí đốm mọc lên một lớp nấm mốc mịn màu xám ô-liu đến nâu sẫm mịn màng như nhung.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Giảm độ ẩm không khí trong vườn hoặc nhà kính (<80%), mở cửa thông gió, tăng khoảng cách giữa các chậu cây.
  * *Bước 2 (Chế phẩm sinh học):* Phun nấm đối kháng *Trichoderma harzianum* định kỳ hàng tuần để lấn át bào tử nấm mốc.
  * *Bước 3 (Can thiệp đặc trị):* Phun luân phiên thuốc chứa Azoxystrobin (Amistar 250SC) hoặc Difenoconazole liều lượng 1ml/lít nước.

#### 5. `Tomato___Septoria_leaf_spot`
* **Tên tiếng Việt:** Bệnh đốm lá Septoria cà chua
* **Tên khoa học:** *Septoria lycopersici*
* **Tác nhân:** `FUNGI` | **Mức độ:** `MEDIUM`
* **Triệu chứng:** Mặt lá xuất hiện dày đặc hàng chục đốm tròn nhỏ li ti đường kính 2–3mm. Tâm đốm màu xám trắng tro, xung quanh có viền màu nâu đậm hoặc đen. Ở giữa tâm đốm quan sát thấy các chấm đen tí hon (quả thể nấm pycnidia).
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Vặt bỏ lá bệnh sát gốc, phủ rơm hoặc màng phủ nông nghiệp lên mặt chậu để ngăn nước mưa bắn đất mang mầm nấm lên lá.
  * *Bước 2 (Chế phẩm sinh học):* Phun dung dịch baking soda (muối nở 5g/lít) kết hợp dầu khoáng sinh học SK Enspray 99EC.
  * *Bước 3 (Can thiệp đặc trị):* Sử dụng Copper Oxychloride hoặc Chlorothalonil phun ướt đẫm tán lá định kỳ 7 ngày/lần trong 2 tuần.

#### 6. `Tomato___Spider_mites`
* **Tên tiếng Việt:** Nhện đỏ hại lá cà chua (Two-spotted spider mite)
* **Tên khoa học:** *Tetranychus urticae*
* **Tác nhân:** `PEST` | **Mức độ:** `HIGH`
* **Triệu chứng:** Mặt trên phiến lá lấm tấm vô số chấm trắng hoặc vàng nhỏ li ti như hạt cát rắc, lá xỉn màu và giòn. Mặt dưới lá xuất hiện mạng tơ mỏng manh bám đầy lá non và chồi, có nhiều con nhện đỏ nhỏ li ti di chuyển chích hút nhựa cây.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Dùng vòi nước có áp lực vừa phải xịt thẳng vào mặt dưới tán lá vào buổi sáng để rửa trôi nhện và phá vỡ mạng tơ.
  * *Bước 2 (Chế phẩm sinh học):* Phun dung dịch dầu Neem nguyên chất ép lạnh hoặc cồn gừng tỏi ớt 3 ngày/lần để diệt trứng và ấu trùng nhện.
  * *Bước 3 (Can thiệp đặc trị):* Phun luân phiên các hoạt chất đặc trị nhện đỏ kháng thuốc như Abamectin (Reasgant 3.6EC), Hexythiazox hoặc Fenpyroximate (Ortus 5SC).

#### 7. `Tomato___Target_Spot`
* **Tên tiếng Việt:** Bệnh đốm mắt cua trên cà chua
* **Tên khoa học:** *Corynespora cassiicola*
* **Tác nhân:** `FUNGI` | **Mức độ:** `MEDIUM`
* **Triệu chứng:** Vết bệnh hình tròn hoặc hơi bất định màu nâu sáng, có các vòng đồng tâm sắc nét bao bọc bởi quầng vàng rộng, nhìn giống mắt cua hoặc bia mục tiêu. Bệnh lây lan mạnh làm lá rụng sớm, quả non xuất hiện đốm lõm tròn màu nâu.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Thu gom toàn bộ tàn dư lá bệnh rơi rụng quanh gốc đem tiêu hủy, tỉa thông tán lá.
  * *Bước 2 (Chế phẩm sinh học):* Bổ sung phân bón lá Canxi - Silic hữu cơ giúp tăng độ dày vách tế bào biểu bì chống nấm xâm nhập.
  * *Bước 3 (Can thiệp đặc trị):* Sử dụng thuốc có hoạt chất Pyraclostrobin, Boscalid hoặc Tebuconazole phun vào thời điểm mới chớm xuất hiện đốm.

#### 8. `Tomato___Tomato_Yellow_Leaf_Curl_Virus`
* **Tên tiếng Việt:** Bệnh virus xoăn vàng lá cà chua (TYLCV)
* **Tên khoa học:** *Tomato yellow leaf curl virus*
* **Tác nhân:** `VIRUS` | **Mức độ:** `CRITICAL`
* **Triệu chứng:** Phần đọt non và lá trên ngọn bị biến dạng nặng nề, mép lá cong queo cuộn đứng ngược lên trên hình chiếc thìa/lòng thuyền. Phiến lá chuyển sang màu vàng chanh, dày và giòn cứng. Cây còi cọc nghiêm trọng, đốt thân ngắn lại, hoa bị rụng và không thể đậu quả.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Nhổ bỏ toàn bộ cây đã có biểu hiện xoăn ngọn cho vào bao kín tiêu hủy để tránh lây lan cả vườn (virus không chữa được bằng thuốc hóa học).
  * *Bước 2 (Chế phẩm sinh học):* Treo bẫy dính màu vàng xung quanh chậu để bẫy và tiêu diệt bọ phấn trắng (*Bemisia tabaci*) – véc-tơ truyền bệnh virus.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc phòng trừ bọ phấn trắng cho các cây còn lại bằng Dinotefuran (Oshin), Thiamethoxam hoặc Pymetrozine (Chess 50WG).

#### 9. `Tomato___Tomato_mosaic_virus`
* **Tên tiếng Việt:** Bệnh virus khảm lá cà chua (ToMV)
* **Tên khoa học:** *Tomato mosaic virus*
* **Tác nhân:** `VIRUS` | **Mức độ:** `CRITICAL`
* **Triệu chứng:** Phiến lá loang lổ xen kẽ các mảng màu xanh đậm và vàng nhạt như bức tranh ghép khảm gạch. Bề mặt lá phồng rộp gồ ghề, lá non biến dạng nhỏ hẹp dài như sợi dây giày (fern-leaf). Cây sinh trưởng cằn cỗi, quả chín loang lổ sần sùi.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Nhổ tiêu hủy cây bệnh. Khử trùng kéo cắt, tay cầm và chậu trồng bằng cồn 70° hoặc xà phòng (virus ToMV lây lan cực mạnh qua cọ xát cơ giới).
  * *Bước 2 (Chế phẩm sinh học):* Bổ sung phân vi lượng kẽm, magie và axit amin hữu cơ cho cây lân cận để tăng sức đề kháng tự nhiên.
  * *Bước 3 (Can thiệp đặc trị):* Phun Chitosan nồng độ 1-2% kích thích cơ chế miễn dịch tự vệ của thực vật (Systemic Acquired Resistance - SAR).

#### 10. `Tomato___healthy`
* **Tên tiếng Việt:** Cây cà chua khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Toàn bộ phiến lá có màu xanh đồng nhất, phiến lá phẳng, rìa lá nguyên vẹn, mặt lá không có vết hoại tử, đốm nấm hay mạng tơ chích hút. Đọt non phát triển vươn thẳng.
* **Phác đồ điều trị:**
  * *Bước 1:* Duy trì tưới nước đều đặn vào buổi sáng khi đất mặt khô ráo, tránh tưới đẫm làm ngập úng gốc.
  * *Bước 2:* Bổ sung phân trùn quế hoặc phân hữu cơ vi sinh định kỳ mỗi 15 ngày/lần.
  * *Bước 3:* Phun phòng ngừa tinh dầu Neem định kỳ 10 ngày/lần để chủ động xua đuổi côn trùng gây hại.

---

### NHÓM 2: CÂY ỚT / ỚT CHUÔNG (PEPPER) — 2 TRẠNG THÁI

#### 11. `Pepper___Bacterial_spot`
* **Tên tiếng Việt:** Bệnh đốm vi khuẩn trên ớt
* **Tên khoa học:** *Xanthomonas campestris pv. vesicatoria*
* **Tác nhân:** `BACTERIA` | **Mức độ:** `HIGH`
* **Triệu chứng:** Đốm bệnh nhỏ hình mắt tròn hoặc góc cạnh 1–3mm màu nâu đen, mặt dưới lá có viền úng nước ngậm dầu nhờn. Lá bị bệnh chuyển sang màu vàng rất nhanh và rụng hàng loạt từ dưới lên trên làm trơ cành.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Thu dọn sạch lá rụng dưới gốc, ngưng tưới phun nước lên ngọn vào ban đêm.
  * *Bước 2 (Chế phẩm sinh học):* Phun chế phẩm Nano Bạc hoặc dịch tỏi ớt nguyên chất ức chế vi khuẩn bám dính.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc gốc đồng Copper Hydroxide kết hợp kháng sinh Oxytetracycline hoặc Kasugamycin định kỳ 5-7 ngày/lần.

#### 12. `Pepper___healthy`
* **Tên tiếng Việt:** Cây ớt khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Lá cây bóng bẩy, xanh mướt, tán lá xòe đều, không bị cong mép rách thủng hay có đốm đen bất thường.
* **Phác đồ điều trị:**
  * *Bước 1:* Đặt chậu nơi đón đủ 6–8 giờ nắng mỗi ngày, tưới nước thoát đáy tốt.
  * *Bước 2:* Bón phân NPK cân đối tỷ lệ 10-10-10 hoặc phân bón hữu cơ tan chậm.
  * *Bước 3:* Tỉa bỏ các nhánh chồi phụ sát mặt đất để phòng nấm bệnh đất văng lên.

---

### NHÓM 3: KHOAI TÂY (POTATO) — 3 TRẠNG THÁI

#### 13. `Potato___Early_blight`
* **Tên tiếng Việt:** Bệnh đốm vòng cháy lá sớm khoai tây
* **Tên khoa học:** *Alternaria solani*
* **Tác nhân:** `FUNGI` | **Mức độ:** `HIGH`
* **Triệu chứng:** Đốm hoại tử màu nâu đen hình tròn có vân vòng đồng tâm đặc trưng, xuất hiện sớm trên các lá già phía dưới sát đất. Mô lá xung quanh chuyển vàng, phiến lá khô giòn và dễ rách khi gió thổi.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Vặt bỏ lá bệnh sát gốc, vun đất luống cao giữ ráo rễ.
  * *Bước 2 (Chế phẩm sinh học):* Phun nấm đối kháng *Trichoderma* kết hợp tinh dầu Neem.
  * *Bước 3 (Can thiệp đặc trị):* Phun luân phiên Mancozeb, Difenoconazole hoặc Chlorothalonil.

#### 14. `Potato___Late_blight`
* **Tên tiếng Việt:** Bệnh mốc sương khoai tây
* **Tên khoa học:** *Phytophthora infestans*
* **Tác nhân:** `FUNGI` | **Mức độ:** `CRITICAL`
* **Triệu chứng:** Đốm úng nước loang nhanh từ viền lá vào trong, chuyển thành màu nâu đen ẩm ướt. Mặt dưới lá phủ lớp tơ mốc trắng muốt trong điều kiện ẩm sương. Thân cây bị đen nhũn gãy rạp, củ bị thối nâu khô xốp bên trong.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Cắt bỏ cành thối đen tiêu hủy ngay lập tức, ngừng tưới phun sương.
  * *Bước 2 (Chế phẩm sinh học):* Phun Nano Đồng hoặc dịch chiết xuất từ cây liễu trắng.
  * *Bước 3 (Can thiệp đặc trị):* Phun khẩn cấp thuốc đặc trị Cymoxanil, Propamocarb (Previcur Energy) hoặc Metalaxyl.

#### 15. `Potato___healthy`
* **Tên tiếng Việt:** Cây khoai tây khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Tán lá rậm rạp, màu xanh thẫm tươi tắn, cuống lá cứng cáp, bề mặt phiến lá phẳng mịn không có vết đốm hay sâu hại cắn phá.
* **Phác đồ điều trị:**
  * *Bước 1:* Vun đất tơi xốp xung quanh gốc định kỳ 2 tuần/lần để che kín củ không bị xanh vỏ.
  * *Bước 2:* Bón phân chuồng hoai mục kết hợp kali sunfat (K2SO4) nuôi củ.
  * *Bước 3:* Duy trì độ ẩm đất 70-80%, tránh để ngập nước đọng đáy chậu.

---

### NHÓM 4: CÂY DÂU TÂY (STRAWBERRY) — 2 TRẠNG THÁI

#### 16. `Strawberry___Leaf_scorch`
* **Tên tiếng Việt:** Bệnh cháy lá dâu tây (Đốm viền lá)
* **Tên khoa học:** *Diplocarpon earlianum*
* **Tác nhân:** `FUNGI` | **Mức độ:** `MEDIUM`
* **Triệu chứng:** Đốm bệnh hình tròn hoặc bất định màu đỏ tía hoặc tím sẫm, tâm đốm sau chuyển sang màu nâu đen. Vết bệnh mở rộng làm toàn bộ mép phiến lá bị khô cháy, quăn queo cong gập như bị hơ trên lửa.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Tỉa dọn toàn bộ lá già, lá khô héo ở gốc cây, giữ chậu thông thoáng.
  * *Bước 2 (Chế phẩm sinh học):* Phun chế phẩm sinh học Chitosan hoặc dịch chiết tỏi định kỳ 5 ngày/lần.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc diệt nấm chứa Difenoconazole (Score 250EC) hoặc Propiconazole.

#### 17. `Strawberry___healthy`
* **Tên tiếng Việt:** Cây dâu tây khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Lá chét 3 phiến xanh mướt, viền răng cưa đều đặn, mặt lá bóng khỏe, hoa và quả đậu trắng hồng không bị đen thối.
* **Phác đồ điều trị:**
  * *Bước 1:* Phủ một lớp rơm sạch hoặc vỏ trấu dưới gốc để cách ly quả và lá khỏi mặt đất ẩm.
  * *Bước 2:* Tưới nhỏ giọt quanh gốc, tránh tưới ướt trực tiếp vào chùm hoa và quả non.
  * *Bước 3:* Bổ sung phân bón hữu cơ vi lượng Bo và Canxi tăng tỷ lệ đậu quả ngọt.

---

### NHÓM 5: CÂY NGÔ / BẮP (CORN) — 4 TRẠNG THÁI

#### 18. `Corn___Cercospora_leaf_spot`
* **Tên tiếng Việt:** Bệnh đốm xám đốm lá ngô (Gray Leaf Spot)
* **Tên khoa học:** *Cercospora zeae-maydis*
* **Tác nhân:** `FUNGI` | **Mức độ:** `HIGH`
* **Triệu chứng:** Vết bệnh hẹp dài hình chữ nhật đặc trưng chạy song song giữa hai gân phụ của lá ngô, kích thước dài 1-6cm. Vết bệnh có màu xám tro hoặc nâu sáng, viền sắc cạnh vuông vức.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Dọn sạch tàn dư thân lá ngô vụ trước, tăng khoảng cách trồng giữa các cây ngô.
  * *Bước 2 (Chế phẩm sinh học):* Bón bổ sung phân Silic và Kali hữu cơ giúp thành tế bào lá dày cứng cáp.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc có hoạt chất Azoxystrobin kết hợp Difenoconazole hoặc Pyraclostrobin.

#### 19. `Corn___Common_rust`
* **Tên tiếng Việt:** Bệnh rỉ sắt thông thường trên ngô
* **Tên khoa học:** *Puccinia sorghi*
* **Tác nhân:** `FUNGI` | **Mức độ:** `MEDIUM`
* **Triệu chứng:** Cả 2 mặt phiến lá nổi lên các nốt u sần nhỏ hình bầu dục màu nâu đỏ như gỉ sắt kim loại. Khi nốt u nứt vỡ sẽ phóng thích bụi phấn màu gỉ sắt dính vào tay áo.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Vặt bỏ các lá già phía dưới bị rỉ sắt nặng đem chôn lấp.
  * *Bước 2 (Chế phẩm sinh học):* Phun dung dịch vôi lưu huỳnh (Sulfur spray) pha loãng theo tỷ lệ khuyến cáo.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc diệt nấm Triazole như Tebuconazole hoặc Hexaconazole (Anvil 5SC).

#### 20. `Corn___Northern_Leaf_Blight`
* **Tên tiếng Việt:** Bệnh cháy lá đốm lớn ngô
* **Tên khoa học:** *Exserohilum turcicum* (đồng nghĩa *Helminthosporium turcicum*)
* **Tác nhân:** `FUNGI` | **Mức độ:** `HIGH`
* **Triệu chứng:** Vết bệnh hình thoi khổng lồ kéo dài như điếu xì-gà (dài từ 3–15cm) màu xám xanh hoặc xanh xám úng nước, sau khô lại thành màu xám bạc. Nhiều vết bệnh hợp lại làm phiến lá cháy rụi từng mảng lớn.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Tiêu hủy tàn dư cây bệnh sau thu hoạch.
  * *Bước 2 (Chế phẩm sinh học):* Phun chế phẩm sinh học nấm đối kháng *Trichoderma*.
  * *Bước 3 (Can thiệp đặc trị):* Phun phòng trị bằng Mancozeb hoặc hỗn hợp Azoxystrobin + Difenoconazole.

#### 21. `Corn___healthy`
* **Tên tiếng Việt:** Cây ngô (bắp) khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Bản lá to dài, vươn rộng cong hình cánh cung, phiến lá màu xanh đậm khỏe khoắn, gân chính màu trắng ngà rõ nét, không có vết cháy hay đốm rỉ sắt.
* **Phác đồ điều trị:**
  * *Bước 1:* Bón thúc đạm urê và kali vào giai đoạn cây có 7-9 lá và giai đoạn xoắn nõn trổ cờ.
  * *Bước 2:* Làm cỏ, xới xáo đất nhẹ và vun cao gốc giúp bộ rễ chân kiềng vững chắc.
  * *Bước 3:* Đảm bảo đủ nước tưới trong giai đoạn trổ cờ thụ phấn và vào hạt.

---

### NHÓM 6: CÂY NHO (GRAPE) — 4 TRẠNG THÁI

#### 22. `Grape___Black_rot`
* **Tên tiếng Việt:** Bệnh thối đen trên nho
* **Tên khoa học:** *Guignardia bidwellii*
* **Tác nhân:** `FUNGI` | **Mức độ:** `HIGH`
* **Triệu chứng:** Trên lá xuất hiện đốm tròn màu nâu đỏ viền nâu sẫm rõ nét, bên trong chứa nhiều chấm đen nhỏ li ti. Trên quả non, vết thối úng nước chuyển nhanh sang màu nâu rồi đen kịt, quả teo tóp nhăn nheo như xác ướp treo trên chùm.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Hái bỏ sạch toàn bộ chùm quả khô đen xác ướp và cành lá bệnh, dọn sạch dưới giàn.
  * *Bước 2 (Chế phẩm sinh học):* Phun dung dịch Booc-đô 1% (Bordeaux mixture) phòng ngừa định kỳ.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc chứa Myclobutanil, Kresoxim-methyl hoặc Difenoconazole.

#### 23. `Grape___Esca_(Black_Measles)`
* **Tên tiếng Việt:** Bệnh nấm sởi đen Esca trên nho
* **Tên khoa học:** *Phaeomoniella chlamydospora* & *Phaeoacremonium minimum*
* **Tác nhân:** `FUNGI` | **Mức độ:** `CRITICAL`
* **Triệu chứng:** Lá nho xuất hiện họa tiết "sọc da hổ" (tiger-stripe) đặc thù: các mảng thịt lá giữa gân phụ hoại tử nâu đỏ viền vàng sáng trong khi mạch gân vẫn giữ màu xanh. Trên vỏ quả non xuất hiện các chấm đốm đen lấm tấm như nốt sởi.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Cắt bỏ cành nho bị suy thoái mạch gỗ, quét keo liền sẹo khử trùng vết cắt bằng dung dịch thuốc sát khuẩn.
  * *Bước 2 (Chế phẩm sinh học):* Bón vi sinh đối kháng phục hồi hệ vi sinh vùng rễ.
  * *Bước 3 (Can thiệp đặc trị):* Tiêm hoặc tưới hoạt chất Phosphonate bảo vệ hệ mạch dẫn của cây.

#### 24. `Grape___Leaf_blight`
* **Tên tiếng Việt:** Bệnh đốm cháy lá trên nho (Isariopsis leaf spot)
* **Tên khoa học:** *Pseudocercospora cladosporioides*
* **Tác nhân:** `FUNGI` | **Mức độ:** `MEDIUM`
* **Triệu chứng:** Đốm bệnh bất định góc cạnh giới hạn bởi các gân nhỏ, màu nâu sẫm đến tím than. Mặt dưới đốm có một lớp tơ nấm mịn màng màu xám ô-liu, lá già nhiễm nặng bị vàng úa và rụng sớm.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Cắt tỉa tạo tán thông thoáng cho giàn nho, thu gom lá rụng đem đốt.
  * *Bước 2 (Chế phẩm sinh học):* Phun Nano Đồng hoặc dịch chiết nấm men tăng đề kháng.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc trừ nấm Copper Hydroxide hoặc Difenoconazole.

#### 25. `Grape___healthy`
* **Tên tiếng Việt:** Cây nho khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Lá nho xẻ thùy màu xanh tươi sáng, phiến lá dày bóng, tua cuốn vươn dài bám chắc vào giàn leo, chùm hoa quả xanh tươi không bị vết nấm.
* **Phác đồ điều trị:**
  * *Bước 1:* Thường xuyên bấm ngọn tỉa chồi nách phụ để tập trung dinh dưỡng nuôi cành chính và chùm quả.
  * *Bước 2:* Bón phân chuồng hoai mục kết hợp kali hữu cơ nuôi quả ngọt.
  * *Bước 3:* Tưới nước đẫm nhưng ráo đáy, tuyệt đối không để úng nước ngẹt rễ.

---

### NHÓM 7: CÂY TÁO (APPLE) — 4 TRẠNG THÁI

#### 26. `Apple___Apple_scab`
* **Tên tiếng Việt:** Bệnh vảy nấm trên táo
* **Tên khoa học:** *Venturia inaequalis*
* **Tác nhân:** `FUNGI` | **Mức độ:** `HIGH`
* **Triệu chứng:** Trên mặt lá xuất hiện các đốm màu xanh ô-liu đến nâu đen nhung mịn màng, mép đốm gợn sóng mờ. Lá bị bệnh biến dạng quăn queo, rụng sớm; trên quả non tạo các vết sẹo nứt nẻ đóng vảy sần sùi hóa bần.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Cào sạch lá rụng mùa đông dưới tán cây đem ủ nóng hoặc chôn sâu để diệt nguồn bào tử qua đông.
  * *Bước 2 (Chế phẩm sinh học):* Phun chế phẩm lưu huỳnh vôi hữu cơ vào thời điểm cây nảy chồi xuân.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc bảo vệ Captan hoặc thuốc nội hấp Difenoconazole.

#### 27. `Apple___Black_rot`
* **Tên tiếng Việt:** Bệnh thối đen quả táo
* **Tên khoa học:** *Botryosphaeria obtusa*
* **Tác nhân:** `FUNGI` | **Mức độ:** `HIGH`
* **Triệu chứng:** Trên lá tạo thành các đốm "mắt ếch" (frog-eye leaf spot) với tâm đốm màu xám trắng viền nâu tím sẫm. Vỏ cành có vết nứt loét chảy nhựa thâm đen; quả bị thối đen vòng tròn rồi khô cứng hóa xác ướp.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Cắt bỏ cành chết, cành loét vỏ, hái sạch toàn bộ quả khô đen còn treo trên cành.
  * *Bước 2 (Chế phẩm sinh học):* Quét vôi trắng trộn Nano Đồng lên thân cây phòng nấm xâm nhập qua vết thương hở.
  * *Bước 3 (Can thiệp đặc trị):* Phun Thiophanate-methyl hoặc Trifloxystrobin.

#### 28. `Apple___Cedar_apple_rust`
* **Tên tiếng Việt:** Bệnh rỉ sắt cây táo (Rỉ sắt tuyết tùng)
* **Tên khoa học:** *Gymnosporangium juniperi-virginianae*
* **Tác nhân:** `FUNGI` | **Mức độ:** `MEDIUM`
* **Triệu chứng:** Mặt trên phiến lá xuất hiện các đốm tròn màu vàng cam sáng rực rỡ; mặt dưới đốm sau đó mọc ra các chùm ống gai li ti màu nâu nhạt phóng thích bụi bào tử.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Chặt bỏ hoặc không trồng cây táo gần cây tuyết tùng, tùng xà (vật chủ trung gian truyền nấm).
  * *Bước 2 (Chế phẩm sinh học):* Phun dung dịch Booc-đô phòng ngừa từ giai đoạn nụ hoa hé nở.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc đặc trị nấm rỉ sắt Myclobutanil hoặc Mancozeb.

#### 29. `Apple___healthy`
* **Tên tiếng Việt:** Cây táo khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Tán lá rậm rạp màu xanh đậm bóng, rìa lá răng cưa đều, vỏ cành nhẵn nhụi, không có vết nứt nẻ hay đốm vảy nấm.
* **Phác đồ điều trị:**
  * *Bước 1:* Quét gốc vôi trắng định kỳ chống sâu đục thân và nấm mốc mùa mưa.
  * *Bước 2:* Bón phân hữu cơ vi sinh và bổ sung phân vi lượng kẽm, bo đầu mùa sinh trưởng.
  * *Bước 3:* Tỉa cành tạo tán mở hình chén giúp ánh sáng rọi đều vào trong lòng tán.

---

### NHÓM 8: CÂY ĐÀO (PEACH) — 2 TRẠNG THÁI

#### 30. `Peach___Bacterial_spot`
* **Tên tiếng Việt:** Bệnh đốm vi khuẩn trên đào
* **Tên khoa học:** *Xanthomonas arboricola pv. pruni*
* **Tác nhân:** `BACTERIA` | **Mức độ:** `HIGH`
* **Triệu chứng:** Đốm bệnh nhỏ góc cạnh 1-2mm màu tím sẫm hoặc nâu đen; phần mô chết ở tâm đốm khô rồi rụng rơi ra ngoài, để lại phiến lá thủng lỗ chỗ như bị bắn đạn (shot-hole).
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Tránh bón thừa đạm làm cành non phát triển quá mức yếu ớt.
  * *Bước 2 (Chế phẩm sinh học):* Phun Nano Bạc hoặc Booc-đô vào giai đoạn ngủ đông rụng lá.
  * *Bước 3 (Can thiệp đặc trị):* Phun Oxytetracycline kết hợp Copper Hydroxide trong thời kỳ cây ra lộc non.

#### 31. `Peach___healthy`
* **Tên tiếng Việt:** Cây đào khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Lá đào thon dài hình mũi mác, phiến lá xanh tươi mềm mại, không có vết thủng lỗ hay vết loét ứa mủ trên cành.
* **Phác đồ điều trị:**
  * *Bước 1:* Thoát nước luống trồng thật tốt, đào rãnh sâu tránh ngập úng gốc đào.
  * *Bước 2:* Bón phân lân và kali định kỳ đón đợt hoa và lộc mùa xuân.
  * *Bước 3:* Phun phòng ngừa tinh dầu thảo mộc xua đuổi rệp muội định kỳ.

---

### NHÓM 9: CÂY ANH ĐÀO / CHERRY — 2 TRẠNG THÁI

#### 32. `Cherry___Powdery_mildew`
* **Tên tiếng Việt:** Bệnh phấn trắng trên cây anh đào
* **Tên khoa học:** *Podosphaera clandestina*
* **Tác nhân:** `FUNGI` | **Mức độ:** `MEDIUM`
* **Triệu chứng:** Lớp nấm mốc trắng xóa như bột phấn rắc phủ kín đọt non, mặt dưới phiến lá và cuống lá. Lá bị xoăn mép cuộn ngược, biến dạng còi cọc và rụng sớm.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Cắt tỉa các chồi ngọn bị bao phủ phấn trắng cho vào túi đem hủy.
  * *Bước 2 (Chế phẩm sinh học):* Phun dung dịch sữa tươi pha loãng (tỷ lệ 1 phần sữa + 9 phần nước) hoặc dung dịch Kali bicacbonat 0.3%.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc trừ nấm chứa Myclobutanil hoặc lưu huỳnh dạng bột hòa nước (Kumulus 80DF).

#### 33. `Cherry___healthy`
* **Tên tiếng Việt:** Cây anh đào khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Lá hình trứng có răng cưa xanh tươi bóng mượt, thân cây nhẵn bóng, không có dấu vết của màng phấn trắng hay đốm lá.
* **Phác đồ điều trị:**
  * *Bước 1:* Phủ gốc bằng vỏ cây thông hoặc rơm khô để giữ ẩm và điều hòa nhiệt độ đất.
  * *Bước 2:* Bón phân hữu cơ cân đối vào đầu mùa xuân.
  * *Bước 3:* Duy trì tưới ẩm đều đặn trong thời kỳ ra hoa và nuôi quả.

---

### NHÓM 10: CÂY CAM / CHANH / QUÝT (ORANGE) — 1 TRẠNG THÁI

#### 34. `Orange___Haunglongbing`
* **Tên tiếng Việt:** Bệnh vàng lá gân xanh (Citrus Greening - Huanglongbing)
* **Tên khoa học:** *Candidatus Liberibacter asiaticus*
* **Tác nhân:** `BACTERIA` | **Mức độ:** `CRITICAL`
* **Triệu chứng:** Phiến lá bị vàng lốm đốm không đối xứng qua gân chính (vàng loang lổ), gân lá có thể sưng dày và giữ màu xanh đậm. Lá nhỏ hẹp mọc dựng đứng như tai thỏ; quả nhỏ méo mó, tâm quả bị lệch vẹo, hạt lép thâm đen, quả khi chín có màu ngược (vàng ở cuống trước).
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Lập tức đào bỏ và tiêu hủy toàn bộ cây nhiễm bệnh để bảo vệ các cây cam quýt khác trong vườn (bệnh không thể chữa khỏi triệt để).
  * *Bước 2 (Chế phẩm sinh học):* Nuôi kiến vàng trong vườn hoặc trồng xen ổi để xua đuổi rầy chổng cánh (*Diaphorina citri*) – côn trùng truyền bệnh.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc diệt rầy chổng cánh bằng dầu khoáng nông nghiệp SK Enspray 99EC hoặc thuốc Buprofezin, Thiamethoxam khi cây nhú đọt non.

---

### NHÓM 11: CÂY BÍ / BÍ ĐỎ (SQUASH) — 1 TRẠNG THÁI

#### 35. `Squash___Powdery_mildew`
* **Tên tiếng Việt:** Bệnh phấn trắng trên cây bí
* **Tên khoa học:** *Podosphaera xanthii* (đồng nghĩa *Erysiphe cichoracearum*)
* **Tác nhân:** `FUNGI` | **Mức độ:** `MEDIUM`
* **Triệu chứng:** Mặt trên và mặt dưới phiến lá xuất hiện nhiều đốm trắng tròn như rắc bột phấn, sau liên kết thành mảng lớn bao trùm toàn bộ lá và thân bò. Lá bị bệnh vàng úa, khô giòn và tàn lụi nhanh chóng.
* **Phác đồ điều trị:**
  * *Bước 1 (Cơ học & Cách ly):* Vặt bỏ các lá già sát gốc bị nấm phủ trắng đem tiêu hủy.
  * *Bước 2 (Chế phẩm sinh học):* Phun dung dịch baking soda (5g) + dầu ăn (5ml) / 1 lít nước sạch đều 2 mặt lá vào sáng sớm.
  * *Bước 3 (Can thiệp đặc trị):* Phun thuốc trừ nấm chứa hoạt chất Hexaconazole (Anvil 5SC) hoặc Difenoconazole.

---

### NHÓM 12, 13, 14: CÂY KHỎE MẠNH BỔ TRỢ (SOYBEAN, BLUEBERRY, RASPBERRY) — 3 TRẠNG THÁI

#### 36. `Soybean___healthy`
* **Tên tiếng Việt:** Cây đậu nành (đậu tương) khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Lá chét 3 phiến màu xanh nõn chuối đến xanh thẫm, phủ lông tơ mịn màng, rễ có nhiều nốt sần vi sinh vật cố định đạm phát triển tốt.
* **Phác đồ điều trị:** Duy trì độ ẩm đất vừa phải, bón bổ sung lân vi sinh kích thích nốt sần rễ.

#### 37. `Blueberry___healthy`
* **Tên tiếng Việt:** Cây việt quất khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Phiến lá hình bầu dục màu xanh thẫm bóng bẩy, mép lá nguyên vẹn, không có hiện tượng cháy chóp lá do rối loạn độ chua pH.
* **Phác đồ điều trị:** Trồng bằng giá thể có độ pH chua (4.5 - 5.5) như mùn thông mục, tưới nước phèn chua nhẹ hoặc nước mưa sạch.

#### 38. `Raspberry___healthy`
* **Tên tiếng Việt:** Cây mâm xôi khỏe mạnh
* **Tên khoa học:** *Healthy Plant Tissue*
* **Tác nhân:** `NONE` | **Mức độ:** `LOW`
* **Triệu chứng:** Thân cành leo khỏe khoắn, mặt trên lá xanh đậm, mặt dưới phủ lớp lông màu xám bạc ánh sáng, hoa và quả kết chùm đều đặn.
* **Phác đồ điều trị:** Cắt tỉa các cành già sau vụ thu hoạch, làm giàn đỡ cho cành quả vươn cao tránh chạm đất ẩm.

---

## 4. KỊCH BẢN SQL INSERT CHUẨN ĐỂ SEED DỮ LIỆU VÀO CSDL POSTGRESQL

```sql
-- ==============================================================================
-- KỊCH BẢN CHÈN DỮ LIỆU BẢNG diseases PHÙ HỢP 100% VỚI MODEL.ONNX (38 CLASSES)
-- Database: PostgreSQL (Supabase)
-- ==============================================================================

INSERT INTO diseases (disease_code, common_name, scientific_name, pathogen_type, severity_level, description, treatment_protocol, created_at)
VALUES
-- 1. Cà chua (Tomato)
('Tomato___Bacterial_spot', 'Bệnh đốm vi khuẩn trên cà chua', 'Xanthomonas campestris pv. vesicatoria', 'BACTERIA', 'HIGH',
 'Xuất hiện các đốm nhỏ úng nước 1-3mm màu nâu sẫm đến đen ở cả 2 mặt lá, xung quanh có quầng vàng tươi. Bệnh nặng làm phiến lá khô giòn rách nát, rụng lá nhanh.',
 'Bước 1: Vặt bỏ lá bệnh sát gốc, không tưới phun mưa vào chiều tối.
Bước 2: Phun Nano Đồng nồng độ 30ppm hoặc chế phẩm vi khuẩn đối kháng Bacillus subtilis.
Bước 3: Phun luân phiên thuốc gốc đồng kết hợp kháng sinh Kasugamycin (Kasumin 2SL) hoặc Copper Hydroxide.', CURRENT_DATE),

('Tomato___Early_blight', 'Bệnh đốm vòng cháy lá sớm cà chua', 'Alternaria solani', 'FUNGI', 'HIGH',
 'Vết bệnh hình tròn màu nâu sẫm có các vòng tròn đồng tâm như bia bắn đạn, thịt lá xung quanh ngả vàng, xuất hiện trước tiên ở tầng lá già sát gốc.',
 'Bước 1: Tỉa bỏ toàn bộ lá già sát mặt đất, vệ sinh mặt luống chậu.
Bước 2: Phun tinh dầu Neem (5ml/lít) kết hợp nước rửa chén sinh học 5 ngày/lần.
Bước 3: Phun Mancozeb (Dithane M-45), Chlorothalonil hoặc Difenoconazole.', CURRENT_DATE),

('Tomato___Late_blight', 'Bệnh mốc sương (sương mai) cà chua', 'Phytophthora infestans', 'FUNGI', 'CRITICAL',
 'Đốm úng nước xanh xám loang nhanh thành mảng nâu đen. Mặt dưới lá phủ lớp mốc trắng mịn như sương muối khi ẩm. Thân bị thâm đen gãy rạp.',
 'Bước 1: Cách ly khẩn cấp cây bệnh, cắt bỏ cành lá nhiễm bệnh tiêu hủy, ngưng tưới phun tán lá.
Bước 2: Phun Nano Bạc 50ppm hoặc dịch tỏi ớt diệt bào tử phát tán.
Bước 3: Phun Ridomil Gold 68WG (Metalaxyl + Mancozeb) hoặc Aliette 800WG.', CURRENT_DATE),

('Tomato___Leaf_Mold', 'Bệnh mốc lá cà chua', 'Passalora fulva', 'FUNGI', 'MEDIUM',
 'Mặt trên lá có đốm vàng nhạt không rõ viền, mặt dưới phủ lớp nấm mốc mịn màu xám ô-liu đến nâu mượt như nhung.',
 'Bước 1: Giảm ẩm độ không khí (<80%), tăng độ thông gió nhà kính/vườn.
Bước 2: Phun nấm đối kháng Trichoderma harzianum định kỳ hàng tuần.
Bước 3: Phun Azoxystrobin (Amistar 250SC) hoặc Difenoconazole.', CURRENT_DATE),

('Tomato___Septoria_leaf_spot', 'Bệnh đốm lá Septoria cà chua', 'Septoria lycopersici', 'FUNGI', 'MEDIUM',
 'Dày đặc đốm tròn nhỏ 2-3mm tâm màu xám tro viền nâu đen đậm, bên trong có chấm đen nhỏ li ti (quả thể nấm).',
 'Bước 1: Tỉa sạch lá bệnh dưới thấp, phủ rơm cách ly đất với lá.
Bước 2: Phun baking soda (5g/lít) kết hợp dầu khoáng SK Enspray 99EC.
Bước 3: Phun Copper Oxychloride hoặc Chlorothalonil 7 ngày/lần.', CURRENT_DATE),

('Tomato___Spider_mites', 'Nhện đỏ hại lá cà chua', 'Tetranychus urticae', 'PEST', 'HIGH',
 'Mặt trên lá lấm tấm chấm vàng li ti như hạt cát, lá xỉn màu giòn rụm; mặt dưới lá có mạng tơ mỏng và nhiều con nhện đỏ li ti chích hút nhựa.',
 'Bước 1: Dùng vòi xịt nước áp lực rửa sạch mặt dưới lá vào sáng sớm.
Bước 2: Phun dầu Neem nguyên chất ép lạnh 3 ngày/lần diệt trứng nhện.
Bước 3: Phun luân phiên thuốc đặc trị nhện Abamectin (Reasgant 3.6EC) hoặc Ortus 5SC.', CURRENT_DATE),

('Tomato___Target_Spot', 'Bệnh đốm mắt cua trên cà chua', 'Corynespora cassiicola', 'FUNGI', 'MEDIUM',
 'Đốm tròn màu nâu sáng có vân đồng tâm rõ nét bao bọc bởi quầng vàng rộng, nhìn giống mắt cua hoặc bia mục tiêu.',
 'Bước 1: Thu gom lá bệnh rơi rụng tiêu hủy, giữ khoảng cách trồng thoáng.
Bước 2: Phun phân bón Canxi - Bo hữu cơ tăng độ dày biểu bì lá.
Bước 3: Phun Pyraclostrobin, Boscalid hoặc Tebuconazole.', CURRENT_DATE),

('Tomato___Tomato_Yellow_Leaf_Curl_Virus', 'Bệnh virus xoăn vàng lá cà chua', 'Tomato yellow leaf curl virus', 'VIRUS', 'CRITICAL',
 'Đọt non co cụm, mép lá cong queo cuộn đứng hình lòng thuyền, lá vàng chanh dày giòn. Cây còi cọc không ra hoa đậu quả.',
 'Bước 1: Nhổ bỏ tiêu hủy cây bệnh để cắt nguồn virus lây lan.
Bước 2: Treo bẫy dính màu vàng tiêu diệt bọ phấn trắng (véc-tơ truyền bệnh).
Bước 3: Phun Dinotefuran (Oshin) hoặc Pymetrozine trừ bọ phấn trắng.', CURRENT_DATE),

('Tomato___Tomato_mosaic_virus', 'Bệnh virus khảm lá cà chua', 'Tomato mosaic virus', 'VIRUS', 'CRITICAL',
 'Phiến lá loang lổ mảng xanh đậm xen kẽ vàng nhạt dạng khảm gạch, mặt lá gồ ghề phồng rộp, lá nhỏ hẹp như sợi dây giày.',
 'Bước 1: Nhổ tiêu hủy cây bệnh, rửa tay và khử trùng kéo cắt bằng cồn 70 độ.
Bước 2: Bổ sung axit amin và phân vi lượng nâng cao đề kháng.
Bước 3: Phun Chitosan kích hoạt hệ thống miễn dịch tự vệ của cây.', CURRENT_DATE),

('Tomato___healthy', 'Cây cà chua khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Phiến lá màu xanh tươi đồng nhất, phẳng mịn, không có đốm nấm hay sâu hại, đọt non vươn thẳng phát triển tốt.',
 'Bước 1: Duy trì tưới ẩm gốc vào buổi sáng khi đất mặt khô ráo.
Bước 2: Bón phân hữu cơ vi sinh định kỳ 15 ngày/lần.
Bước 3: Phun phòng ngừa tinh dầu Neem định kỳ 10 ngày/lần.', CURRENT_DATE),

-- 2. Cây Ớt (Pepper)
('Pepper___Bacterial_spot', 'Bệnh đốm vi khuẩn trên ớt', 'Xanthomonas campestris pv. vesicatoria', 'BACTERIA', 'HIGH',
 'Đốm nhỏ 1-3mm màu nâu đen, mặt dưới lá có viền úng nước ngậm dầu. Lá vàng nhanh và rụng hàng loạt từ dưới lên trơ cành.',
 'Bước 1: Thu dọn lá rụng, ngưng tưới phun nước lên ngọn vào ban đêm.
Bước 2: Phun chế phẩm Nano Bạc hoặc dịch tỏi ớt ức chế vi khuẩn.
Bước 3: Phun Copper Hydroxide kết hợp kháng sinh Kasugamycin.', CURRENT_DATE),

('Pepper___healthy', 'Cây ớt khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Lá xanh bóng bẩy, dày dặn, tán lá xòe đều, không có vết cháy viền hay cong queo.',
 'Bước 1: Đặt chậu nơi đón 6-8 tiếng nắng, tưới nước thoát đáy tốt.
Bước 2: Bón phân hữu cơ vi sinh định kỳ 2 tuần/lần.', CURRENT_DATE),

-- 3. Cây Khoai tây (Potato)
('Potato___Early_blight', 'Bệnh đốm vòng cháy lá sớm khoai tây', 'Alternaria solani', 'FUNGI', 'HIGH',
 'Đốm hoại tử màu nâu đen có vân vòng đồng tâm xuất hiện trên các lá già sát đất, phiến lá khô giòn dễ rách.',
 'Bước 1: Tỉa bỏ lá già sát đất, vun luống đất cao giữ rễ thông thoáng.
Bước 2: Phun nấm đối kháng Trichoderma kết hợp tinh dầu Neem.
Bước 3: Phun Mancozeb, Difenoconazole hoặc Chlorothalonil.', CURRENT_DATE),

('Potato___Late_blight', 'Bệnh mốc sương khoai tây', 'Phytophthora infestans', 'FUNGI', 'CRITICAL',
 'Đốm úng nước loang nhanh từ mép lá, màu nâu đen ẩm ướt; mặt dưới có tơ mốc trắng khi trời ẩm. Thân thối đen, củ ung thối.',
 'Bước 1: Cắt bỏ cành thối tiêu hủy ngay, ngưng tưới phun sương.
Bước 2: Phun Nano Đồng hoặc dịch chiết vỏ liễu trắng.
Bước 3: Phun khẩn cấp Cymoxanil, Propamocarb hoặc Metalaxyl.', CURRENT_DATE),

('Potato___healthy', 'Cây khoai tây khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Tán lá rậm rạp xanh thẫm, cuống lá cứng cáp, bề mặt phiến lá phẳng mịn không có đốm thối.',
 'Bước 1: Vun đất tơi xốp xung quanh gốc định kỳ che kín củ.
Bước 2: Bón phân chuồng hoai mục kết hợp kali sunfat nuôi củ.', CURRENT_DATE),

-- 4. Cây Dâu tây (Strawberry)
('Strawberry___Leaf_scorch', 'Bệnh cháy lá dâu tây', 'Diplocarpon earlianum', 'FUNGI', 'MEDIUM',
 'Đốm bệnh tròn màu đỏ tía hoặc tím sẫm, tâm sau chuyển nâu đen, mép lá bị khô cháy cong gập như bị hơ lửa.',
 'Bước 1: Tỉa dọn toàn bộ lá già, lá khô héo ở gốc cây.
Bước 2: Phun chế phẩm sinh học Chitosan hoặc dịch chiết tỏi 5 ngày/lần.
Bước 3: Phun Score 250EC (Difenoconazole) hoặc Propiconazole.', CURRENT_DATE),

('Strawberry___healthy', 'Cây dâu tây khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Lá chét 3 phiến xanh mướt, rìa răng cưa đều đặn, hoa và quả non đậu đều không bị thối đen.',
 'Bước 1: Phủ rơm sạch hoặc vỏ trấu dưới gốc cách ly quả khỏi đất ẩm.
Bước 2: Tưới nhỏ giọt quanh gốc, tránh tưới ướt chùm hoa quả non.
Bước 3: Bón bổ sung Canxi-Bo hữu cơ tăng chất lượng quả ngọt.', CURRENT_DATE),

-- 5. Cây Ngô (Corn)
('Corn___Cercospora_leaf_spot', 'Bệnh đốm xám đốm lá ngô', 'Cercospora zeae-maydis', 'FUNGI', 'HIGH',
 'Vết bệnh hẹp dài hình chữ nhật chạy song song gân lá (dài 1-6cm) màu xám tro hoặc nâu sáng viền sắc cạnh.',
 'Bước 1: Dọn tàn dư vụ trước, trồng thông thoáng hàng cây.
Bước 2: Bón phân Silic và Kali hữu cơ tăng độ dày vách lá.
Bước 3: Phun Azoxystrobin kết hợp Difenoconazole hoặc Pyraclostrobin.', CURRENT_DATE),

('Corn___Common_rust', 'Bệnh rỉ sắt thông thường trên ngô', 'Puccinia sorghi', 'FUNGI', 'MEDIUM',
 'Nổi u sần nhỏ hình bầu dục màu nâu đỏ như gỉ sắt trên cả 2 mặt lá, nứt vỡ phóng thích bụi phấn màu gỉ sắt.',
 'Bước 1: Vặt bỏ lá già bị rỉ sắt nặng đem chôn lấp.
Bước 2: Phun vôi lưu huỳnh (Sulfur spray) pha loãng theo tỷ lệ.
Bước 3: Phun Tebuconazole hoặc Anvil 5SC (Hexaconazole).', CURRENT_DATE),

('Corn___Northern_Leaf_Blight', 'Bệnh cháy lá đốm lớn ngô', 'Exserohilum turcicum', 'FUNGI', 'HIGH',
 'Vết bệnh hình thoi khổng lồ dài như điếu xì-gà (3-15cm) màu xám xanh sau khô bạc, lá rách nát từng mảng lớn.',
 'Bước 1: Tiêu hủy tàn dư thân lá ngô sau mùa thu hoạch.
Bước 2: Phun chế phẩm sinh học đối kháng Trichoderma.
Bước 3: Phun Mancozeb hoặc hỗn hợp Azoxystrobin + Difenoconazole.', CURRENT_DATE),

('Corn___healthy', 'Cây ngô (bắp) khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Bản lá to dài màu xanh đậm khỏe khoắn, gân chính trắng ngà rõ nét, thân cây mập mạp bẹ ôm sát thân.',
 'Bước 1: Bón thúc đạm urê và kali vào giai đoạn 7-9 lá và xoắn nõn trổ cờ.
Bước 2: Làm cỏ, vun xới đất cao giúp bộ rễ chân kiềng vững chắc.', CURRENT_DATE),

-- 6. Cây Nho (Grape)
('Grape___Black_rot', 'Bệnh thối đen trên nho', 'Guignardia bidwellii', 'FUNGI', 'HIGH',
 'Lá có đốm tròn nâu đỏ viền sẫm có chấm đen; quả non thối úng nước chuyển đen teo tóp nhăn nheo như xác ướp treo trên chùm.',
 'Bước 1: Hái bỏ toàn bộ chùm quả khô đen xác ướp và cành lá bệnh.
Bước 2: Phun dung dịch Booc-đô 1% phòng ngừa định kỳ.
Bước 3: Phun Myclobutanil, Kresoxim-methyl hoặc Difenoconazole.', CURRENT_DATE),

('Grape___Esca_(Black_Measles)', 'Bệnh nấm sởi đen Esca trên nho', 'Phaeomoniella chlamydospora', 'FUNGI', 'CRITICAL',
 'Lá xuất hiện họa tiết sọc da hổ (vùng thịt lá giữa gân hoại tử nâu đỏ viền vàng sáng); vỏ quả non lấm tấm chấm đen như nốt sởi.',
 'Bước 1: Cắt bỏ cành thoái hóa gỗ, quét keo liền sẹo sát khuẩn vết cắt.
Bước 2: Bón vi sinh đối kháng phục hồi hệ vi sinh vùng rễ.
Bước 3: Bơm hoặc tưới thuốc nội hấp bảo vệ mạch dẫn Phosphonate.', CURRENT_DATE),

('Grape___Leaf_blight', 'Bệnh đốm cháy lá trên nho', 'Pseudocercospora cladosporioides', 'FUNGI', 'MEDIUM',
 'Đốm bệnh góc cạnh màu nâu sẫm đến tím than, mặt dưới có màng tơ nhung xám, lá già rụng sớm làm giảm quang hợp.',
 'Bước 1: Cắt tỉa tạo tán thoáng cho giàn nho, quét sạch lá rụng đem đốt.
Bước 2: Phun Nano Đồng hoặc dịch chiết nấm men tăng đề kháng.
Bước 3: Phun Copper Hydroxide hoặc Difenoconazole.', CURRENT_DATE),

('Grape___healthy', 'Cây nho khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Lá xẻ thùy xanh mướt, phiến lá dày bóng, tua cuốn vươn dài bám chắc giàn, chùm hoa quả tươi tắn không vết nấm.',
 'Bước 1: Bấm ngọn tỉa chồi nách phụ tập trung dinh dưỡng nuôi chùm quả.
Bước 2: Bón phân chuồng hoai mục kết hợp kali nuôi quả ngọt.', CURRENT_DATE),

-- 7. Cây Táo (Apple)
('Apple___Apple_scab', 'Bệnh vảy nấm trên táo', 'Venturia inaequalis', 'FUNGI', 'HIGH',
 'Đốm màu ô-liu đến nâu đen nhung mịn màng trên cả 2 mặt lá, lá quăn queo rụng sớm; quả non xuất hiện sẹo nứt nẻ đóng vảy hóa bần.',
 'Bước 1: Cào sạch lá rụng mùa đông dưới gốc đem ủ sâu diệt bào tử qua đông.
Bước 2: Phun lưu huỳnh vôi hữu cơ khi cây nảy chồi xuân.
Bước 3: Phun Captan hoặc Difenoconazole bảo vệ quả non.', CURRENT_DATE),

('Apple___Black_rot', 'Bệnh thối đen quả táo', 'Botryosphaeria obtusa', 'FUNGI', 'HIGH',
 'Đốm mắt ếch trên lá với tâm xám trắng viền nâu tím sẫm; cành nứt loét chảy nhựa thâm đen; quả thối đen khô cứng hóa xác ướp.',
 'Bước 1: Cắt bỏ cành chết cành loét, hái sạch quả khô đen treo trên cành.
Bước 2: Quét vôi trắng trộn Nano Đồng lên gốc cây ngừa nấm.
Bước 3: Phun Thiophanate-methyl hoặc Trifloxystrobin.', CURRENT_DATE),

('Apple___Cedar_apple_rust', 'Bệnh rỉ sắt cây táo', 'Gymnosporangium juniperi-virginianae', 'FUNGI', 'MEDIUM',
 'Mặt trên lá nổi đốm tròn màu vàng cam rực rỡ; mặt dưới mọc ra các chùm gai hình ống màu nâu nhạt phóng thích bụi bào tử.',
 'Bước 1: Không trồng táo gần cây tùng xà, tuyết tùng (ký chủ phụ).
Bước 2: Phun Booc-đô phòng ngừa từ lúc hé nụ hoa.
Bước 3: Phun đặc trị nấm rỉ sắt Myclobutanil hoặc Mancozeb.', CURRENT_DATE),

('Apple___healthy', 'Cây táo khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Tán lá rậm rạp màu xanh bóng, cành nhánh cứng cáp vỏ nhẵn nhụi, hoa quả phát triển đồng đều.',
 'Bước 1: Quét vôi gốc cây định kỳ chống sâu đục thân và rêu mốc.
Bước 2: Bón phân hữu cơ vi sinh và bổ sung vi lượng Bo đầu mùa sinh trưởng.', CURRENT_DATE),

-- 8. Cây Đào (Peach)
('Peach___Bacterial_spot', 'Bệnh đốm vi khuẩn trên đào', 'Xanthomonas arboricola pv. pruni', 'BACTERIA', 'HIGH',
 'Đốm nhỏ góc cạnh màu tím sẫm hoặc nâu đen, tâm đốm khô rụng ra để lại lỗ thủng như vết đạn bắn (shot-hole) trên lá.',
 'Bước 1: Tránh bón thừa đạm làm cành lá quá mềm yếu.
Bước 2: Phun Nano Bạc hoặc Booc-đô vào giai đoạn ngủ đông rụng lá.
Bước 3: Phun Oxytetracycline kết hợp Copper Hydroxide khi ra lộc non.', CURRENT_DATE),

('Peach___healthy', 'Cây đào khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Lá đào thon dài hình mũi mác xanh tươi mềm mại, cành nhánh không bị nứt nẻ hay ứa mủ thân.',
 'Bước 1: Đào rãnh thoát nước sâu giữ đất không bị ngập úng gốc đào.
Bước 2: Bón phân lân và kali định kỳ đón đợt hoa và lộc mùa xuân.', CURRENT_DATE),

-- 9. Cây Anh đào (Cherry)
('Cherry___Powdery_mildew', 'Bệnh phấn trắng trên cây anh đào', 'Podosphaera clandestina', 'FUNGI', 'MEDIUM',
 'Lớp nấm mốc trắng như bột phấn phủ kín đọt non và mặt dưới lá, phiến lá quăn queo biến dạng còi cọc và rụng sớm.',
 'Bước 1: Cắt tỉa chồi ngọn phủ phấn trắng tiêu hủy.
Bước 2: Phun dung dịch sữa tươi pha loãng (tỷ lệ 1:9 với nước) hoặc Kali bicacbonat 0.3%.
Bước 3: Phun lưu huỳnh hạt vi sinh (Kumulus 80DF) hoặc Myclobutanil.', CURRENT_DATE),

('Cherry___healthy', 'Cây anh đào khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Lá hình trứng có răng cưa xanh tươi bóng mượt, thân cây nhẵn bóng không có vết phấn trắng.',
 'Bước 1: Phủ gốc bằng rơm khô hoặc vỏ thông giữ ẩm điều hòa nhiệt độ đất.
Bước 2: Bón phân hữu cơ cân đối vào đầu mùa xuân.', CURRENT_DATE),

-- 10. Cây Cam / Quýt / Chanh (Orange)
('Orange___Haunglongbing', 'Bệnh vàng lá gân xanh (Citrus Greening)', 'Candidatus Liberibacter asiaticus', 'BACTERIA', 'CRITICAL',
 'Lá vàng lốm đốm không đối xứng, gân lá có thể sưng dày và xanh đậm. Lá nhỏ hẹp mọc dựng đứng; quả nhỏ méo mó lệch tâm, hạt lép đen.',
 'Bước 1: Đào bỏ và tiêu hủy cây bệnh để bảo vệ các cây cam quýt khác trong vườn.
Bước 2: Nuôi kiến vàng hoặc trồng xen ổi xua đuổi rầy chổng cánh (véc-tơ truyền bệnh).
Bước 3: Phun dầu khoáng nông nghiệp SK Enspray 99EC hoặc Buprofezin diệt rầy chổng cánh khi ra đọt non.', CURRENT_DATE),

-- 11. Cây Bí / Bí đỏ (Squash)
('Squash___Powdery_mildew', 'Bệnh phấn trắng trên cây bí', 'Podosphaera xanthii', 'FUNGI', 'MEDIUM',
 'Đốm trắng tròn như rắc bột phấn lan rộng khắp 2 mặt lá và thân bò, lá bị vàng úa khô giòn và tàn lụi nhanh.',
 'Bước 1: Vặt bỏ lá già sát gốc bị phủ phấn trắng đem tiêu hủy.
Bước 2: Phun baking soda (5g) + dầu ăn (5ml) / 1 lít nước đều 2 mặt lá vào sáng sớm.
Bước 3: Phun Hexaconazole (Anvil 5SC) hoặc Difenoconazole.', CURRENT_DATE),

-- 12. Cây Đậu nành (Soybean)
('Soybean___healthy', 'Cây đậu nành khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Lá chét 3 phiến xanh nõn chuối đến xanh thẫm phủ lông tơ mịn, rễ nhiều nốt sần vi khuẩn nốt sần cố định đạm tốt.',
 'Bước 1: Giữ độ ẩm luống trồng vừa phải, bón bổ sung lân vi sinh kích thích nốt sần rễ.', CURRENT_DATE),

-- 13. Cây Việt quất (Blueberry)
('Blueberry___healthy', 'Cây việt quất khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Lá hình bầu dục xanh thẫm bóng bẩy, mép lá nguyên vẹn, không bị cháy chóp lá do mất cân bằng pH đất.',
 'Bước 1: Trồng giá thể chua pH 4.5 - 5.5 (mùn vỏ thông mục), tưới nước sạch không nhiễm kiềm.', CURRENT_DATE),

-- 14. Cây Mâm xôi (Raspberry)
('Raspberry___healthy', 'Cây mâm xôi khỏe mạnh', 'Healthy Plant Tissue', 'NONE', 'LOW',
 'Thân cành leo khỏe khoắn, mặt trên lá xanh đậm, mặt dưới phủ lông xám bạc ánh sáng, hoa quả đậu chùm đều.',
 'Bước 1: Cắt tỉa cành già sau thu hoạch, làm giàn đỡ cành quả không chạm đất ẩm.', CURRENT_DATE)

ON CONFLICT (disease_code) DO UPDATE SET
  common_name = EXCLUDED.common_name,
  scientific_name = EXCLUDED.scientific_name,
  pathogen_type = EXCLUDED.pathogen_type,
  severity_level = EXCLUDED.severity_level,
  description = EXCLUDED.description,
  treatment_protocol = EXCLUDED.treatment_protocol;
```

---

## 5. HƯỚNG DẪN DÀNH CHO BACKEND AI KHI TẬP HUẤN LUYỆN LẠI (RETRAIN / FINE-TUNE)

1. **Chu trình xuất dữ liệu thẩm định (`exportDatasetZip`):**
   * Mỗi ca người dùng gửi phản hồi (`ai_model_feedback`) được Admin thẩm định thành công (`corrected_disease_id IS NOT NULL`) sẽ được đóng gói thành file ZIP gồm:
     * `images/sample_<id>.jpg`: Ảnh lá thực tế từ người dùng.
     * `dataset_annotations.json`: Chứa nhãn đúng (`corrected_disease_code`), nhãn AI cũ và điểm tin cậy.
2. **Quy tắc khi huấn luyện lại (Retrain):**
   * Nếu nhóm quyết định **thu hẹp bớt số loại cây** (ví dụ chỉ tập trung 5 loại cây trồng đô thị: Cà chua, Ớt, Khoai tây, Dâu tây, Bí đỏ):
     * Cần cắt bỏ các output nodes của các cây không liên quan (Táo, Ngô, Nho, Đào, Anh đào...).
     * Giảm số lượng lớp đầu ra từ 38 xuống đúng số lượng của tập cây đã thu hẹp.
     * Thay đổi mảng `CLASSES` trong file Java `OnnxInferenceService.java` và export lại file `model.onnx` đặt tại `src/main/resources/models/model.onnx`.
   * Chạy lại kịch bản SQL ở Mục 4 để đảm bảo bảng `diseases` luôn phản chiếu đúng 100% với danh sách đầu ra của mô hình.
