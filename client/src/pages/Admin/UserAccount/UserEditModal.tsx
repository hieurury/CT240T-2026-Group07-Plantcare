import { useState } from "react";
import type { Key } from "react";
import {
  Avatar,
  Button,
  Form,
  Input,
  Modal,
  Segmented,
  Select,
  Space,
} from "antd";
import {
  IdcardOutlined,
  LinkOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { AccountRow } from "./UserAccountTable";

type RoleKey = "USER" | "ADMIN";
type StatusKey = "ACTIVE" | "LOCKED" | "SUSPENDED";

type FormValues = {
  fullName: string;
  phone: string;
  avatar_url: string;
  role: RoleKey;
  userStatus: StatusKey;
};

type Props = {
  open: boolean;
  user: AccountRow | null;
  saving?: boolean;
  onCancel: () => void;
  onSave: (user: AccountRow) => void | Promise<void>;
};

const ROLE_OPTIONS = [
  { value: "USER", label: "Người dùng" },
  { value: "ADMIN", label: "Quản trị viên" },
];

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Hoạt động" },
  { value: "LOCKED", label: "Đã khóa" },
  { value: "SUSPENDED", label: "Tạm ngưng" },
];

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

const PHONE_REGEX = /^(0|\+84)\d{9}$/;
const URL_REGEX = /^https?:\/\/\S+$/;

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

const sectionTitle =
  "mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400";

export default function UserEditModal({
  open,
  user,
  saving = false,
  onCancel,
  onSave,
}: Props) {
  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      width={640}
      centered
      destroyOnHidden
      title={
        <div className="text-lg font-semibold text-slate-900">
          Chỉnh sửa tài khoản
        </div>
      }
    >
      {user && (
        <EditForm
          key={user.email}
          user={user}
          saving={saving}
          onCancel={onCancel}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function EditForm({
  user,
  saving,
  onCancel,
  onSave,
}: {
  user: AccountRow;
  saving: boolean;
  onCancel: () => void;
  onSave: (user: AccountRow) => void | Promise<void>;
}) {
  const [form] = Form.useForm<FormValues>();

  const initial: FormValues = {
    fullName: user.fullName,
    phone: user.phone ?? "",
    avatar_url: user.avatar_url ?? "",
    role: isAdmin(user) ? "ADMIN" : "USER",
    userStatus: statusKey(user),
  };

  const values = Form.useWatch([], form);
  const liveName = Form.useWatch("fullName", form) ?? user.fullName;
  const liveAvatar = Form.useWatch("avatar_url", form);
  const liveStatus = Form.useWatch("userStatus", form) ?? initial.userStatus;

  const dirty =
    !!values &&
    (Object.keys(initial) as (keyof FormValues)[]).some(
      (k) => values[k] !== initial[k],
    );

  const handleFinish = async (v: FormValues) => {
    await onSave({
      ...user,
      fullName: v.fullName.trim(),
      phone: v.phone.trim(),
      avatar_url: v.avatar_url.trim(),
      role: v.role,
      userStatus: v.userStatus,
    });
  };

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={initial}
      requiredMark={false}
      onFinish={handleFinish}
    >
      {/* Xem trước */}
      <div className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-white p-4 ring-1 ring-emerald-100">
        <Avatar
          size={64}
          src={liveAvatar || undefined}
          style={{ backgroundColor: colorOf(user.fullName), flexShrink: 0 }}
        >
          {initials(liveName)}
        </Avatar>
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-slate-900">
            {liveName}
          </div>
          <div className="truncate text-sm text-slate-500">{user.email}</div>
          <div
            className={`mt-1 inline-flex items-center gap-1.5 text-xs font-medium ${
              liveStatus === "ACTIVE"
                ? "text-emerald-600"
                : liveStatus === "LOCKED"
                  ? "text-red-500"
                  : "text-amber-600"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                liveStatus === "ACTIVE"
                  ? "bg-emerald-500"
                  : liveStatus === "LOCKED"
                    ? "bg-red-500"
                    : "bg-amber-500"
              }`}
            />
            {STATUS_OPTIONS.find((s) => s.value === liveStatus)?.label}
          </div>
        </div>
      </div>

      {/* Thông tin cá nhân */}
      <div className={sectionTitle}>Thông tin cá nhân</div>
      <div className="grid gap-x-4 md:grid-cols-2">
        <Form.Item
          name="fullName"
          label="Họ và tên"
          rules={[
            { required: true, message: "Vui lòng nhập họ và tên" },
            { whitespace: true, message: "Họ và tên không hợp lệ" },
            { max: 100, message: "Tối đa 100 ký tự" },
          ]}
        >
          <Input
            prefix={<UserOutlined className="text-slate-400" />}
            placeholder="Nguyễn Văn A"
          />
        </Form.Item>

        <Form.Item label="Email" extra="Email không thể thay đổi">
          <Input
            disabled
            value={user.email}
            prefix={<MailOutlined className="text-slate-400" />}
          />
        </Form.Item>

        <Form.Item
          name="phone"
          label="Số điện thoại"
          rules={[
            { required: true, message: "Vui lòng nhập số điện thoại" },
            {
              pattern: PHONE_REGEX,
              message: "Số điện thoại không đúng định dạng (VD: 0912345678)",
            },
          ]}
        >
          <Input
            prefix={<PhoneOutlined className="text-slate-400" />}
            placeholder="0912345678"
          />
        </Form.Item>

        <Form.Item
          name="avatar_url"
          label="Ảnh đại diện (URL)"
          rules={[
            {
              validator: (_, value: string) =>
                !value || URL_REGEX.test(value)
                  ? Promise.resolve()
                  : Promise.reject(
                      new Error("URL phải bắt đầu bằng http hoặc https"),
                    ),
            },
          ]}
        >
          <Input
            prefix={<LinkOutlined className="text-slate-400" />}
            placeholder="https://..."
            allowClear
          />
        </Form.Item>
      </div>

      {/* Phân quyền */}
      <div className={`${sectionTitle} mt-2`}>Phân quyền & trạng thái</div>
      <div className="grid gap-x-4 md:grid-cols-2">
        <Form.Item name="role" label="Vai trò">
          <Select options={ROLE_OPTIONS} prefix={<IdcardOutlined />} />
        </Form.Item>

        <Form.Item name="userStatus" label="Trạng thái">
          <Segmented block options={STATUS_OPTIONS} />
        </Form.Item>
      </div>

      {/* Chân modal */}
      <div className="mt-2 flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <span
          className={`text-xs ${dirty ? "font-medium text-amber-600" : "text-slate-400"}`}
        >
          {dirty ? "Có thay đổi chưa lưu" : "Chưa có thay đổi"}
        </span>
        <Space className="justify-end">
          <Button onClick={onCancel} disabled={saving}>
            Hủy
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={saving}
            disabled={!dirty}
            className="!bg-emerald-600 hover:!bg-emerald-700"
          >
            Lưu thay đổi
          </Button>
        </Space>
      </div>
    </Form>
  );
}
