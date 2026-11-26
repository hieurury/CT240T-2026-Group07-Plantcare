import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select, notification } from 'antd';
import { verifyFeedback, type AdminFeedbackRow } from '../../../services/aiFeedbackService';
import { guideService } from '../../../services/guideService';
import { normalizeImageUrl } from '../../../services/gardenService';
import type { DiseaseApiResponse } from '../../../types/diseaseApi';

export interface VerifyFeedbackModalProps {
  item: AdminFeedbackRow | null;
  onClose: () => void;
  onVerified: () => void;
}

const FEEDBACK_LABELS: Record<string, string> = {
  INCORRECT_DISEASE: 'Sai loại bệnh',
  WRONG_PLANT_TYPE: 'Sai loại cây',
  UNCLEAR_IMAGE: 'Ảnh mờ / khó nhận diện',
  TREATMENT_INEFFECTIVE: 'Phác đồ chưa phù hợp',
  OTHER: 'Lý do khác',
};

export default function VerifyFeedbackModal({ item, onClose, onVerified }: VerifyFeedbackModalProps) {
  const [diseases, setDiseases] = useState<DiseaseApiResponse[]>([]);
  const [diseaseId, setDiseaseId] = useState<number | undefined>();
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item && diseases.length === 0) {
      guideService.getDiseases().then(setDiseases).catch(() => {});
    }
  }, [item, diseases.length]);

  useEffect(() => {
    if (!item) return;
    const matched = diseases.find((d) => d.diseaseCode === item.originalPredictedCode);
    setDiseaseId(matched?.id);
    setAdminNote(item.adminNote ?? '');
  }, [item, diseases]);

  const handleSave = async () => {
    if (!item || !diseaseId || saving) return;
    setSaving(true);
    try {
      await verifyFeedback(item.id, { correctedDiseaseId: diseaseId, adminNote: adminNote.trim() || undefined });
      notification.success({ message: `Đã thẩm định ca #${item.diagnosisHistoryId ?? item.id}`, placement: 'topRight' });
      onVerified();
      onClose();
    } catch (e) {
      notification.error({ message: 'Thẩm định thất bại', description: e instanceof Error ? e.message : 'Vui lòng thử lại.', placement: 'topRight' });
    } finally {
      setSaving(false);
    }
  };

  const img = item ? normalizeImageUrl(item.imageUrl) : '';

  return (
    <Modal
      open={item != null}
      onCancel={() => !saving && onClose()}
      title={`Thẩm định nhãn ca #${item?.diagnosisHistoryId ?? item?.id ?? ''}`}
      width={560}
      centered
      destroyOnHidden
      footer={[
        <Button key="cancel" disabled={saving} onClick={onClose}>Hủy</Button>,
        <Button key="save" type="primary" loading={saving} disabled={!diseaseId} onClick={() => void handleSave()}>
          Xác nhận nhãn chuẩn
        </Button>,
      ]}
    >
      {item && (
        <div className="space-y-4 pt-2">
          <div className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
            {img ? <img src={img} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" /> : <div className="h-20 w-20 shrink-0 rounded-lg bg-slate-200" />}
            <div className="min-w-0 space-y-1 text-xs">
              <div className="font-semibold text-slate-900">AI dự đoán: {item.originalPredictedName || item.originalPredictedCode || '—'}</div>
              <div className="text-slate-500">Lý do: {FEEDBACK_LABELS[item.feedbackType ?? ''] || item.feedbackType || '—'}</div>
              <div className="text-slate-600">Ghi chú người dùng: {item.userComment || 'Không có'}</div>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Nhãn bệnh chuẩn xác</label>
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Chọn nhãn bệnh chuẩn (38 lớp)..."
              className="w-full"
              value={diseaseId}
              onChange={setDiseaseId}
              options={diseases.map((d) => ({ value: d.id, label: `${d.commonName || d.diseaseCode} (${d.diseaseCode})` }))}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Ghi chú chuyên môn (tùy chọn)</label>
            <Input.TextArea rows={3} value={adminNote} onChange={(e) => setAdminNote(e.target.value)} placeholder="Nhận xét về triệu chứng hoặc lý do chỉnh nhãn..." />
          </div>
        </div>
      )}
    </Modal>
  );
}
