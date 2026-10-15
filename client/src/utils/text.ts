/** Bỏ dấu tiếng Việt và chuyển về chữ thường để so khớp tìm kiếm. */
export function normalizeVietnamese(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

/** Tạo slug không dấu, ví dụ "Cây Kim Tiền" -> "cay-kim-tien". */
export function slugify(value: string): string {
  return normalizeVietnamese(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
