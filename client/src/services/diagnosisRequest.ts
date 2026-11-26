/** Canonical multipart contract for POST /ai/diagnose (one to three images). */
export function buildDiagnosisFormData(imageFile: File | File[], plantId?: number, saveToProfile = false): FormData {
  const files = Array.isArray(imageFile) ? [...imageFile] : [imageFile];
  if (files.length < 1 || files.length > 3 || files.some((file) => !file || file.size === 0)) {
    throw new Error('Vui lòng chọn từ 1 đến 3 ảnh không rỗng để chẩn đoán.');
  }
  const formData = new FormData();
  files.forEach((file) => formData.append('imageFiles', file));
  // Do not append imageFile as well: imageFiles already contains every image.
  if (plantId !== undefined) {
    if (!Number.isSafeInteger(plantId) || plantId <= 0) {
      throw new Error('Cây được chọn không hợp lệ. Vui lòng chọn lại cây trong vườn.');
    }
    formData.append('plantId', String(plantId));
  }
  if (saveToProfile) formData.append('saveToProfile', 'true');
  return formData;
}
