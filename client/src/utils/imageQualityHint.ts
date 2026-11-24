export type ImageQualityHint = {
  weakLeaf: boolean;
  blurry: boolean;
  message: string | null;
};

const MIN_PLANT_RATIO = 0.04;
const CLOSEUP_LEAF_RATIO = 0.12;
const MIN_LAPLACIAN_VARIANCE = 35;

function qualityMessage(weakLeaf: boolean, blurry: boolean): string | null {
  if (blurry && weakLeaf) {
    return 'Ảnh hơi mờ và chưa phải cận cảnh phiến lá. Vẫn có thể chẩn đoán, nhưng nên chụp lại một lá rõ nét, chiếm phần lớn khung hình.';
  }
  if (blurry) {
    return 'Ảnh hơi mờ nên độ tin cậy có thể giảm. Nên chụp lại cận lá, giữ máy ổn định.';
  }
  if (weakLeaf) {
    return 'Ảnh có vẻ là toàn cây, quả hoặc nền chiếm nhiều hơn phiến lá. Vẫn có thể chẩn đoán; nên chụp cận một lá rõ nét (mặt trước hoặc mặt sau) để kết quả tốt nhất.';
  }
  return null;
}

function loadFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Không đọc được ảnh'));
    };
    img.src = url;
  });
}

function samplePixels(img: HTMLImageElement): { plantRatio: number; laplacian: number } {
  const canvas = document.createElement('canvas');
  const w = 128;
  const h = 128;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { plantRatio: 1, laplacian: 100 };
  }
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  let plant = 0;
  const total = w * h;
  const gray = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    const greenish = (g > r + 8 && g > b + 8 && g >= 45) || (g >= 70 && g >= r && g / (r + b + 1) > 0.48);
    if (greenish) plant++;
  }

  let sum = 0;
  let sumSq = 0;
  let count = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const lap = gray[i - w] + gray[i + w] + gray[i - 1] + gray[i + 1] - 4 * gray[i];
      sum += lap;
      sumSq += lap * lap;
      count++;
    }
  }
  const mean = count === 0 ? 0 : sum / count;
  const laplacian = count === 0 ? 0 : sumSq / count - mean * mean;
  return { plantRatio: plant / total, laplacian };
}

export async function assessImageQuality(file: File): Promise<ImageQualityHint> {
  try {
    const img = await loadFromFile(file);
    const { plantRatio, laplacian } = samplePixels(img);
    const weakLeaf = plantRatio < CLOSEUP_LEAF_RATIO || plantRatio < MIN_PLANT_RATIO;
    const blurry = laplacian < MIN_LAPLACIAN_VARIANCE;
    return { weakLeaf, blurry, message: qualityMessage(weakLeaf, blurry) };
  } catch {
    return { weakLeaf: false, blurry: false, message: null };
  }
}

export function mergeQualityHints(hints: ImageQualityHint[]): ImageQualityHint {
  const weakLeaf = hints.some((h) => h.weakLeaf);
  const blurry = hints.some((h) => h.blurry);
  return { weakLeaf, blurry, message: qualityMessage(weakLeaf, blurry) };
}
