import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Button,
  Form,
  Input,
  Modal,
  message,
  Segmented,
  Select,
  Space,
  Upload,
} from "antd";
import type { UploadFile, UploadProps } from "antd";
import {
  IdcardOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { AccountRow } from "./UserAccountTable";
import { useAuth } from "../../../store";

type RoleKey = "ROLE_USER" | "ROLE_ADMIN";
type StatusKey = "ACTIVE" | "LOCKED" | "SUSPENDED";

type FormValues = {
  fullName: string;
  phone: string;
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

const API_URL = "http://localhost:8081/api/admin/users";

const ROLE_OPTIONS = [
  { value: "ROLE_USER", label: "Người dùng" },
  { value: "ROLE_ADMIN", label: "Quản trị viên" },
];

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Hoạt động" },
  { value: "LOCKED", label: "Đã khóa" },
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
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_MB = 5;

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
  const { token } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const busy = saving || submitting;

  // Ảnh đại diện: danh sách file của Upload (ảnh hiện tại hoặc ảnh mới)
  const [avatarList, setAvatarList] = useState<UploadFile[]>(
    user.avatar_url
      ? [
          {
            uid: "current",
            name: "avatar",
            status: "done",
            url: user.avatar_url,
          },
        ]
      : [],
  );

  const newFile = avatarList.find((f) => f.originFileObj)?.originFileObj as
    | File
    | undefined;
  // Có ảnh cũ nhưng người dùng đã xóa hết → báo backend xóa ảnh
  const removeAvatar = avatarList.length === 0 && !!user.avatar_url;

  // Preview ảnh mới để hiển thị ở phần đầu modal
  const previewUrl = useMemo(
    () => (newFile ? URL.createObjectURL(newFile) : undefined),
    [newFile],
  );
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const initial: FormValues = {
    fullName: user.fullName,
    phone: user.phone ?? "",
    role: isAdmin(user) ? "ROLE_ADMIN" : "ROLE_USER",
    userStatus: statusKey(user),
  };

  const values = Form.useWatch([], form);
  const liveName = Form.useWatch("fullName", form) ?? user.fullName;
  const liveStatus = Form.useWatch("userStatus", form) ?? initial.userStatus;

  const avatarChanged = !!newFile || removeAvatar;
  const formChanged =
    !!values &&
    (Object.keys(initial) as (keyof FormValues)[]).some(
      (k) => values[k] !== initial[k],
    );
  const dirty = formChanged || avatarChanged;

  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      message.error("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP");
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > MAX_AVATAR_MB) {
      message.error(`Ảnh tối đa ${MAX_AVATAR_MB} MB`);
      return Upload.LIST_IGNORE;
    }
    // Trả về false để không tự upload, file được gửi cùng form khi lưu
    return false;
  };

  const handleFinish = async (v: FormValues) => {
    setSubmitting(true);
    try {
      // Gửi multipart với các trường phẳng, khớp với Swagger
      const formData = new FormData();
      formData.append("fullName", v.fullName.trim());
      formData.append("email", user.email);
      formData.append("phone", v.phone.trim());
      formData.append("role", v.role);
      formData.append("userStatus", v.userStatus);

      if (newFile) {
        // Có ảnh mới: gửi file
        formData.append("avatar_url", newFile);
      } else if (removeAvatar) {
        // Xóa ảnh: gửi part rỗng (tương đương "Send empty value" trên Swagger)
        formData.append(
          "avatar_url",
          new File([], "", { type: "application/octet-stream" }),
        );
      }
      // Không có thay đổi ảnh: không gửi part avatar_url

      // Không đặt Content-Type thủ công để trình duyệt tự thêm boundary
      const res = await fetch(API_URL, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        message.error(text || "Cập nhật tài khoản thất bại");
        return;
      }

      const updated: AccountRow = { ...user, ...(await res.json()) };
      message.success("Đã cập nhật tài khoản");
      await onSave(updated);
    } catch (err) {
      console.error(err);
      message.error("Không thể kết nối tới máy chủ");
    } finally {
      setSubmitting(false);
    }
  };

  const headerAvatarSrc =
    previewUrl ?? (removeAvatar ? undefined : user.avatar_url || undefined);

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
          src={headerAvatarSrc}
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

      {/* Ảnh đại diện */}
      <div className={sectionTitle}>Ảnh đại diện</div>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
        <Upload
          listType="picture-circle"
          accept={ACCEPTED_TYPES.join(",")}
          maxCount={1}
          fileList={avatarList}
          beforeUpload={beforeUpload}
          onChange={({ fileList }) => setAvatarList(fileList.slice(-1))}
          onRemove={() => setAvatarList([])}
          disabled={busy}
        >
          {avatarList.length >= 1 ? null : (
            <div className="text-xs text-slate-500">Tải ảnh</div>
          )}
        </Upload>
        <div className="text-xs leading-5 text-slate-500">
          JPG, PNG hoặc WEBP, tối đa {MAX_AVATAR_MB} MB.
          <br />
          Ảnh sẽ được lưu trữ an toàn trên hệ thống khi bạn lưu thay đổi.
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
      </div>

      {/* Phân quyền */}
      <div className={`${sectionTitle} mt-2`}>Phân quyền & trạng thái</div>
      <div className="grid gap-x-4 md:grid-cols-2">
        <Form.Item name="role" label="Vai trò">
          <Select options={ROLE_OPTIONS} suffixIcon={<IdcardOutlined />} />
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
          <Button onClick={onCancel} disabled={busy}>
            Hủy
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={busy}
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
