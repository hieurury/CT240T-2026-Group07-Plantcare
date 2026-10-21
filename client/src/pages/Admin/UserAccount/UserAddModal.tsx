import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Button,
  Form,
  Input,
  Modal,
  Segmented,
  Select,
  Space,
  Upload,
  message,
} from "antd";
import type { UploadFile, UploadProps } from "antd";
import {
  IdcardOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  UserAddOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { AccountRow } from "./UserAccountTable";
import { useAuth } from "../../../store";

type RoleKey = "ROLE_USER" | "ROLE_ADMIN";
type StatusKey = "ACTIVE" | "LOCKED" | "SUSPENDED";

type FormValues = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: RoleKey;
  userStatus: StatusKey;
};

type Props = {
  open: boolean;
  onCancel: () => void;
  onCreated: (user: AccountRow) => void;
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
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_MB = 5;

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

export default function UserAddModal({ open, onCancel, onCreated }: Props) {
  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      width={640}
      centered
      destroyOnHidden
      title={
        <div className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <UserAddOutlined className="text-emerald-600" />
          Thêm người dùng
        </div>
      }
    >
      <AddForm onCancel={onCancel} onCreated={onCreated} />
    </Modal>
  );
}

function AddForm({
  onCancel,
  onCreated,
}: {
  onCancel: () => void;
  onCreated: (user: AccountRow) => void;
}) {
  const [form] = Form.useForm<FormValues>();
  const { token } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const initial: FormValues = {
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "ROLE_USER",
    userStatus: "ACTIVE",
  };

  const [avatarList, setAvatarList] = useState<UploadFile[]>([]);
  const newFile = avatarList.find((f) => f.originFileObj)?.originFileObj as
    | File
    | undefined;

  // Preview ảnh đại diện
  const previewUrl = useMemo(
    () => (newFile ? URL.createObjectURL(newFile) : undefined),
    [newFile],
  );
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const liveName = Form.useWatch("fullName", form) ?? "";
  const liveEmail = Form.useWatch("email", form) ?? "";
  const liveStatus = Form.useWatch("userStatus", form) ?? "ACTIVE";

  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      message.error("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP");
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > MAX_AVATAR_MB) {
      message.error(`Ảnh tối đa ${MAX_AVATAR_MB} MB`);
      return Upload.LIST_IGNORE;
    }
    // Không tự upload, file được gửi cùng form khi bấm Tạo
    return false;
  };

  const handleFinish = async (v: FormValues) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("fullName", v.fullName.trim());
      formData.append("email", v.email.trim());
      formData.append("phone", v.phone.trim());
      formData.append("password", v.password);
      formData.append("role", v.role);
      formData.append("userStatus", v.userStatus);
      if (newFile) formData.append("avatar_url", newFile);

      // Không đặt Content-Type thủ công để trình duyệt tự thêm boundary
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      console.log("Tạo người dùng:", formData);

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        message.error(text || "Tạo người dùng thất bại");
        return;
      }

      const created = (await res.json()) as AccountRow;
      message.success("Đã thêm người dùng mới");
      onCreated(created);
      onCancel();
    } catch (err) {
      console.error(err);
      message.error("Không thể kết nối tới máy chủ");
    } finally {
      setSubmitting(false);
    }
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
          src={previewUrl}
          style={{ backgroundColor: colorOf(liveName || "?"), flexShrink: 0 }}
        >
          {initials(liveName) || "?"}
        </Avatar>
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-slate-900">
            {liveName || "Người dùng mới"}
          </div>
          <div className="truncate text-sm text-slate-500">
            {liveEmail || "Chưa có email"}
          </div>
          <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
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
          disabled={submitting}
        >
          {avatarList.length >= 1 ? null : (
            <div className="text-xs text-slate-500">Tải ảnh</div>
          )}
        </Upload>
        <div className="text-xs leading-5 text-slate-500">
          Không bắt buộc. JPG, PNG hoặc WEBP, tối đa {MAX_AVATAR_MB} MB.
        </div>
      </div>

      {/* Thông tin tài khoản */}
      <div className={sectionTitle}>Thông tin tài khoản</div>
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

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Vui lòng nhập email" },
            {
              pattern: EMAIL_REGEX,
              message: "Email không đúng định dạng",
            },
          ]}
        >
          <Input
            prefix={<MailOutlined className="text-slate-400" />}
            placeholder="ten@example.com"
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
          name="password"
          label="Mật khẩu"
          rules={[
            { required: true, message: "Vui lòng nhập mật khẩu" },
            { min: 6, message: "Mật khẩu tối thiểu 6 ký tự" },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined className="text-slate-400" />}
            placeholder="Tối thiểu 6 ký tự"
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
      <div className="mt-2 flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-end">
        <Space className="justify-end">
          <Button onClick={onCancel} disabled={submitting}>
            Hủy
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            className="!bg-emerald-600 hover:!bg-emerald-700"
          >
            Tạo người dùng
          </Button>
        </Space>
      </div>
    </Form>
  );
}
