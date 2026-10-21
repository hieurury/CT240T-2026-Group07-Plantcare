import { useMemo, useState } from "react";
import {
  AutoComplete,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Space,
  Upload,
  message,
} from "antd";
import type { UploadFile, UploadProps } from "antd";
import { Leaf } from "../../../components/ui/Icons";
import { useAuth } from "../../../store";
import type { PlantCategoryResponse } from "../../../types/garden";

interface PlantCategoryEditProps {
  plantCategory: PlantCategoryResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (category: PlantCategoryResponse) => void;
}

type FormValues = {
  commonName: string;
  scienificName: string;
  description: string;
  lightRequirement: string;
  wateringIntervalDay: number;
  soilType: string;
};

const API_URL = "http://localhost:8081/api/plant-types";

const LIGHT_OPTIONS = [
  { value: "Nắng đầy" },
  { value: "Bán râm" },
  { value: "Râm mát" },
  { value: "Bóng râm" },
];

const SOIL_OPTIONS = [
  { value: "Đất phù sa" },
  { value: "Đất đỏ bazan" },
  { value: "Đất cát" },
  { value: "Đất thịt" },
  { value: "Đất sét" },
];

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_MB = 5;

const sectionTitle =
  "mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400";

export default function PlantCategoryEdit({
  plantCategory,
  isOpen,
  onClose,
  onSaved,
}: PlantCategoryEditProps) {
  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      width={720}
      centered
      destroyOnHidden
      title={
        <div className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Leaf className="h-5 w-5 text-emerald-600" />
          Chỉnh sửa loại cây
        </div>
      }
      styles={{
        body: { maxHeight: "70vh", overflowY: "auto", paddingRight: 8 },
      }}
      footer={null}
    >
      {plantCategory && (
        <EditForm
          key={plantCategory.id}
          category={plantCategory}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </Modal>
  );
}

function EditForm({
  category,
  onClose,
  onSaved,
}: {
  category: PlantCategoryResponse;
  onClose: () => void;
  onSaved?: (category: PlantCategoryResponse) => void;
}) {
  const [form] = Form.useForm<FormValues>();
  const { token } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const initial: FormValues = {
    commonName: category.commonName ?? "",
    scienificName: category.scienificName ?? "",
    description: category.description ?? "",
    lightRequirement: category.lightRequirement ?? "",
    wateringIntervalDay: category.wateringIntervalDay ?? 1,
    soilType: category.soilType ?? "",
  };

  const [imageList, setImageList] = useState<UploadFile[]>(
    category.defaultImageUrl
      ? [
          {
            uid: "current",
            name: "image",
            status: "done",
            url: category.defaultImageUrl,
          },
        ]
      : [],
  );

  const newFile = imageList.find((f) => f.originFileObj)?.originFileObj as
    | File
    | undefined;
  const removeImage = imageList.length === 0 && !!category.defaultImageUrl;

  const previewUrl = useMemo(
    () => (newFile ? URL.createObjectURL(newFile) : undefined),
    [newFile],
  );

  const values = Form.useWatch([], form);
  const liveName = Form.useWatch("commonName", form) ?? category.commonName;

  const formChanged =
    !!values &&
    (Object.keys(initial) as (keyof FormValues)[]).some(
      (k) => values[k] !== initial[k],
    );
  const dirty = formChanged || !!newFile || removeImage;

  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      message.error("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP");
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > MAX_IMAGE_MB) {
      message.error(`Ảnh tối đa ${MAX_IMAGE_MB} MB`);
      return Upload.LIST_IGNORE;
    }
    // Không tự upload, file gửi cùng form khi lưu
    return false;
  };

  const handleFinish = async (v: FormValues) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("commonName", v.commonName.trim());
      formData.append("scienificName", v.scienificName.trim());
      formData.append("description", v.description.trim());
      formData.append("lightRequirement", v.lightRequirement.trim());
      formData.append("wateringIntervalDay", String(v.wateringIntervalDay));
      formData.append("soilType", v.soilType.trim());

      if (newFile) {
        formData.append("defaultImageUrl", newFile);
      } else if (removeImage) {
        // Xóa ảnh: gửi part rỗng, backend kiểm tra isEmpty()
        formData.append(
          "defaultImageUrl",
          new File([], "", { type: "application/octet-stream" }),
        );
      }

      const res = await fetch(
        `${API_URL}/${category.id}`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        },
      );

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        message.error(text || "Cập nhật loại cây thất bại");
        return;
      }

      message.success("Đã cập nhật loại cây thành công");
      onSaved?.(await res.json());
      onClose();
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
      id="plant-category-edit-form"
      layout="vertical"
      initialValues={initial}
      requiredMark={false}
      onFinish={handleFinish}
    >
      {/* Xem trước */}
      <div className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-white p-4 ring-1 ring-emerald-100">
        <div className="grid h-[72px] w-[72px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-lime-400 to-emerald-600 text-white">
          {previewUrl || (!removeImage && category.defaultImageUrl) ? (
            <img
              src={previewUrl ?? category.defaultImageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <Leaf className="h-7 w-7" />
          )}
        </div>
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-slate-900">
            {liveName || "Loại cây"}
          </div>
          <div className="text-xs text-slate-500">
            {dirty ? "Có thay đổi chưa lưu" : "Chưa có thay đổi"}
          </div>
        </div>
      </div>

      {/* Ảnh */}
      <div className={sectionTitle}>Ảnh đại diện</div>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
        <Upload
          listType="picture-card"
          accept={ACCEPTED_TYPES.join(",")}
          maxCount={1}
          fileList={imageList}
          beforeUpload={beforeUpload}
          onChange={({ fileList }) => setImageList(fileList.slice(-1))}
          onRemove={() => setImageList([])}
          disabled={submitting}
        >
          {imageList.length >= 1 ? null : (
            <div className="text-xs text-slate-500">Tải ảnh</div>
          )}
        </Upload>
        <div className="text-xs leading-5 text-slate-500">
          JPG, PNG hoặc WEBP, tối đa {MAX_IMAGE_MB} MB.
        </div>
      </div>

      {/* Thông tin */}
      <div className={sectionTitle}>Thông tin loài cây</div>
      <div className="grid gap-x-4 md:grid-cols-2">
        <Form.Item
          name="commonName"
          label="Tên thường gọi"
          rules={[
            { required: true, message: "Vui lòng nhập tên thường gọi" },
            { whitespace: true, message: "Tên không hợp lệ" },
            { max: 100, message: "Tối đa 100 ký tự" },
          ]}
        >
          <Input placeholder="Ví dụ: Lúa" />
        </Form.Item>

        <Form.Item
          name="scienificName"
          label="Tên khoa học"
          rules={[{ max: 150, message: "Tối đa 150 ký tự" }]}
        >
          <Input placeholder="Ví dụ: Oryza sativa" />
        </Form.Item>

        <Form.Item
          name="lightRequirement"
          label="Ánh sáng"
          rules={[
            { required: true, message: "Vui lòng nhập yêu cầu ánh sáng" },
          ]}
          extra="Chọn gợi ý hoặc nhập nội dung khác"
        >
          <AutoComplete
            options={LIGHT_OPTIONS}
            placeholder="Ví dụ: Nắng đầy"
            filterOption={(input, option) =>
              (option?.value as string)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          />
        </Form.Item>

        <Form.Item
          name="soilType"
          label="Loại đất"
          rules={[{ required: true, message: "Vui lòng nhập loại đất" }]}
          extra="Chọn gợi ý hoặc nhập nội dung khác"
        >
          <AutoComplete
            options={SOIL_OPTIONS}
            placeholder="Ví dụ: Đất phù sa"
            filterOption={(input, option) =>
              (option?.value as string)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          />
        </Form.Item>

        <Form.Item
          name="wateringIntervalDay"
          label="Chu kỳ tưới (ngày)"
          rules={[
            { required: true, message: "Vui lòng nhập chu kỳ tưới" },
            {
              type: "number",
              min: 1,
              max: 365,
              message: "Chu kỳ từ 1 đến 365 ngày",
            },
          ]}
        >
          <InputNumber min={1} max={365} precision={0} className="!w-full" />
        </Form.Item>
      </div>

      <Form.Item
        name="description"
        label="Mô tả"
        rules={[{ max: 1000, message: "Tối đa 1000 ký tự" }]}
      >
        <Input.TextArea
          rows={4}
          placeholder="Nhập mô tả loài cây"
          showCount
          maxLength={1000}
        />
      </Form.Item>

      {/* Chân modal */}
      <div className="mt-2 flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <span
          className={`text-xs ${dirty ? "font-medium text-amber-600" : "text-slate-400"}`}
        >
          {dirty ? "Có thay đổi chưa lưu" : "Chưa có thay đổi"}
        </span>
        <Space className="justify-end">
          <Button onClick={onClose} disabled={submitting}>
            Đóng
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            form="plant-category-edit-form"
            loading={submitting}
            disabled={!dirty}
            className="!bg-emerald-600 hover:!bg-emerald-700"
          >
            Lưu
          </Button>
        </Space>
      </div>
    </Form>
  );
}
