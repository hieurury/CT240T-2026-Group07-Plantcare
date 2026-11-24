import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { notification } from 'antd';
import type { LucideIcon } from 'lucide-react';
import {
  Download,
  ScanEye,
  Flag,
  Percent,
  Database,
  Loader2,
  Cpu,
} from 'lucide-react';
import {
  exportTrainingDataset,
  fetchAdminDiagnosesPage,
  fetchPendingFeedback,
  type AdminFeedbackRow,
} from '../../../services/aiFeedbackService';
import type { AdminDiagnosisRow } from '../../../types/adminDiagnosis';
import { saveBlob } from '../../../utils/download';
import DatasetManagement from './DatasetManagement';
import TrainingHistory from './TrainingHistory';

export interface AITrainingProps {
  defaultTab?: 'datasets' | 'history';
  className?: string;
}

type Kpi = {
  label: string;
  value: string;
  icon: LucideIcon;
  iconCls: string;
  valueCls?: string;
  note: string;
  noteCls: string;
};

const formatConfidence = (score: number | null | undefined): string => {
  if (score == null || Number.isNaN(score)) return '—';
  const pct = score > 1 ? score : score * 100;
  return `${Math.round(pct)}%`;
};

export default function AITraining({
  defaultTab = 'datasets',
  className = '',
}: AITrainingProps) {
  const [activeTab, setActiveTab] = useState<'datasets' | 'history'>(defaultTab);
  const [feedback, setFeedback] = useState<AdminFeedbackRow[]>([]);
  const [feedbackTotal, setFeedbackTotal] = useState(0);
  const [diagnoses, setDiagnoses] = useState<AdminDiagnosisRow[]>([]);
  const [diagnosisTotal, setDiagnosisTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [feedbackPage, diagnosisPage] = await Promise.all([
        fetchPendingFeedback(0, 50),
        fetchAdminDiagnosesPage(0, 20),
      ]);
      setFeedback(feedbackPage.content ?? []);
      setFeedbackTotal(feedbackPage.totalElements ?? 0);
      setDiagnoses(diagnosisPage.content ?? []);
      setDiagnosisTotal(diagnosisPage.totalElements ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không tải được dữ liệu huấn luyện.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const reportedWrong = useMemo(
    () => diagnoses.filter((d) => d.userFeedback === false).length,
    [diagnoses],
  );

  const avgConfidence = useMemo(() => {
    const scores = diagnoses
      .map((d) => d.confidenceScore)
      .filter((s): s is number => s != null && !Number.isNaN(s));
    if (scores.length === 0) return null;
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    return mean > 1 ? mean : mean * 100;
  }, [diagnoses]);

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const result = await exportTrainingDataset();
      saveBlob(result.blob, result.filename);
      notification.success({
        message: 'Đã xuất dataset',
        description: result.filename,
        placement: 'topRight',
        duration: 3,
      });
    } catch (e) {
      notification.error({
        message: 'Không xuất được tập dữ liệu',
        description: e instanceof Error ? e.message : 'Vui lòng thử lại.',
        placement: 'topRight',
        duration: 4,
      });
    } finally {
      setExporting(false);
    }
  };

  const kpis: Kpi[] = [
    {
      label: 'Ca chẩn đoán',
      value: loading ? '—' : diagnosisTotal.toLocaleString('vi-VN'),
      icon: ScanEye,
      iconCls: 'bg-emerald-50 text-emerald-600',
      note: 'Cùng bảng lịch sử chẩn đoán',
      noteCls: 'text-slate-500',
    },
    {
      label: 'Chờ thẩm định',
      value: loading ? '—' : feedbackTotal.toLocaleString('vi-VN'),
      icon: Database,
      iconCls: 'bg-amber-50 text-amber-600',
      note: 'Phản hồi chưa gán nhãn chuẩn',
      noteCls: 'text-slate-500',
    },
    {
      label: 'Báo sai (mới nhất)',
      value: loading ? '—' : String(reportedWrong),
      icon: Flag,
      iconCls: 'bg-rose-50 text-rose-600',
      valueCls: 'text-rose-600',
      note: `Trong ${diagnoses.length} ca vừa tải`,
      noteCls: 'text-slate-500',
    },
    {
      label: 'Độ tin cậy trung bình',
      value: loading ? '—' : formatConfidence(avgConfidence),
      icon: Percent,
      iconCls: 'bg-sky-50 text-sky-600',
      valueCls: 'text-emerald-600',
      note: 'Trên các ca vừa tải',
      noteCls: 'text-slate-500',
    },
  ];

  return (
    <div className={className}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex w-fit items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold tracking-wider text-emerald-700 uppercase">
            <Cpu className="mr-1 inline-block h-3.5 w-3.5" />
            Quản lý
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
            Dữ liệu huấn luyện AI
          </h1>
          <p className="text-sm text-slate-600">
            Thẩm định nhãn từ ca chẩn đoán thật và xuất ZIP để huấn luyện lại mô hình ngoại tuyến.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/ai-diagnoses"
            className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-600 shadow-xs transition-colors duration-200 hover:scale-101 hover:cursor-pointer hover:bg-emerald-200"
          >
            <ScanEye className="h-3.5 w-3.5" />
            <span>Kết quả chẩn đoán</span>
          </Link>
          <button
            type="button"
            disabled={exporting}
            className="flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors duration-200 hover:scale-101 hover:cursor-pointer hover:bg-emerald-700 disabled:opacity-60"
            onClick={() => void handleExport()}
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{exporting ? 'Đang xuất…' : 'Xuất dataset ZIP'}</span>
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="space-y-2 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{k.label}</span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${k.iconCls}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className={`text-3xl font-black ${k.valueCls ?? 'text-slate-900'}`}>
                {k.value}
              </div>
              {k.note && (
                <div className={`flex items-center gap-1 text-xs font-medium ${k.noteCls}`}>
                  <span>{k.note}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="mt-6">
        {activeTab === 'datasets' ? (
          <DatasetManagement
            items={feedback}
            loading={loading}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onExport={() => void handleExport()}
          />
        ) : (
          <TrainingHistory
            diagnoses={diagnoses}
            total={diagnosisTotal}
            loading={loading}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        )}
      </div>
    </div>
  );
}
