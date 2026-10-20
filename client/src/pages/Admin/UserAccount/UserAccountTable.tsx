/* eslint-disable react-hooks/purity */
import { useMemo, useState } from "react";
import type { Key } from "react";
import {
  Avatar,
  Button,
  Card,
  ConfigProvider,
  Input,
  Pagination,
  Segmented,
  Select,
  Space,
  Table,
  Tooltip,
} from "antd";
import type { TableColumnsType } from "antd";
import viVN from "antd/locale/vi_VN";
import {
  EditOutlined,
  FilterOutlined,
  LockOutlined,
  SafetyCertificateFilled,
  SearchOutlined,
  UnlockOutlined,
} from "@ant-design/icons";
import type { UserResponse } from "../../../types/auth";
import { EyeDashed, EyeIcon } from "lucide-react";

export type AccountRow = UserResponse & {
  lastActiveAt?: string; // ISO date
  diagnosisCount?: number;
  createdAt?: string; // ISO date
};

type Props = {
  accountList: AccountRow[];
  onToggleLock?: (user: AccountRow) => void;
  onEdit?: (user: AccountRow) => void;
  onView?: (user: AccountRow) => void;
};

type TabKey = "ALL" | "USER" | "ADMIN" | "LOCKED";
type StatusKey = "ACTIVE" | "LOCKED" | "SUSPENDED";

const TABS: { key: TabKey; label: string }[] = [
  { key: "ALL", label: "Tất cả" },
  { key: "USER", label: "Người dùng" },
  { key: "ADMIN", label: "Quản trị viên" },
  { key: "LOCKED", label: "Đã khóa" },
];

const STATUS_OPTIONS = [
  { value: "ALL", label: "Trạng thái: Tất cả" },
  { value: "ACTIVE", label: "Trạng thái: Hoạt động" },
  { value: "LOCKED", label: "Trạng thái: Đã khóa" },
  { value: "SUSPENDED", label: "Trạng thái: Tạm ngưng" },
];

const JOINED_OPTIONS = [
  { value: "ALL", label: "Tham gia: Mọi lúc" },
  { value: "7", label: "Tham gia: 7 ngày qua" },
  { value: "30", label: "Tham gia: 30 ngày qua" },
  { value: "365", label: "Tham gia: 1 năm qua" },
];

const PAGE_SIZE_OPTIONS = [10, 20, 50].map((n) => ({
  value: n,
  label: String(n),
}));

const AVATAR_COLORS = [
  "#059669",
  "#0ea5e9",
  "#8b5cf6",
  "#b45309",
  "#0d9488",
  "#4f46e5",
  "#0891b2",
  "#e11d48",
];

const STATUS_PILL: Record<
  StatusKey,
  { label: string; cls: string; dot?: string; icon?: boolean }
> = {
  ACTIVE: {
    label: "Hoạt động",
    cls: "bg-emerald-50 text-emerald-600",
    dot: "bg-emerald-500",
  },
  LOCKED: {
    label: "Đã khóa",
    cls: "bg-red-50 text-red-500",
    icon: true,
  },
  SUSPENDED: {
    label: "Tạm ngưng",
    cls: "bg-amber-50 text-amber-600",
    dot: "bg-amber-500",
  },
};

const DAY_MS = 24 * 60 * 60 * 1000;
const ONLINE_MS = 5 * 60 * 1000;

const isAdmin = (u: AccountRow) =>
  (u.role ?? "").toUpperCase().includes("ADMIN");

const statusKey = (u: AccountRow): StatusKey =>
  u.userStatus === "ACTIVE" || u.userStatus === "LOCKED"
    ? u.userStatus
    : "SUSPENDED";

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

const colorOf = (s: string) =>
  AVATAR_COLORS[
    [...s].reduce((acc, c) => acc + c.charCodeAt(0), 0) % AVATAR_COLORS.length
  ];

