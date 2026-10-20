import {
  Avatar,
  Button,
  Descriptions,
  Modal,
  Space,
  Statistic,
  Tag,
} from "antd";
import {
  EditOutlined,
  LockOutlined,
  MailOutlined,
  SafetyCertificateFilled,
  UnlockOutlined,
} from "@ant-design/icons";
import type { AccountRow } from "./UserAccountTable";

type Props = {
  open: boolean;
  user: AccountRow | null;
  onClose: () => void;
  onEdit?: (user: AccountRow) => void;
  onToggleLock?: (user: AccountRow) => void;
};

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

const DAY_MS = 24 * 60 * 60 * 1000;

const isAdmin = (u: AccountRow) =>
  (u.role ?? "").toUpperCase().includes("ADMIN");

const statusKey = (u: AccountRow) =>
  u.userStatus === "ACTIVE" || u.userStatus === "LOCKED"
    ? u.userStatus
    : "SUSPENDED";

const STATUS_TAG: Record<string, { label: string; color: string }> = {
  ACTIVE: { label: "Hoạt động", color: "green" },
  LOCKED: { label: "Đã khóa", color: "red" },
  SUSPENDED: { label: "Tạm ngưng", color: "orange" },
};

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

function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function timeAgo(iso?: string) {
  if (!iso) return "—";
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (min < 1) return "Vừa xong";
  if (min < 60) return `${min} phút trước`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} giờ trước`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
}

function daysSince(iso?: string) {
  if (!iso) return "—";
  return `${Math.floor((Date.now() - new Date(iso).getTime()) / DAY_MS)} ngày`;
}

export default function UserAccountDetail({
  open,
  user,
  onClose,
  onEdit,
  onToggleLock,
}: Props) {
  const locked = user ? statusKey(user) === "LOCKED" : false;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={720}
      centered
      destroyOnHidden
      title={
        <span className="text-lg font-semibold text-slate-900">
          Chi tiết tài khoản
        </span>
      }
      footer={
        user ? (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button onClick={onClose}>Đóng</Button>
            <Button
              danger={!locked}
              icon={locked ? <UnlockOutlined /> : <LockOutlined />}
              onClick={() => onToggleLock?.(user)}
              className={locked ? "!border-emerald-600 !text-emerald-600" : ""}
            >
              {locked ? "Mở khóa" : "Khóa tài khoản"}
            </Button>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => onEdit?.(user)}
              className="!bg-emerald-600 hover:!bg-emerald-700"
            >
              Chỉnh sửa
            </Button>
          </div>
        ) : null
      }
    >
      {user && (
        <div className="space-y-6">
          {/* Đầu trang: ảnh đại diện, tên, thẻ */}
          <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-white p-4 ring-1 ring-emerald-100">
            <Avatar
              size={72}
              src={user.avatar_url || undefined}
              style={{ backgroundColor: colorOf(user.fullName), flexShrink: 0 }}
            >
              {initials(user.fullName)}
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate text-lg font-semibold text-slate-900">
                {user.fullName}
              </div>
              <div className="flex items-center gap-1.5 truncate text-sm text-slate-500">
                <MailOutlined className="text-xs" />
                {user.email}
              </div>
              <Space size={6} wrap className="mt-2">
                {isAdmin(user) ? (
                  <Tag color="purple" icon={<SafetyCertificateFilled />}>
                    Quản trị viên
                  </Tag>
                ) : (
                  <Tag>Người dùng</Tag>
                )}
                <Tag color={STATUS_TAG[statusKey(user)].color}>
                  {STATUS_TAG[statusKey(user)].label}
                </Tag>
              </Space>
            </div>
          </div>

          {/* Số liệu */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 p-4">
              <Statistic
                title="Lượt chẩn đoán"
                value={user.diagnosisCount ?? 0}
                valueStyle={{ color: "#059669", fontWeight: 600 }}
              />
            </div>
            <div className="rounded-2xl border border-slate-200/80 p-4">
              <Statistic
                title="Đã tham gia"
                value={daysSince(user.createdAt)}
                valueStyle={{ fontWeight: 600 }}
              />
            </div>
            <div className="rounded-2xl border border-slate-200/80 p-4">
              <Statistic
                title="Hoạt động gần nhất"
                value={timeAgo(user.lastActiveAt)}
                valueStyle={{ fontSize: 16, fontWeight: 600 }}
              />
            </div>
          </div>

          {/* Thông tin chi tiết */}
          <Descriptions
            bordered
            size="small"
            column={{ xs: 1, md: 2 }}
            labelStyle={{ width: 170, color: "#64748b" }}
            items={[
              {
                key: "phone",
                label: "Số điện thoại",
                children: user.phone || "—",
              },
              { key: "email", label: "Email", children: user.email },
              {
                key: "role",
                label: "Vai trò",
                children: isAdmin(user) ? "Quản trị viên" : "Người dùng",
              },
              {
                key: "status",
                label: "Trạng thái",
                children: STATUS_TAG[statusKey(user)].label,
              },
              {
                key: "createdAt",
                label: "Ngày tham gia",
                children: formatDate(user.createdAt),
              },
              {
                key: "lastActiveAt",
                label: "Hoạt động lần cuối",
                children: formatDate(user.lastActiveAt),
              },
              {
                key: "avatar",
                label: "Ảnh đại diện",
                span: 2,
                children: user.avatar_url ? (
                  <a
                    href={user.avatar_url}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-emerald-600 hover:underline"
                  >
                    {user.avatar_url}
                  </a>
                ) : (
                  "Chưa cập nhật"
                ),
              },
            ]}
          />
        </div>
      )}
    </Modal>
  );
}
