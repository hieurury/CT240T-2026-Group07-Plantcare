import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  ConfigProvider,
  Input,
  Pagination,
  Segmented,
  Select,
  Table,
  Tooltip,
} from 'antd';
import type { TableColumnsType } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { FilterOutlined, SearchOutlined } from '@ant-design/icons';
import { CheckCircle2 } from 'lucide-react';
import type { AdminFeedbackRow } from '../../../services/aiFeedbackService';
import { normalizeImageUrl } from '../../../services/gardenService';
import VerifyFeedbackModal from './VerifyFeedbackModal';

export interface DatasetManagementProps {
  items?: AdminFeedbackRow[];
  loading?: boolean;
  activeTab?: 'datasets' | 'history';
  onTabChange?: (tab: 'datasets' | 'history') => void;
  onVerified?: () => void;
  className?: string;
}

type FeedbackFilter = 'ALL' | 'WRONG' | 'UNRATED';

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

export default function DatasetManagement({
  items = [],
  loading = false,
  activeTab = 'datasets',
  onTabChange,
  onVerified,
}: DatasetManagementProps) {
  const [keyword, setKeyword] = useState('');
  const [feedbackFilter, setFeedbackFilter] = useState<FeedbackFilter>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<AdminFeedbackRow | null>(null);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return items.filter((row) => {
      if (feedbackFilter === 'WRONG' && row.userFeedback !== false) return false;
      if (feedbackFilter === 'UNRATED' && row.userFeedback != null) return false;
      if (!q) return true;
      return [
        row.originalPredictedName,
        row.originalPredictedCode,
        row.userComment,
        row.diagnosisHistoryId != null ? String(row.diagnosisHistoryId) : '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [items, keyword, feedbackFilter]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  const columns: TableColumnsType<AdminFeedbackRow> = [
    {
      title: 'Ảnh',
      key: 'image',
      width: 72,
      render: (_, row) => {
        const img = normalizeImageUrl(row.imageUrl);
        return img ? (
          <img
            src={img}
            alt=""
            className="h-9 w-9 rounded-lg object-cover border border-slate-100"
          />
        ) : (
          <div className="h-9 w-9 rounded-lg bg-slate-100" />
        );
      },
    },
    {
      title: 'Ca',
      key: 'case',
      render: (_, row) => (
        <span className="font-medium text-slate-900">#{row.diagnosisHistoryId ?? '—'}</span>
      ),
    },
    {
      title: 'Nhãn AI',
      key: 'label',
      render: (_, row) => (
        <div>
          <span className="block font-medium text-slate-900">
            {row.originalPredictedName || '—'}
          </span>
          <span className="block text-xs text-slate-500">
            {formatConfidence(row.confidenceScore)}
          </span>
        </div>
      ),
    },
    {
      title: 'Ghi chú',
      key: 'comment',
      responsive: ['md'],
      ellipsis: true,
      render: (_, row) => <span className="text-slate-600">{row.userComment || '—'}</span>,
    },
    {
      title: 'Đánh giá',
      key: 'feedback',
      width: 128,
      render: (_, row) => {
        const isWrong = row.userFeedback === false;
        return (
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
              isWrong ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {isWrong ? 'Báo cáo sai' : 'Chưa đánh giá'}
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
    {
      title: 'Thao tác',
      key: 'action',
      align: 'left',
      width: 152,
      render: (_, row) => (
        <Button
          type="primary"
          size="small"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          onClick={() => setSelected(row)}
        >
          Thẩm định
        </Button>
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
        },
        components: {
          Table: {
            headerBg: '#f0f8f4',
            headerColor: '#64748b',
            headerSplitColor: 'transparent',
            headerSortActiveBg: '#e6f4ec',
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
                label: (
                  <span className="flex items-center gap-2 px-1 py-0.5 text-sm">
                    Hàng đợi thẩm định
                    <span
                      className={`rounded-md px-1.5 text-xs font-semibold tabular-nums ${
                        activeTab === 'datasets'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200/70 text-slate-500'
                      }`}
                    >
                      {items.length.toLocaleString('vi-VN')}
                    </span>
                  </span>
                ),
              },
              {
                value: 'history',
                label: (
                  <span className="flex items-center gap-2 px-1 py-0.5 text-sm">
                    Ca nguồn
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
            placeholder="Tìm theo mã ca, nhãn bệnh, ghi chú"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            className="min-w-0 flex-1 sm:max-w-sm"
          />
          <Select<FeedbackFilter>
            value={feedbackFilter}
            onChange={(v) => {
              setFeedbackFilter(v);
              setPage(1);
            }}
            style={{ width: 170 }}
            options={[
              { value: 'ALL', label: 'Tất cả đánh giá' },
              { value: 'WRONG', label: 'Báo cáo sai' },
              { value: 'UNRATED', label: 'Chưa đánh giá' },
            ]}
          />
          <Tooltip title="Xóa bộ lọc">
            <Button
              icon={<FilterOutlined />}
              onClick={() => {
                setKeyword('');
                setFeedbackFilter('ALL');
                setPage(1);
              }}
              disabled={!keyword && feedbackFilter === 'ALL'}
            />
          </Tooltip>
        </div>

        <Table<AdminFeedbackRow>
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={false}
          scroll={{ x: 800 }}
          locale={{ emptyText: 'Chưa có phản hồi báo sai chờ thẩm định' }}
        />

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-500">
            Hiển thị{' '}
            <b className="text-slate-700">
              {total ? start + 1 : 0}–{start + rows.length}
            </b>{' '}
            trên <b className="text-slate-700">{total.toLocaleString('vi-VN')}</b> phản hồi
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
              total={total}
              showSizeChanger={false}
              onChange={(p) => setPage(p)}
            />
          </div>
        </div>
      </Card>

      <VerifyFeedbackModal
        item={selected}
        onClose={() => setSelected(null)}
        onVerified={() => onVerified?.()}
      />
    </ConfigProvider>
  );
}
