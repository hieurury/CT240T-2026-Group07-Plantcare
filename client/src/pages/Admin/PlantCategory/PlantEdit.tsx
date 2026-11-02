import { useState } from "react";
import { Button, Form, Input, Modal, Select, Space, Upload, message } from "antd";
import type { UploadFile, UploadProps } from "antd";
import { Sprout } from "lucide-react";
import { useAuth } from "../../../store";
import type { PlantCategoryResponse, PlantResponse } from "../../../types/garden";

type Props = {
  plant: PlantResponse | null;
  categories: PlantCategoryResponse[];
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (plant: PlantResponse) => void;
};

type FormValues = {
  plantName: string;
  plantingDate: string;
  location: string;
  notes: string;
  plantTypeId?: number;
  healthStatus: string;
};

const HEALTH_OPTIONS = [
  { value: "HEALTHY", label: "Khỏe mạnh" },
  { value: "MONITORING", label: "Cần theo dõi" },
  { value: "DISEASED", label: "Bị bệnh" },
];
const sectionTitle =
  "mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400";

export default function PlantEdit({ plant, categories, isOpen, onClose, onSaved }: Props) {
  return (
    <Modal open={isOpen} onCancel={onClose} width={720} centered destroyOnHidden
      styles={{ body: { maxHeight: "70vh", overflowY: "auto", paddingRight: 8 } }} footer={null}
      title={<div className="flex items-center gap-2 text-lg font-semibold"><Sprout className="h-5 w-5 text-emerald-600" />Chỉnh sửa cây trồng</div>}>
      {plant && <EditForm key={plant.id} plant={plant} categories={categories} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}

function EditForm({
  plant,
  categories,
  onClose,
  onSaved,
}: {
  plant: PlantResponse;
  categories: PlantCategoryResponse[];
  onClose: () => void;
  onSaved?: (plant: PlantResponse) => void;
}) {
  const [form] = Form.useForm<FormValues>();
  const { token } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [imageList, setImageList] = useState<UploadFile[]>(plant.imageUrl ? [{ uid: "current", name: "image", status: "done", url: plant.imageUrl }] : []);

  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      message.error("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP");
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > 5) {
      message.error("Ảnh tối đa 5 MB");
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  const handleFinish = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append("plantName", values.plantName.trim());
      if (values.plantingDate) data.append("plantingDate", values.plantingDate);
      data.append("location", values.location?.trim() ?? "");
      data.append("notes", values.notes?.trim() ?? "");
      if (values.plantTypeId) data.append("plantTypeId", String(values.plantTypeId));
      data.append("healthStatus", values.healthStatus);
      const image = imageList.find((file) => file.originFileObj)?.originFileObj;
      if (image) data.append("image", image);

      const response = await fetch(`http://localhost:8081/api/plants/${plant.id}`, {
        method: "PUT",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: data,
      });
      if (!response.ok) {
        message.error((await response.text().catch(() => "")) || "Cập nhật cây thất bại");
        return;
      }
      const updated = (await response.json()) as PlantResponse;
      message.success("Đã cập nhật cây thành công");
      onSaved?.(updated);
      onClose();
    } catch (error) {
      console.error(error);
      message.error("Không thể kết nối tới máy chủ");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form form={form} id="plant-edit-form" layout="vertical" requiredMark={false} initialValues={{
      plantName: plant.plantName, plantingDate: plant.plantingDate?.slice(0, 10),
      location: plant.location, notes: plant.notes, plantTypeId: plant.plantTypeId,
      healthStatus:
        plant.healthStatus === "NEED_CARE"
          ? "MONITORING"
          : plant.healthStatus || "HEALTHY",
    }} onFinish={handleFinish}>
      <div className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-white p-4 ring-1 ring-emerald-100">
        <div className="grid h-[72px] w-[72px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-lime-400 to-emerald-600 text-white">
          {plant.imageUrl ? <img src={plant.imageUrl} alt="" className="h-full w-full object-cover" /> : <Sprout className="h-7 w-7" />}
        </div>
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-slate-900">{plant.plantName || "Cây trồng"}</div>
          <div className="text-xs text-slate-500">Cập nhật thông tin và hình ảnh cây trồng.</div>
        </div>
      </div>
      <div className={sectionTitle}>Thông tin cây trồng</div>
      <div className="grid gap-x-4 md:grid-cols-2">
        <Form.Item name="plantName" label="Tên cây" rules={[{ required: true, message: "Vui lòng nhập tên cây" }]}><Input /></Form.Item>
        <Form.Item name="plantTypeId" label="Loại cây"><Select allowClear options={categories.map((c) => ({ value: c.id, label: c.commonName }))} /></Form.Item>
        <Form.Item name="plantingDate" label="Ngày trồng"><Input type="date" /></Form.Item>
        <Form.Item name="location" label="Vị trí"><Input maxLength={100} /></Form.Item>
        <Form.Item name="healthStatus" label="Sức khỏe"><Select options={HEALTH_OPTIONS} /></Form.Item>
      </div>
      <Form.Item name="notes" label="Ghi chú" rules={[{ max: 1000, message: "Tối đa 1000 ký tự" }]}>
        <Input.TextArea rows={4} showCount maxLength={1000} placeholder="Nhập ghi chú về cây trồng" />
      </Form.Item>
      <div className={sectionTitle}>Ảnh cây trồng</div>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
        <Upload listType="picture-card" maxCount={1} fileList={imageList} beforeUpload={beforeUpload} onChange={({ fileList }) => setImageList(fileList.slice(-1))} onRemove={() => setImageList([])} disabled={submitting}>
          {imageList.length ? null : <span className="text-xs text-slate-500">Tải ảnh</span>}
        </Upload>
        <div className="text-xs leading-5 text-slate-500">JPG, PNG hoặc WEBP, tối đa 5 MB.</div>
      </div>
      <div className="flex justify-end border-t border-slate-100 pt-4">
        <Space><Button onClick={onClose} disabled={submitting}>Đóng</Button><Button type="primary" htmlType="submit" form="plant-edit-form" loading={submitting} className="!bg-emerald-600">Lưu</Button></Space>
      </div>
    </Form>
  );
}
