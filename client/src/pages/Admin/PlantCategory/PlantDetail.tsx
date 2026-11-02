import { Avatar, Button, Descriptions, Modal, Tag } from "antd";
import {
  CalendarOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  TagOutlined,
} from "@ant-design/icons";
import { Sprout } from "lucide-react";
import type { PlantResponse } from "../../../types/garden";

interface PlantDetailProps {
  plant: PlantResponse | null;
  isOpen: boolean;
  onClose: () => void;
  categoryName?: string;
  onEdit?: (plant: PlantResponse) => void;
  onDelete?: (plant: PlantResponse) => void;
}

const HEALTH_LABEL = (s: string) => {
  if (s === "HEALTHY") return "Khỏe mạnh";
  if (s === "MONITORING" || s === "NEED_CARE") return "Cần theo dõi";
  if (s === "DISEASED") return "Bị bệnh";
  return s || "Chưa cập nhật";
};

const HEALTH_CLASS = (s: string) => {
  if (s === "HEALTHY") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (s === "MONITORING" || s === "NEED_CARE") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  if (s === "DISEASED") {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  return "border-slate-200 bg-slate-100 text-slate-600";
};

const HEALTH_DOT_CLASS = (s: string) => {
  if (s === "HEALTHY") return "bg-emerald-500";
  if (s === "MONITORING" || s === "NEED_CARE") return "bg-amber-500";
  if (s === "DISEASED") return "bg-rose-500";
  return "bg-slate-400";
};

const formatDate = (iso?: string) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("vi-VN");
};

const formatDateTime = (iso?: string) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleString("vi-VN", { dateStyle: "medium", timeStyle: "short" });
};

export default function PlantDetail({
  plant,
  isOpen,
  onClose,
  categoryName,
  onEdit,
  onDelete,
}: PlantDetailProps) {
  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      width={720}
      centered
      destroyOnHidden
      title={
        <div className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Sprout className="h-5 w-5 text-emerald-600" />
          Chi tiết cây trồng
        </div>
      }
      styles={{
        body: { maxHeight: "70vh", overflowY: "auto", paddingRight: 8 },
      }}
      footer={
        plant ? (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button onClick={onClose}>Đóng</Button>
            {onDelete && (
              <Button danger onClick={() => onDelete(plant)}>
                Xóa
              </Button>
            )}
            {onEdit && (
              <Button
                type="primary"
                onClick={() => onEdit(plant)}
                className="!bg-emerald-600 hover:!bg-emerald-700"
              >
                Chỉnh sửa
              </Button>
            )}
          </div>
        ) : null
      }
    >
      {plant && (
        <div className="space-y-5">
          {/* Đầu: ảnh, tên, trạng thái */}
          <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-white p-4 ring-1 ring-emerald-100">
            {plant.imageUrl ? (
              <Avatar
                shape="square"
                size={80}
                src={plant.imageUrl}
                className="shrink-0 rounded-2xl ring-1 ring-slate-200"
              />
            ) : (
              <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-lime-400 to-emerald-600 text-white shadow-sm">
                <Sprout className="h-7 w-7" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-lg font-semibold text-slate-900">
                {plant.plantName}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-slate-500">
                <EnvironmentOutlined className="text-xs" />
                {plant.location || "Chưa có vị trí"}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {categoryName && (
                  <Tag color="cyan" icon={<TagOutlined />}>
                    {categoryName}
                  </Tag>
                )}
                <Tag
                  bordered={false}
                  className={`!m-0 !inline-flex !items-center !gap-1.5 !rounded-full !border !px-2.5 !py-0.5 !font-semibold ${HEALTH_CLASS(plant.healthStatus)}`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${HEALTH_DOT_CLASS(plant.healthStatus)}`}
                  />
                  {HEALTH_LABEL(plant.healthStatus)}
                </Tag>
              </div>
            </div>
          </div>

          {/* Thông tin chi tiết */}
          <Descriptions
            bordered
            size="small"
            column={{ xs: 1, sm: 2 }}
            labelStyle={{ width: 160, color: "#64748b" }}
            items={[
              {
                key: "plantingDate",
                label: (
                  <span className="flex items-center gap-1.5">
                    <CalendarOutlined /> Ngày trồng
                  </span>
                ),
                children: formatDate(plant.plantingDate),
              },
              {
                key: "location",
                label: (
                  <span className="flex items-center gap-1.5">
                    <EnvironmentOutlined /> Vị trí
                  </span>
                ),
                children: plant.location || "—",
              },
              {
                key: "healthStatus",
                label: "Sức khỏe",
                children: HEALTH_LABEL(plant.healthStatus),
              },
              {
                key: "plantTypeId",
                label: "Loại cây",
                children: categoryName ?? `ID ${plant.plantTypeId}`,
              },
              {
                key: "createdAt",
                label: (
                  <span className="flex items-center gap-1.5">
                    <ClockCircleOutlined /> Tạo lúc
                  </span>
                ),
                children: formatDateTime(plant.createdAt),
              },
              {
                key: "updatedAt",
                label: "Cập nhật lúc",
                children: formatDateTime(plant.updatedAt),
              },
            ]}
          />

          {/* Ghi chú */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <FileTextOutlined />
              Ghi chú
            </div>
            <div className="min-h-[72px] whitespace-pre-line rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-sm leading-6 text-slate-700">
              {plant.notes || "Chưa có ghi chú."}
            </div>
          </div>

          {/* Ảnh gốc */}
          {plant.imageUrl && (
            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Ảnh
              </div>
              <img
                src={plant.imageUrl}
                alt={plant.plantName}
                className="max-h-220 w-full rounded-2xl object-cover ring-1 ring-slate-200"
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
