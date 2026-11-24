import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  ConfigProvider,
  Descriptions,
  Input,
  Modal,
  Pagination,
  Segmented,
  Select,
  Table,
  Tag,
  Tooltip,
  notification,
} from 'antd';
import type { TableColumnsType } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { FilterOutlined, SearchOutlined } from '@ant-design/icons';
import type { LucideIcon } from 'lucide-react';
import {
  Download,
  ScanEye,
  Flag,
  Percent,
  Clock,
  FileCheck2,
  Loader2,
  Cpu,
} from 'lucide-react';
import {
  fetchAllAdminDiagnoses,
  fetchPendingFeedback,
} from '../../../services/aiFeedbackService';
import type { AdminDiagnosisRow, AdminDiagnosisStatus } from '../../../types/adminDiagnosis';
import { DIAGNOSIS_STATUS_LABELS, buildDiagnosisCsv, buildDiagnosisCsvFilename } from '../../../utils/diagnosisExport';
import { saveBlob } from '../../../utils/download';
import { normalizeImageUrl } from '../../../services/gardenService';
import ExportDiagnosisReportModal from './ExportDiagnosisReportModal';

export interface AIDiagnosisResultsProps {
  className?: string;
}

type TabKey = 'ALL' | 'COMPLETED' | 'FAILED' | 'FEEDBACK';

type Kpi = {
  label: string;
  value: string;
  icon: LucideIcon;
  iconCls: string;
  valueCls?: string;
  note: string;
  noteCls: string;
};

const PAGE_SIZE_OPTIONS = [10, 20, 50].map((n) => ({ value: n, label: String(n) }));

const confPct = (score: number | null | undefined): number | null => {
  if (score == null || Number.isNaN(score)) return null;
  return score > 1 ? score : score * 100;
};

const formatConfidence = (score: number | null | undefined): string => {
  const pct = confPct(score);
  return pct == null ? '—' : `${Math.round(pct)}%`;
};

const formatWhen = (iso: string | null): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('vi-VN');
};

const rowImageSrc = (row: AdminDiagnosisRow): string => {
  const extra = row as AdminDiagnosisRow & { original_image_url?: string | null };
  return normalizeImageUrl(
    row.originalImageUrl || row.thumbnailUrl || extra.original_image_url || '',
  );
};

