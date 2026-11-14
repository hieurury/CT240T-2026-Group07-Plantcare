const MAX_SIDE = 1024;
const JPEG_QUALITY = 0.85;

/**
 * Tải ảnh minh họa của bài cẩm nang (URL công khai trên Supabase Storage) về dạng File JPEG đã
 * thu nhỏ (cạnh dài tối đa 1024px) để gửi kèm khi tạo cây trong vườn.
 * Trả về null nếu không tải hoặc không xử lý được ảnh: khi đó vẫn thêm cây, chỉ thiếu ảnh.
 */
export async function guideImageToFile(
  imageUrl: string,
  baseName: string,
): Promise<File | null> {
  try {
    const response = await fetch(imageUrl, { mode: "cors" });
    if (!response.ok) return null;

    const bitmap = await createImageBitmap(await response.blob());
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return null;
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const jpeg = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
    );
    return jpeg ? new File([jpeg], `${baseName}.jpg`, { type: "image/jpeg" }) : null;
  } catch {
    return null;
  }
}
