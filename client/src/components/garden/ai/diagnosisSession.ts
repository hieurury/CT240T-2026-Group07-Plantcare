import type { DiagnosisResponseDTO } from '../../../services/gardenService';

export interface DiagnosisImage {
  file: File | null;
  previewUrl: string;
  name: string;
  sizeText: string;
  source: 'plant' | 'upload' | 'history';
}

export interface DiagnosisSession {
  plantId: string;
  urlPlantId: string | null;
  selectionInitialized: boolean;
  mainImage: DiagnosisImage | null;
  uploads: (DiagnosisImage | null)[];
  activeSlot: number;
  referenceImage: DiagnosisImage | null;
  profileFallbackAllowed: boolean;
  result: DiagnosisResponseDTO | null;
  error: string | null;
  revision: number;
}

export type DiagnosisSessionAction =
  | { type: 'navigate'; plantId: string | null; availablePlantIds?: number[] }
  | { type: 'garden-loaded'; plantIds: number[] }
  | { type: 'select-plant'; plantId: number | string }
  | { type: 'keep-selection' }
  | { type: 'upload-main'; images: DiagnosisImage[] }
  | { type: 'upload'; startSlot: number; images: DiagnosisImage[]; mainImage?: DiagnosisImage | null }
  | { type: 'use-profile'; image: DiagnosisImage }
  | { type: 'clear-slot'; slot: number }
  | { type: 'activate-slot'; slot: number }
  | { type: 'start'; image?: DiagnosisImage }
  | { type: 'result'; revision: number; result: DiagnosisResponseDTO }
  | { type: 'error'; message: string | null; revision?: number }
  | { type: 'history'; result: DiagnosisResponseDTO; plantId: string; image: DiagnosisImage | null };

function normalizePlantId(id: number | string | null): string {
  const value = Number(id);
  return Number.isSafeInteger(value) && value > 0 ? String(value) : '0';
}

export function createDiagnosisSession(urlPlantId: string | null): DiagnosisSession {
  return {
    plantId: normalizePlantId(urlPlantId),
    urlPlantId,
    selectionInitialized: false,
    mainImage: null,
    uploads: [null, null],
    activeSlot: 0,
    referenceImage: null,
    profileFallbackAllowed: true,
    result: null,
    error: null,
    revision: 0,
  };
}

function changePlant(state: DiagnosisSession, plantId: string, preserveFreeUploads = false): DiagnosisSession {
  if (state.plantId === plantId) return state;
  // Chỉ giữ ảnh do người dùng tải khi chủ động gắn ca tự do vào cây vườn.
  // Không chuyển ảnh hồ sơ hoặc ảnh lịch sử của cây khác sang cây mới.
  const keepUploads = preserveFreeUploads && state.plantId === '0' && plantId !== '0';
  const mainImage = keepUploads && state.mainImage?.source === 'upload' ? state.mainImage : null;
  const uploads = keepUploads
    ? state.uploads.map((image) => image?.source === 'upload' ? image : null)
    : [null, null];
  return {
    ...state,
    plantId,
    mainImage,
    uploads,
    activeSlot: 0,
    referenceImage: null,
    // Nếu chỉ giữ ảnh góc, không âm thầm thêm ảnh hồ sơ mới vào yêu cầu.
    profileFallbackAllowed: !mainImage && !uploads.some(Boolean),
    result: null,
    error: null,
    revision: state.revision + 1,
  };
}

function changeImages(state: DiagnosisSession, uploads: DiagnosisSession['uploads'], activeSlot: number): DiagnosisSession {
  return {
    ...state,
    // Thao tác với ảnh là lựa chọn hiện tại; danh sách vườn đến muộn không được đổi cây.
    selectionInitialized: true,
    uploads,
    activeSlot,
    result: null,
    error: null,
    revision: state.revision + 1,
  };
}