function CaseThumb({ src, size = 48, className = '' }: { src: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        className={`shrink-0 rounded-lg bg-slate-100 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <img
      src={src}
      alt="Ảnh chẩn đoán"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-lg object-cover border border-slate-100 bg-slate-50 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export default function AIDiagnosisResults({ className = '' }: AIDiagnosisResultsProps) {
  const [rows, setRows] = useState<AdminDiagnosisRow[]>([]);
  const [pendingFeedback, setPendingFeedback] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const [tab, setTab] = useState<TabKey>('ALL');
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<'ALL' | AdminDiagnosisStatus>('ALL');
  const [confidence, setConfidence] = useState<'ALL' | 'LOW' | 'HIGH'>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<AdminDiagnosisRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, feedbackPage] = await Promise.all([
        fetchAllAdminDiagnoses(),
        fetchPendingFeedback(0, 1),
      ]);
      setRows(list);
      setPendingFeedback(feedbackPage.totalElements ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không tải được danh sách chẩn đoán.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const reportedWrong = useMemo(() => rows.filter((r) => r.userFeedback === false).length, [rows]);
  const lowConf = useMemo(
    () => rows.filter((r) => (confPct(r.confidenceScore) ?? 100) < 70).length,
    [rows],
  );
  const avgConf = useMemo(() => {
    const scores = rows.map((r) => confPct(r.confidenceScore)).filter((s): s is number => s != null);
    if (!scores.length) return null;
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  }, [rows]);

  const counts = useMemo<Record<TabKey, number>>(
    () => ({
      ALL: rows.length,
      COMPLETED: rows.filter((r) => r.diagnosisStatus === 'COMPLETED').length,
      FAILED: rows.filter((r) => r.diagnosisStatus === 'FAILED').length,
      FEEDBACK: reportedWrong,
    }),
    [rows, reportedWrong],
  );

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return rows.filter((r) => {
      if (tab === 'COMPLETED' && r.diagnosisStatus !== 'COMPLETED') return false;
      if (tab === 'FAILED' && r.diagnosisStatus !== 'FAILED') return false;
      if (tab === 'FEEDBACK' && r.userFeedback !== false) return false;
      if (status !== 'ALL' && r.diagnosisStatus !== status) return false;
      const pct = confPct(r.confidenceScore);
      if (confidence === 'LOW' && (pct == null || pct >= 70)) return false;
      if (confidence === 'HIGH' && (pct == null || pct < 70)) return false;
      if (
        q &&
        !`${r.id} ${r.userFullName ?? ''} ${r.userEmail ?? ''} ${r.diseaseName ?? ''} ${r.plantName ?? ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [rows, tab, keyword, status, confidence]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);

  const hasFilter = tab !== 'ALL' || keyword !== '' || status !== 'ALL' || confidence !== 'ALL';

  const resetFilters = () => {
    setTab('ALL');
    setKeyword('');
    setStatus('ALL');
    setConfidence('ALL');
    setPage(1);
  };

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const all = rows.length ? rows : await fetchAllAdminDiagnoses();
      if (all.length === 0) {
        notification.warning({
          message: 'Danh sách trống',
          description: 'Không có kết quả chẩn đoán nào để xuất.',
          placement: 'topRight',
        });
        return;
      }
      const csv = buildDiagnosisCsv(all);
      saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), buildDiagnosisCsvFilename());
      notification.success({
        message: 'Đã xuất CSV',
        placement: 'topRight',
        duration: 3,
      });
    } catch (e) {
      notification.error({
        message: 'Không xuất được file',
        description: e instanceof Error ? e.message : 'Vui lòng thử lại.',
        placement: 'topRight',
      });
    } finally {
      setExporting(false);
    }
  };

  const kpis: Kpi[] = [
    {
      label: 'Tổng ca chẩn đoán',
      value: loading ? '—' : rows.length.toLocaleString('vi-VN'),
      icon: ScanEye,
      iconCls: 'bg-emerald-50 text-emerald-600',
      note: 'Cùng bảng ai_diagnosis_history',
      noteCls: 'text-slate-500',
    },
    {
      label: 'Độ tin cậy trung bình',
      value: loading ? '—' : formatConfidence(avgConf),
      icon: Percent,
      iconCls: 'bg-sky-50 text-sky-600',
      valueCls: 'text-emerald-600',
      note: 'Trên toàn bộ ca đã tải',
      noteCls: 'text-slate-500',
    },
    {
      label: 'Độ tin cậy thấp',
      value: loading ? '—' : String(lowConf),
      icon: Clock,
      iconCls: 'bg-amber-50 text-amber-600',
      note: 'Dưới 70%',
      noteCls: 'text-slate-500',
    },
    {
      label: 'Người dùng báo sai',
      value: loading ? '—' : String(reportedWrong),
      icon: Flag,
      iconCls: 'bg-rose-50 text-rose-600',
      valueCls: 'text-rose-600',
      note: pendingFeedback ? `${pendingFeedback} phản hồi chờ thẩm định` : 'Từ trường userFeedback',
      noteCls: 'text-slate-500',
    },
  ];

  const columns: TableColumnsType<AdminDiagnosisRow> = [
    {
      title: 'Ca',
      key: 'case',
      render: (_, r) => (
          <div className="flex items-center gap-3">
            <CaseThumb src={rowImageSrc(r)} size={48} />
            <button type="button" className="text-left" onClick={() => setSelected(r)}>
              <span className="block font-medium text-slate-900 hover:text-emerald-700">#{r.id}</span>
              <span className="block text-xs text-slate-500">{formatWhen(r.createdAt)}</span>
            </button>
          </div>
        ),
    },
    {
      title: 'Người dùng',
      key: 'user',
      render: (_, r) => (
        <div>
          <span className="block font-medium text-slate-900">{r.userFullName || 'Khách'}</span>
          <span className="block text-xs text-slate-500">{r.userEmail || '—'}</span>
        </div>
      ),
    },
    {
      title: 'Kết quả AI',
      key: 'ai',
      render: (_, r) => (
        <div>
          <span className="block font-medium text-slate-900">{r.diseaseName || '—'}</span>
          <span className="block text-xs text-slate-500">{r.plantName || 'Chưa gán cây'}</span>
        </div>
      ),
    },
    {
      title: 'Độ tin cậy',
      key: 'conf',
      render: (_, r) => {
        const pct = confPct(r.confidenceScore);
        const ok = pct != null && pct >= 70;
        return (
          <span className={`font-semibold ${ok ? 'text-emerald-700' : 'text-rose-600'}`}>
            {formatConfidence(r.confidenceScore)}
          </span>
        );
      },
    },
    {
      title: 'Trạng thái',
      key: 'st',
      render: (_, r) => {
        const st = r.diagnosisStatus;
        const label = st ? DIAGNOSIS_STATUS_LABELS[st] : '—';
        const cls =
          st === 'COMPLETED'
            ? 'bg-emerald-50 text-emerald-600'
            : st === 'FAILED'
              ? 'bg-red-50 text-red-500'
              : 'bg-amber-50 text-amber-600';
        return (
          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>
            {label}
          </span>
        );
      },
    },
    {
      title: 'Phản hồi',
      key: 'fb',
      responsive: ['md'],
      render: (_, r) => {
        const label =
          r.userFeedback === true ? 'Đúng' : r.userFeedback === false ? 'Báo sai' : 'Chưa';
        const cls =
          r.userFeedback === true
            ? 'bg-emerald-50 text-emerald-600'
            : r.userFeedback === false
              ? 'bg-red-50 text-red-500'
              : 'bg-slate-100 text-slate-600';
        return (
          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>
            {label}
          </span>
        );
      },
    },
  ];

  return (
    <div className={className}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex w-fit items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold tracking-wider text-emerald-700 uppercase">
            <FileCheck2 className="mr-1 inline-block h-3.5 w-3.5" />
            Quản lý
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
            Kết quả chẩn đoán
          </h1>
          <p className="text-sm text-slate-600">
            Cùng các ca người dùng xem trên hồ sơ và tab chẩn đoán — một ca, một kết quả.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/ai-training"
            className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-600 shadow-xs transition-colors duration-200 hover:scale-101 hover:cursor-pointer hover:bg-emerald-200"
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>Huấn luyện AI</span>
          </Link>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-600 shadow-xs transition-colors duration-200 hover:scale-101 hover:cursor-pointer hover:bg-emerald-200"
            onClick={() => setReportOpen(true)}
          >
            <span>Xuất ZIP thẩm định</span>
          </button>
          <button
            type="button"
            disabled={exporting}
            className="flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors duration-200 hover:scale-101 hover:cursor-pointer hover:bg-emerald-700 disabled:opacity-60"
            onClick={() => void handleExport()}
          >
            {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            <span>{exporting ? 'Đang xuất…' : 'Xuất danh sách'}</span>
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
                <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${k.iconCls}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className={`text-3xl font-black ${k.valueCls ?? 'text-slate-900'}`}>{k.value}</div>
              {k.note && (
                <div className={`text-xs font-medium ${k.noteCls}`}>{k.note}</div>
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
        <ConfigProvider
          locale={viVN}
          theme={{
            token: { colorPrimary: '#059669', borderRadius: 10, fontFamily: 'inherit' },
            components: {
              Table: {
                headerBg: '#f0f8f4',
                headerColor: '#64748b',
                headerSplitColor: 'transparent',
                rowHoverBg: '#f8fafc',
                borderColor: '#eef2f0',
                cellPaddingBlock: 14,
                cellPaddingInline: 16,
              },
              Segmented: {
                trackBg: '#f1f5f9',
                itemSelectedBg: '#ffffff',
                itemSelectedColor: '#0f172a',
                itemColor: '#64748b',
              },
              Pagination: { itemActiveBg: '#059669', itemActiveColor: '#ffffff' },
            },
          }}
        >
          <Card
            variant="borderless"
            styles={{ body: { padding: 0 } }}
            className="overflow-hidden rounded-3xl border border-slate-200/80 shadow-sm"
          >
            <div className="border-b border-slate-100 px-4 py-3">
              <Segmented
                value={tab}
                onChange={(v) => {
                  setTab(v as TabKey);
                  setPage(1);
                }}
                options={[
                  { key: 'ALL', label: 'Tất cả' },
                  { key: 'COMPLETED', label: 'Hoàn tất' },
                  { key: 'FAILED', label: 'Thất bại' },
                  { key: 'FEEDBACK', label: 'Báo sai' },
                ].map((t) => ({
                  value: t.key,
                  label: (
                    <span className="flex items-center gap-2 px-1 py-0.5 text-sm">
                      {t.label}
                      <span
                        className={`rounded-md px-1.5 text-xs font-semibold tabular-nums ${
                          tab === t.key
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200/70 text-slate-500'
                        }`}
                      >
                        {counts[t.key as TabKey].toLocaleString('vi-VN')}
                      </span>
                    </span>
                  ),
                }))}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-3">
              <Input
                allowClear
                prefix={<SearchOutlined className="text-slate-400" />}
                placeholder="Tìm theo mã ca, người dùng, bệnh, cây"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
                className="min-w-0 flex-1 sm:max-w-sm"
              />
              <Select
                value={status}
                className="min-w-[180px]"
                onChange={(v) => {
                  setStatus(v);
                  setPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'Trạng thái: Tất cả' },
                  { value: 'COMPLETED', label: 'Hoàn tất' },
                  { value: 'PENDING', label: 'Đang xử lý' },
                  { value: 'FAILED', label: 'Thất bại' },
                ]}
              />
              <Select
                value={confidence}
                className="min-w-[180px]"
                onChange={(v) => {
                  setConfidence(v);
                  setPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'Độ tin cậy: Tất cả' },
                  { value: 'LOW', label: 'Dưới 70%' },
                  { value: 'HIGH', label: 'Từ 70%' },
                ]}
              />
              <Tooltip title="Xóa bộ lọc">
                <Button icon={<FilterOutlined />} onClick={resetFilters} disabled={!hasFilter} />
              </Tooltip>
            </div>

            <Table<AdminDiagnosisRow>
              rowKey="id"
              columns={columns}
              dataSource={pageRows}
              loading={loading}
              pagination={false}
              scroll={{ x: 800 }}
              locale={{ emptyText: 'Không tìm thấy ca chẩn đoán phù hợp' }}
              onRow={(r) => ({
                onClick: () => setSelected(r),
                className: selected?.id === r.id ? 'cursor-pointer' : 'cursor-pointer',
              })}
            />

            <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-slate-500">
                Hiển thị{' '}
                <b className="text-slate-700">
                  {total ? start + 1 : 0}–{start + pageRows.length}
                </b>{' '}
                trên <b className="text-slate-700">{total.toLocaleString('vi-VN')}</b> ca
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  Số dòng
                  <Select
                    size="middle"
                    value={pageSize}
                    options={PAGE_SIZE_OPTIONS}
                    onChange={(v) => {
                      setPageSize(v);
                      setPage(1);
                    }}
                    style={{ width: 80 }}
                  />
                </div>
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={total}
                  showSizeChanger={false}
                  onChange={(p) => setPage(p)}
                />
              </div>
            </div>
          </Card>
        </ConfigProvider>
      </div>

      <Modal
        open={selected != null}
        onCancel={() => setSelected(null)}
        width={720}
        centered
        destroyOnHidden
        title={
          <span className="text-lg font-semibold text-slate-900">
            Chi tiết ca {selected ? `#${selected.id}` : ''}
          </span>
        }
        footer={<Button onClick={() => setSelected(null)}>Đóng</Button>}
      >
        {selected && (
          <div className="space-y-5">
            {rowImageSrc(selected) ? (
              <img
                src={rowImageSrc(selected)}
                alt="Ảnh ca chẩn đoán"
                referrerPolicy="no-referrer"
                className="h-56 w-full rounded-2xl object-cover border border-slate-100 bg-slate-50"
              />
            ) : (
              <div className="h-40 rounded-2xl bg-slate-100" />
            )}
            <Descriptions
              column={1}
              size="small"
              styles={{ label: { width: 140, color: '#64748b' } }}
            >
              <Descriptions.Item label="Người dùng">
                {selected.userFullName || 'Khách'}
                {selected.userEmail ? (
                  <span className="ml-2 text-slate-500">{selected.userEmail}</span>
                ) : null}
              </Descriptions.Item>
              <Descriptions.Item label="Cây">{selected.plantName || 'Chưa gán'}</Descriptions.Item>
              <Descriptions.Item label="Bệnh">{selected.diseaseName || '—'}</Descriptions.Item>
              <Descriptions.Item label="Độ tin cậy">
                {formatConfidence(selected.confidenceScore)}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag
                  color={
                    selected.diagnosisStatus === 'COMPLETED'
                      ? 'green'
                      : selected.diagnosisStatus === 'FAILED'
                        ? 'red'
                        : 'gold'
                  }
                >
                  {selected.diagnosisStatus
                    ? DIAGNOSIS_STATUS_LABELS[selected.diagnosisStatus]
                    : '—'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Phản hồi">
                {selected.userFeedback === true
                  ? 'Đúng'
                  : selected.userFeedback === false
                    ? 'Báo sai'
                    : 'Chưa đánh giá'}
              </Descriptions.Item>
              <Descriptions.Item label="Thời điểm">{formatWhen(selected.createdAt)}</Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>

      <ExportDiagnosisReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}