function timeAgo(iso?: string) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "Vừa xong";
  if (min < 60) return `${min} phút trước`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} giờ trước`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
}

const isOnline = (iso?: string) =>
  !!iso && Date.now() - new Date(iso).getTime() < ONLINE_MS;

export default function UserAccountTable({
  accountList,
  onToggleLock,
  onEdit,
  onView,
}: Props) {
  const [tab, setTab] = useState<TabKey>("ALL");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<"ALL" | StatusKey>("ALL");
  const [joined, setJoined] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedKeys, setSelectedKeys] = useState<Key[]>([]);

  const counts = useMemo<Record<TabKey, number>>(
    () => ({
      ALL: accountList.length,
      USER: accountList.filter((u) => !isAdmin(u)).length,
      ADMIN: accountList.filter(isAdmin).length,
      LOCKED: accountList.filter((u) => statusKey(u) === "LOCKED").length,
    }),
    [accountList],
  );

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const maxAge = joined === "ALL" ? Infinity : Number(joined) * DAY_MS;

    return accountList.filter((u) => {
      if (tab === "USER" && isAdmin(u)) return false;
      if (tab === "ADMIN" && !isAdmin(u)) return false;
      if (tab === "LOCKED" && statusKey(u) !== "LOCKED") return false;
      if (status !== "ALL" && statusKey(u) !== status) return false;
      if (
        maxAge !== Infinity &&
        u.createdAt &&
        Date.now() - new Date(u.createdAt).getTime() > maxAge
      )
        return false;
      if (q && !`${u.fullName} ${u.email} ${u.phone}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [accountList, tab, keyword, status, joined]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  const hasFilter =
    tab !== "ALL" || keyword !== "" || status !== "ALL" || joined !== "ALL";

  const resetFilters = () => {
    setTab("ALL");
    setKeyword("");
    setStatus("ALL");
    setJoined("ALL");
    setPage(1);
  };

  const columns: TableColumnsType<AccountRow> = [
    {
      title: "Người dùng",
      key: "user",
      render: (_, u) => (
        <div className="flex items-center gap-3">
          <Avatar
            size={36}
            src={u.avatar_url || undefined}
            style={{ backgroundColor: colorOf(u.fullName), flexShrink: 0 }}
          >
            {initials(u.fullName)}
          </Avatar>
          <button
            type="button"
            onClick={() => onView?.(u)}
            className="min-w-0 cursor-pointer text-left"
          >
            <span className="block truncate font-medium text-slate-900 hover:text-emerald-700">
              {u.fullName}
            </span>
            <span className="block truncate text-xs text-slate-500">
              {u.email}
            </span>
          </button>
        </div>
      ),
    },
    {
      title: "Vai trò",
      key: "role",
      responsive: ["md"],
      render: (_, u) =>
        isAdmin(u) ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600">
            <SafetyCertificateFilled className="text-[11px]" />
            Quản trị viên
          </span>
        ) : (
          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            Người dùng
          </span>
        ),
    },
    {
      title: "Hoạt động",
      key: "activity",
      responsive: ["md"],
      render: (_, u) => (
        <div className="whitespace-nowrap">
          <div className="flex items-center gap-2 text-slate-700">
            {isOnline(u.lastActiveAt) && (
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
            )}
            {isOnline(u.lastActiveAt)
              ? "Đang trực tuyến"
              : timeAgo(u.lastActiveAt)}
          </div>
          <div className="text-xs text-slate-400">
            {(u.diagnosisCount ?? 0).toLocaleString("vi-VN")} lượt chẩn đoán
          </div>
        </div>
      ),
    },
    {
      title: "Trạng thái",
      key: "status",
      render: (_, u) => {
        const meta = STATUS_PILL[statusKey(u)];
        return (
          <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${meta.cls}`}
          >
            {meta.icon ? (
              <LockOutlined className="text-[11px]" />
            ) : (
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
            )}
            {meta.label}
          </span>
        );
      },
    },
    {
      title: "Thao tác",
      key: "actions",
      align: "center",
      render: (_, u) => {
        const locked = statusKey(u) === "LOCKED";
        return (
          <Space size={4}>
            <Tooltip title={locked ? "Mở khóa" : "Khóa tài khoản"}>
              <Button
                type="text"
                size="small"
                icon={locked ? <UnlockOutlined /> : <LockOutlined />}
                onClick={() => onToggleLock?.(u)}
                className={
                  locked
                    ? "!text-emerald-600 hover:!bg-emerald-50"
                    : "!text-red-500 hover:!bg-red-50"
                }
              />
            </Tooltip>
            {/* XEM CHI TIẾT */}
            <Tooltip title="Xem chi tiết">
              <Button
                type="text"
                size="small"
                icon={<EyeIcon className="h-5 w-5" />}
                onClick={() => onView?.(u)}
                className="!text-amber-500 hover:!bg-amber-100"
              />
            </Tooltip>
            {/* CHỈNH SỬA */}

            <Tooltip title="Chỉnh sửa">
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                onClick={() => onEdit?.(u)}
                className="!text-slate-500 hover:!bg-slate-100"
              />
            </Tooltip>
          </Space>
        );
      },
    },
  ];

  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: "#059669",
          borderRadius: 10,
          fontFamily: "inherit",
        },
        components: {
          Table: {
            headerBg: "#f0f8f4",
            headerColor: "#64748b",
            headerSplitColor: "transparent",
            headerSortActiveBg: "#e6f4ec",
            rowHoverBg: "#f8fafc",
            rowSelectedBg: "#ecfdf5",
            rowSelectedHoverBg: "#d1fae5",
            borderColor: "#eef2f0",
            cellPaddingBlock: 14,
            cellPaddingInline: 16,
          },
          Segmented: {
            trackBg: "#f1f5f9",
            itemSelectedBg: "#ffffff",
            itemSelectedColor: "#0f172a",
            itemColor: "#64748b",
          },
          Pagination: {
            itemActiveBg: "#059669",
            itemActiveColor: "#ffffff",
          },
        },
      }}
    >
      <style>{`
        .acc-row-selected > td:first-child {
          box-shadow: inset 3px 0 0 0 #10b981;
        }
        .acc-row-selected:hover > td {
          background: #d1fae5 !important;
        }
      `}</style>

      <Card
        variant="borderless"
        styles={{ body: { padding: 0 } }}
        className="overflow-hidden rounded-3xl border border-slate-200/80 shadow-sm"
      >
        {/* Tabs */}
        <div className="border-b border-slate-100 px-4 py-3">
          <Segmented
            value={tab}
            onChange={(v) => {
              setTab(v as TabKey);
              setPage(1);
            }}
            options={TABS.map((t) => ({
              value: t.key,
              label: (
                <span className="flex items-center gap-2 px-1 py-0.5 text-sm">
                  {t.label}
                  <span
                    className={`rounded-md px-1.5 text-xs font-semibold tabular-nums transition-colors duration-300 ${
                      tab === t.key
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-200/70 text-slate-500"
                    }`}
                  >
                    {counts[t.key].toLocaleString("vi-VN")}
                  </span>
                </span>
              ),
            }))}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-3">
          <Input
            allowClear
            prefix={<SearchOutlined className="text-slate-400" />}
            placeholder="Tìm theo tên, email, số điện thoại"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            className="min-w-0 flex-1 sm:max-w-sm"
          />
          <Select
            value={status}
            options={STATUS_OPTIONS}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
            className="min-w-[180px]"
          />
          <Select
            value={joined}
            options={JOINED_OPTIONS}
            onChange={(v) => {
              setJoined(v);
              setPage(1);
            }}
            className="min-w-[180px]"
          />
          <Tooltip title="Xóa bộ lọc">
            <Button
              icon={<FilterOutlined />}
              onClick={resetFilters}
              disabled={!hasFilter}
            />
          </Tooltip>
        </div>

        {/* Table */}
        <Table<AccountRow>
          rowKey="email"
          columns={columns}
          dataSource={rows}
          pagination={false}
          scroll={{ x: 800 }}
          locale={{ emptyText: "Không tìm thấy tài khoản phù hợp" }}
          rowSelection={{
            selectedRowKeys: selectedKeys,
            onChange: (keys) => setSelectedKeys(keys),
            columnWidth: 56,
          }}
          onRow={(u) => ({
            className: selectedKeys.includes(u.email) ? "acc-row-selected" : "",
          })}
        />

        {/* Footer */}
        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-500">
            Hiển thị{" "}
            <b className="text-slate-700">
              {total ? start + 1 : 0}–{start + rows.length}
            </b>{" "}
            trên{" "}
            <b className="text-slate-700">{total.toLocaleString("vi-VN")}</b>{" "}
            tài khoản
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
  );
}
