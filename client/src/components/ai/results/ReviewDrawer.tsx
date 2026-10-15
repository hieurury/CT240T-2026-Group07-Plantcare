import { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  ZoomIn,
  Layers,
  Trash2,
} from 'lucide-react';
import type { DiagnosisRecord } from '../../../types/ai-diagnosis';

interface ReviewDrawerProps {
  diagnosis: DiagnosisRecord | null;
  onClose: () => void;
  onSaveReview: (updated: DiagnosisRecord) => void;
}

export default function ReviewDrawer({
  diagnosis,
  onClose,
  onSaveReview,
}: ReviewDrawerProps) {
  const [reviewAction, setReviewAction] = useState<'CONFIRM' | 'CORRECT' | 'INVALID'>('CORRECT');
  const [correctedDisease, setCorrectedDisease] = useState('Đốm vòng (Alternaria solani)');
  const [addToRetrain, setAddToRetrain] = useState(true);
  const [notifyUser, setNotifyUser] = useState(true);

  if (!diagnosis) return null;

  const handleSave = () => {
    const updated: DiagnosisRecord = {
      ...diagnosis,
      status: reviewAction === 'CONFIRM' ? 'VERIFIED' : 'CORRECTED',
      correctedDiseaseName: reviewAction === 'CORRECT' ? correctedDisease : undefined,
      sentToRetrainQueue: addToRetrain,
      notifyUser: notifyUser,
    };
    onSaveReview(updated);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6 h-fit sticky top-24">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            CHI TIẾT CHẨN ĐOÁN
          </div>
          <div className="text-base font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <span>{diagnosis.diagnosisCode}</span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Chờ xem xét
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* ANNOTATED IMAGE PREVIEW WITH BOUNDING SPOT */}
      <div className="relative aspect-4/3 rounded-2xl overflow-hidden border border-slate-200 bg-black/5 group">
        <img
          src={diagnosis.imageUrl}
          alt="Ảnh lá cây chẩn đoán"
          className="w-full h-full object-cover"
        />

        {/* Visual simulated Bounding box on spot matching Figma */}
        <div className="absolute top-1/3 left-1/3 w-24 h-24 rounded-full border-2 border-rose-500 border-dashed bg-rose-500/20 flex items-center justify-center pointer-events-none">
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-600 text-white shadow-xs">
            {diagnosis.disease.commonName} &bull; {diagnosis.confidenceScore}%
          </span>
        </div>

        {/* Floating image tools */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
          <button
            onClick={() => alert('Phóng to ảnh kiểm tra chi tiết vết bệnh')}
            className="w-8 h-8 rounded-xl bg-white/90 hover:bg-white text-slate-700 shadow-sm flex items-center justify-center backdrop-blur-xs transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => alert('Bật/tắt lớp mặt nạ phân đoạn vết bệnh (Segmentation Mask)')}
            className="w-8 h-8 rounded-xl bg-white/90 hover:bg-white text-slate-700 shadow-sm flex items-center justify-center backdrop-blur-xs transition-colors"
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TOP 3 PREDICTIONS BARS */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          DỰ ĐOÁN CỦA AI (TOP 3)
        </div>
        <div className="space-y-2 text-xs">
          {diagnosis.top3Predictions.map((pred, i) => (
            <div key={pred.label} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">{pred.commonName}</span>
                <span className="font-bold text-slate-900">{pred.confidence}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    i === 0 ? 'bg-rose-500' : i === 1 ? 'bg-sky-500' : 'bg-slate-300'
                  }`}
                  style={{ width: `${pred.confidence}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* METADATA INFO TABLE */}
      <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
        <div className="flex justify-between">
          <span className="text-slate-500">Người dùng:</span>
          <span className="font-bold text-slate-900">{diagnosis.userName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Loại cây:</span>
          <span className="font-semibold text-slate-800">{diagnosis.plantName || 'Cà chua (LC-022)'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Thời gian:</span>
          <span className="font-medium text-slate-800">{diagnosis.createdAt}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Mô hình:</span>
          <span className="font-mono text-slate-700">{diagnosis.modelVersion} &bull; {(diagnosis.inferenceTimeMs / 1000).toFixed(1)} giây</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Khu vực:</span>
          <span className="font-medium text-slate-800">{diagnosis.location || 'Phong Điền, Cần Thơ'}</span>
        </div>
      </div>

      {/* WARNING CALLOUT (BR-26) */}
      <div className="bg-amber-50/80 p-3.5 rounded-2xl border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-900 leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          Độ tin cậy thấp hơn ngưỡng 70% &mdash; hai lớp dự đoán đầu có triệu chứng tương đồng.
        </div>
      </div>

      {/* EXPERT ACTIONS (HUMAN-IN-THE-LOOP) */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          XỬ LÝ CỦA QUẢN TRỊ VIÊN
        </div>

        <div className="space-y-2 text-xs">
          <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <input
              type="radio"
              name="reviewAction"
              checked={reviewAction === 'CONFIRM'}
              onChange={() => setReviewAction('CONFIRM')}
              className="text-emerald-600 focus:ring-emerald-500"
            />
            <span className="font-semibold text-slate-800">Xác nhận kết quả AI đúng</span>
          </label>

          <div
            className={`p-2.5 rounded-xl border transition-all ${
              reviewAction === 'CORRECT'
                ? 'border-emerald-600 bg-emerald-50/50'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="reviewAction"
                checked={reviewAction === 'CORRECT'}
                onChange={() => setReviewAction('CORRECT')}
                className="text-emerald-600 focus:ring-emerald-500"
              />
              <span className="font-bold text-slate-900">Hiệu chỉnh nhãn</span>
            </label>

            {reviewAction === 'CORRECT' && (
              <div className="mt-2.5 pl-6">
                <select
                  value={correctedDisease}
                  onChange={(e) => setCorrectedDisease(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-semibold text-slate-800"
                >
                  <option value="Đốm vòng (Alternaria solani)">
                    Đốm vòng (Alternaria solani)
                  </option>
                  <option value="Mốc sương (Phytophthora infestans)">
                    Mốc sương (Phytophthora infestans)
                  </option>
                  <option value="Đốm lá Septoria">Đốm lá Septoria</option>
                  <option value="Héo xanh vi khuẩn">Héo xanh vi khuẩn</option>
                </select>
              </div>
            )}
          </div>

          <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <input
              type="radio"
              name="reviewAction"
              checked={reviewAction === 'INVALID'}
              onChange={() => setReviewAction('INVALID')}
              className="text-emerald-600 focus:ring-emerald-500"
            />
            <span className="font-semibold text-slate-800">
              Ảnh không hợp lệ (Mờ, không phải lá cây...)
            </span>
          </label>
        </div>

        {/* Checkboxes */}
        <div className="space-y-2 pt-2 text-xs text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={addToRetrain}
              onChange={(e) => setAddToRetrain(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span className="font-medium">Thêm ảnh vào hàng chờ dữ liệu huấn luyện</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={notifyUser}
              onChange={(e) => setNotifyUser(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span className="font-medium">Gửi kết quả đã hiệu chỉnh cho người dùng</span>
          </label>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center gap-2 pt-3">
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-slate-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors"
            title="Hủy bỏ"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Lưu xem xét</span>
          </button>
        </div>
      </div>
    </div>
  );
}
