import { useMemo, useState } from 'react';
import { Card, ConfigProvider, Input, Pagination, Segmented, Table } from 'antd';
import type { TableColumnsType } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { SearchOutlined } from '@ant-design/icons';
import type { AdminDiagnosisRow } from '../../../types/adminDiagnosis';

export interface TrainingHistoryProps {
  diagnoses?: AdminDiagnosisRow[];
  total?: number;
  loading?: boolean;
  activeTab?: 'datasets' | 'history';
  onTabChange?: (tab: 'datasets' | 'history') => void;
  className?: string;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50].map((n) => ({ value: n, label: String(n) }));

const formatWhen = (iso?: string | null): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('vi-VN');
};

const formatConfidence = (score: number | null | undefined): string => {
  if (score == null || Number.isNaN(score)) return '—';
  const pct = score > 1 ? score : score * 100;
  return `${Math.round(pct)}%`;
};

export default function TrainingHistory({
  diagnoses = [],
  total = 0,
  loading = false,
  activeTab = 'history',
  onTabChange,
}: TrainingHistoryProps) {
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return diagnoses;
    return diagnoses.filter((row) =>
      [row.userFullName, row.plantName, row.diseaseName, String(row.id)]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [diagnoses, keyword]);

  const shown = filtered.length;
  const totalPages = Math.max(1, Math.ceil(shown / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  const columns: TableColumnsType<AdminDiagnosisRow> = [
    {
      title: 'Ca',
      key: 'id',
      render: (_, row) => <span className="font-medium text-slate-900">#{row.id}</span>,
    },
    {
      title: 'Người dùng',
      key: 'user',
      render: (_, row) => (
        <div>
          <span className="block font-medium text-slate-900">{row.userFullName || 'Khách'}</span>
          <span className="block text-xs text-slate-500">{row.userEmail || '—'}</span>
        </div>
      ),
    },
    {
      title: 'Cây',
      key: 'plant',
      responsive: ['md'],
      render: (_, row) => <span className="text-slate-600">{row.plantName || 'Chưa gán'}</span>,
    },
    {
      title: 'Bệnh',
      key: 'disease',
      render: (_, row) => <span className="font-medium text-slate-800">{row.diseaseName || '—'}</span>,
    },
    {
      title: 'Tin cậy',
      key: 'conf',
      align: 'right',
      render: (_, row) => (
        <span className="font-semibold text-emerald-700">{formatConfidence(row.confidenceScore)}</span>
      ),
    },
    {
      title: 'Phản hồi',
      key: 'fb',
      render: (_, row) => {
        const label =
          row.userFeedback === true ? 'Đúng' : row.userFeedback === false ? 'Báo sai' : 'Chưa';
        const cls =
          row.userFeedback === true
            ? 'bg-emerald-50 text-emerald-600'
            : row.userFeedback === false
              ? 'bg-red-50 text-red-500'
              : 'bg-slate-100 text-slate-600';
        return (
          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>
            {label}
          </span>
        );
      },
    },
    {
      title: 'Thời điểm',
      key: 'when',
      responsive: ['md'],
      render: (_, row) => (
        <span className="whitespace-nowrap text-slate-500">{formatWhen(row.createdAt)}</span>
      ),
    },
  ];

  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#059669',
          borderRadius: 10,
          fontFamily: 'inherit',
          fontSize: 14,
        },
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
          Pagination: {
            itemActiveBg: '#059669',
            itemActiveColor: '#ffffff',
          },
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
            value={activeTab}
            onChange={(v) => onTabChange?.(v as 'datasets' | 'history')}
            options={[
              {
                value: 'datasets',
                label: <span className="flex items-center gap-2 px-1 py-0.5 text-sm">Hàng đợi thẩm định</span>,
              },
              {
                value: 'history',
                label: (
                  <span className="flex items-center gap-2 px-1 py-0.5 text-sm">
                    Ca nguồn
                    <span className="rounded-md bg-emerald-100 px-1.5 text-xs font-semibold tabular-nums text-emerald-700">
                      {total.toLocaleString('vi-VN')}
                    </span>
                  </span>
                ),
              },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-3">
          <Input
            allowClear
            prefix={<SearchOutlined className="text-slate-400" />}
            placeholder="Tìm theo ca, người dùng, cây, bệnh"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            className="min-w-0 flex-1 sm:max-w-sm"
          />
        </div>

        <Table<AdminDiagnosisRow>
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={false}
          scroll={{ x: 800 }}
          locale={{ emptyText: 'Chưa có ca chẩn đoán' }}
        />

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-500">
            Hiển thị{' '}
            <b className="text-slate-700">
              {shown ? start + 1 : 0}–{start + rows.length}
            </b>{' '}
            trên <b className="text-slate-700">{shown.toLocaleString('vi-VN')}</b> ca (tổng hệ thống{' '}
            {total.toLocaleString('vi-VN')})
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              Số dòng
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700"
              >
                {PAGE_SIZE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={shown}
              showSizeChanger={false}
              onChange={(p) => setPage(p)}
            />
          </div>
        </div>
      </Card>
    </ConfigProvider>
  );
}