export function diagnosisSessionReducer(state: DiagnosisSession, action: DiagnosisSessionAction): DiagnosisSession {
  switch (action.type) {
    case 'navigate': {
      // Only a real plantId query change is a new selection intent. Other query
      // changes and garden refreshes must not replay the original URL selection.
      if (state.urlPlantId === action.plantId) return state;
      let plantId = normalizePlantId(action.plantId);
      if (plantId !== '0' && action.availablePlantIds && !action.availablePlantIds.includes(Number(plantId))) {
        plantId = '0';
      }
      return {
        ...changePlant(state, plantId),
        urlPlantId: action.plantId,
        selectionInitialized: true,
      };
    }
    case 'garden-loaded': {
      const ids = action.plantIds.map(String);
      let plantId = state.plantId;
      if (!state.selectionInitialized && state.urlPlantId === null) {
        plantId = ids[0] || '0';
      } else if (plantId !== '0' && !ids.includes(plantId)) {
        // A missing/deleted URL target must never silently become another plant.
        plantId = '0';
      }
      return { ...changePlant(state, plantId), selectionInitialized: true };
    }
    case 'select-plant':
      return { ...changePlant(state, normalizePlantId(action.plantId), true), selectionInitialized: true };
    case 'keep-selection':
      return state.selectionInitialized ? state : { ...state, selectionInitialized: true };
    case 'upload-main': {
      if (!action.images.length || action.images.length > 3) {
        return { ...state, error: 'Chỉ được gửi tối đa 3 ảnh. Hãy chọn lại số ảnh phù hợp.' };
      }
      // Bắt đầu ca mới: ảnh cũ và liên kết cũ không được lẫn vào ca tự do.
      const uploads: DiagnosisSession['uploads'] = [null, null];
      action.images.slice(1).forEach((image, index) => { uploads[index] = image; });
      return {
        ...state,
        plantId: '0',
        selectionInitialized: true,
        mainImage: action.images[0],
        uploads,
        activeSlot: 0,
        referenceImage: null,
        profileFallbackAllowed: false,
        result: null,
        error: null,
        revision: state.revision + 1,
      };
    }
    case 'upload': {
      if (action.startSlot < 0 || !action.images.length || action.startSlot + action.images.length > 2) {
        return { ...state, error: 'Chỉ được gửi tối đa 3 ảnh. Hãy chọn lại số ảnh phù hợp với các ô còn lại.' };
      }
      const uploads = [...state.uploads];
      action.images.forEach((image, index) => { uploads[action.startSlot + index] = image; });
      const mainImage = state.mainImage || state.referenceImage || action.mainImage || null;
      if (uploads.filter(Boolean).length + (mainImage ? 1 : 0) > 3) {
        return { ...state, error: 'Chỉ được gửi tối đa 3 ảnh, bao gồm ảnh chính.' };
      }
      const next = changeImages(state, uploads, action.startSlot);
      // Cố định ảnh đang hiển thị, kể cả ảnh hồ sơ/lịch sử, khi thêm góc.
      return { ...next, mainImage, referenceImage: null, profileFallbackAllowed: false };
    }
    case 'use-profile': {
      if (state.uploads.filter(Boolean).length >= 3) {
        return { ...state, error: 'Chỉ được gửi tối đa 3 ảnh, bao gồm ảnh chính. Hãy xóa bớt ảnh góc.' };
      }
      return {
        ...changeImages(state, state.uploads, state.activeSlot),
        mainImage: action.image,
        referenceImage: null,
        profileFallbackAllowed: false,
      };
    }
    case 'clear-slot': {
      if (!state.uploads[action.slot]) return state;
      const uploads = [...state.uploads];
      uploads[action.slot] = null;
      const activeSlot = uploads[state.activeSlot] ? state.activeSlot : Math.max(0, uploads.findIndex(Boolean));
      return changeImages(state, uploads, activeSlot);
    }
    case 'activate-slot':
      // Khóa lựa chọn trước cả khi hộp chọn tệp của hệ điều hành trả kết quả.
      return { ...state, selectionInitialized: true, activeSlot: Math.min(1, Math.max(0, action.slot)) };
    case 'start':
      return {
        ...state,
        // Cố định ảnh hồ sơ đang hiển thị ngay cả khi dữ liệu vườn được làm mới.
        referenceImage: !state.mainImage && !state.uploads.some(Boolean)
          ? action.image || state.referenceImage : state.referenceImage,
        result: null,
        error: null,
      };
    case 'result':
      return action.revision === state.revision ? { ...state, result: action.result, error: null } : state;
    case 'error':
      return action.revision === undefined || action.revision === state.revision
        ? { ...state, error: action.message }
        : state;
    case 'history':
      return {
        ...state,
        plantId: action.plantId,
        selectionInitialized: true,
        mainImage: null,
        uploads: [null, null],
        activeSlot: 0,
        referenceImage: action.image,
        profileFallbackAllowed: false,
        result: action.result,
        error: null,
        revision: state.revision + 1,
      };
  }
}

export function getDiagnosisMainImage(session: DiagnosisSession, profileImage: DiagnosisImage | null): DiagnosisImage | null {
  return session.mainImage || session.referenceImage || (session.profileFallbackAllowed ? profileImage : null);
}

export function getDiagnosisImages(session: DiagnosisSession, profileImage: DiagnosisImage | null): DiagnosisImage[] {
  const main = getDiagnosisMainImage(session, profileImage);
  const angles = session.uploads.filter((image): image is DiagnosisImage => image !== null);
  // Ảnh chính đứng đầu; mọi ảnh góc hiển thị đều được gửi, không âm thầm cắt bớt.
  return main ? [main, ...angles] : angles;
}

export interface DiagnosisSnapshot {
  readonly revision: number;
  readonly plantId: number | undefined;
  readonly plantName: string | undefined;
  readonly images: readonly DiagnosisImage[];
}

export function createDiagnosisSnapshot(session: DiagnosisSession, profileImage: DiagnosisImage | null, plantName?: string): DiagnosisSnapshot {
  return Object.freeze({
    revision: session.revision,
    plantId: session.plantId !== '0' ? Number(session.plantId) : undefined,
    plantName: session.plantId !== '0' ? plantName : undefined,
    images: Object.freeze(getDiagnosisImages(session, profileImage).map((image) => Object.freeze({ ...image }))),
  });
}

export async function resolveDiagnosisFiles(snapshot: DiagnosisSnapshot, signal: AbortSignal, fetchImage: typeof fetch = fetch): Promise<File[]> {
  return Promise.all(snapshot.images.map(async (image) => {
    signal.throwIfAborted();
    if (image.file) return image.file;
    const response = await fetchImage(image.previewUrl, { signal });
    signal.throwIfAborted();
    if (!response.ok) throw new Error('Không thể nạp ảnh đã chọn. Hãy tải ảnh mới lên để chẩn đoán.');
    const blob = await response.blob();
    signal.throwIfAborted();
    if (blob.type && !blob.type.startsWith('image/')) {
      throw new Error('Ảnh đã chọn không còn khả dụng. Hãy tải ảnh mới lên để chẩn đoán.');
    }
    const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
    return new File([blob], image.name || `leaf.${ext}`, { type: blob.type || 'image/jpeg' });
  }));
}

/** A scope shared by diagnosis/history/consultation; input changes invalidate it. */
export function createLatestRequest() {
  let controller: AbortController | null = null;
  return {
    invalidate() {
      controller?.abort();
      controller = null;
    },
    begin() {
      controller?.abort();
      const current = new AbortController();
      controller = current;
      return { signal: current.signal, isCurrent: () => controller === current && !current.signal.aborted };
    },
  };
}
