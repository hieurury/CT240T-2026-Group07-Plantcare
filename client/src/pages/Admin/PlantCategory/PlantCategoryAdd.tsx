import { useState } from "react";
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

interface PlantCategoryAddProps {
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
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_MB = 5;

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

const sectionTitle =
  "mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400";

export default function PlantCategoryAdd({
  isOpen,
  onClose,
  onSaved,
}: PlantCategoryAddProps) {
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
          Thêm loại cây
        </div>
      }
      styles={{
        body: { maxHeight: "70vh", overflowY: "auto", paddingRight: 8 },
      }}
      footer={null}
    >
      <AddForm onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}

function AddForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved?: (category: PlantCategoryResponse) => void;
}) {
  const [form] = Form.useForm<FormValues>();
  const { token } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [imageList, setImageList] = useState<UploadFile[]>([]);

  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      message.error("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP");
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > MAX_IMAGE_MB) {
      message.error(`Ảnh tối đa ${MAX_IMAGE_MB} MB`);
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  const handleFinish = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("commonName", values.commonName.trim());
      formData.append("scienificName", values.scienificName.trim());
      formData.append("description", values.description?.trim() ?? "");
      formData.append(
        "lightRequirement",
        values.lightRequirement?.trim() ?? "",
      );
      formData.append(
        "wateringIntervalDay",
        String(values.wateringIntervalDay),
      );
      formData.append("soilType", values.soilType?.trim() ?? "");

      const image = imageList[0]?.originFileObj;
      if (image) {
        formData.append("defaultImageUrl", image);
      }

      const response = await fetch(API_URL, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        message.error(errorText || "Thêm loại cây thất bại");
        return;
      }

      const category = (await response.json()) as PlantCategoryResponse;
      message.success("Đã thêm loại cây thành công");
      onSaved?.(category);
      onClose();
    } catch (error) {
      console.error(error);
      message.error("Không thể kết nối tới máy chủ");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form
      form={form}
      id="plant-category-add-form"
      layout="vertical"
      requiredMark={false}
      onFinish={handleFinish}
    >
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
          rules={[
            { required: true, message: "Vui lòng nhập tên khoa học" },
            { whitespace: true, message: "Tên không hợp lệ" },
            { max: 150, message: "Tối đa 150 ký tự" },
          ]}
        >
          <Input placeholder="Ví dụ: Oryza sativa" />
        </Form.Item>

        <Form.Item
          name="lightRequirement"
          label="Ánh sáng"
          rules={[{ required: true, message: "Vui lòng nhập yêu cầu ánh sáng" }]}
        >
          <AutoComplete
            options={LIGHT_OPTIONS}
            placeholder="Ví dụ: Nắng đầy"
          />
        </Form.Item>

        <Form.Item
          name="soilType"
          label="Loại đất"
          rules={[{ required: true, message: "Vui lòng nhập loại đất" }]}
        >
          <AutoComplete options={SOIL_OPTIONS} placeholder="Ví dụ: Đất phù sa" />
        </Form.Item>

        <Form.Item
          name="wateringIntervalDay"
          label="Chu kỳ tưới (ngày)"
          initialValue={1}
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

      <div className="mt-2 flex justify-end gap-3 border-t border-slate-100 pt-4">
        <Space>
          <Button onClick={onClose} disabled={submitting}>
            Đóng
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            form="plant-category-add-form"
            loading={submitting}
            className="!bg-emerald-600 hover:!bg-emerald-700"
          >
            Thêm loại cây
          </Button>
        </Space>
      </div>
    </Form>
  );
}
