# 📌 Quy trình làm việc với Git & GitHub

> Tài liệu dành cho  **các thành viên** dùng Git. Đọc kỹ và làm đúng từng bước.

---

## ⚠️ 3 quy tắc vàng

1. **KHÔNG code trực tiếp trên nhánh `main`.** `main` là bản chuẩn của dự án, chỉ nhận code đã được duyệt.
2. **Luôn kéo code mới nhất từ `main` về trước khi tạo nhánh mới.**
3. **Mỗi tính năng = 1 nhánh.** Chỉ làm đúng việc của nhánh đó, xong thì tạo Pull Request (PR) để merge vào `main`.

> 💡 **Hiểu nhanh:** `main` giống như bản gốc của tài liệu chung. Mỗi người làm trên một "bản nháp" riêng (nhánh), làm xong mới gửi đi để được duyệt và gộp vào bản gốc.

---

## 🚀 5 bước làm việc

Mở **Terminal trong IntelliJ** hoặc **Git Bash**, rồi thực hiện lần lượt:

### Bước 1: Cập nhật code mới nhất từ `main`

```bash
git checkout main
git pull origin main
```

### Bước 2: Tạo nhánh riêng cho task của bạn

Cú pháp: `feature/<ten-module>-<tinh-nang>` (viết thường, nối bằng dấu gạch ngang, không dấu).

```bash
# Ví dụ: làm module Cây trồng
git checkout -b feature/plant-management

# Ví dụ: làm module Bảo mật
git checkout -b task/security-jwt-authentication
```

### Bước 3: Code và lưu tiến độ (commit)

```bash
git add .
git commit -m "feat: mo ta ngan gon viec vua lam"
```

- Có thể commit **nhiều lần** trong lúc làm.
- Nội dung commit cần **ngắn gọn, rõ việc đã làm**.

### Bước 4: Đẩy nhánh lên GitHub

```bash
git push origin <ten-nhanh-cua-ban>

# Ví dụ:
git push origin feature/plant-management
```

### Bước 5: Tạo Pull Request (PR) & xin review

1. Vào GitHub của dự án → bấm **Compare & pull request**.
2. Kiểm tra lại code, viết mô tả ngắn gọn, gán **Reviewer** (SM hoặc thành viên khác).
3. Chờ được **Approve**, sau đó bấm **Merge pull request** vào `main`.
4. Bấm **Delete branch** để xóa nhánh đã xong, giữ repo gọn gàng.

---

## 🆘 Lệnh cứu cánh

| Tình huống | Lệnh |
|---|---|
| Đang ở nhánh nào? File nào đã sửa? | `git status` |
| Hủy mọi thay đổi **chưa commit** để làm lại | `git restore .` |
| Quay về nhánh `main` | `git checkout main` |

> ⚠️ `git restore .` sẽ **xóa vĩnh viễn** các thay đổi chưa commit. Chỉ dùng khi chắc chắn muốn bỏ.

---

## ✅ Checklist trước khi bắt đầu code

- [ ] Đã `git pull` code mới nhất từ `main`?
- [ ] Đã tạo nhánh riêng và **không** đang đứng ở `main`? *(kiểm tra bằng `git status`)*
- [ ] Tên nhánh đúng cú pháp `feature/...` hoặc `task/...`?

---

**Gặp lỗi hoặc không chắc chắn? Hãy hỏi SM/nhóm trưởng trước khi chạy lệnh.**
