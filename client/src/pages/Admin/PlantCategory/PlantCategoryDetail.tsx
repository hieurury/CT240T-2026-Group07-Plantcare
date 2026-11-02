import { Avatar, Button, Descriptions, Modal, Tag } from "antd";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { Droplets, Layers, Leaf, Sun, type LucideIcon } from "lucide-react";
import type { PlantCategoryResponse } from "../../../types/garden";

interface PlantCategoryDetailProps {
  plantCategory: PlantCategoryResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (category: PlantCategoryResponse) => void;
  onDelete?: (category: PlantCategoryResponse) => void;
}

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

const LIGHT_COLOR = (s: string) => {
  if (/đầy|full|nhiều/i.test(s)) return "gold";
  if (/bóng|shade|ít/i.test(s)) return "geekblue";
  return "orange";
};

/* Thẻ thông số: nội dung không cắt, tự xuống dòng */
function StatCard({
  icon: Icon,
  iconCls,
  label,
  children,
}: {
  icon: LucideIcon;
  iconCls: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <span
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${iconCls}`}
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
        {label}
      </div>
      <div className="break-words text-base font-semibold leading-snug text-slate-900">
        {children}
      </div>
    </div>
  );
}

export default function PlantCategoryDetail({
  plantCategory,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: PlantCategoryDetailProps) {
  const c = plantCategory;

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
          Chi tiết loại cây
        </div>
      }
      styles={{
        body: { maxHeight: "70vh", overflowY: "auto", paddingRight: 8 },
      }}
      footer={
        c ? (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button onClick={onClose}>Đóng</Button>
            {onDelete && (
              <Button danger onClick={() => onDelete(c)}>
                Xóa
              </Button>
            )}
            {onEdit && (
              <Button
                type="primary"
                onClick={() => onEdit(c)}
                className="!bg-emerald-600 hover:!bg-emerald-700"
              >
                Chỉnh sửa
              </Button>
            )}
          </div>
        ) : null
      }
    >
      {c && (
        <div className="space-y-4">
          {/* Đầu: ảnh, tên, tag */}
          <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-white p-4 ring-1 ring-emerald-100">
            {c.defaultImageUrl ? (
              <Avatar
                shape="square"
                size={84}
                src={c.defaultImageUrl}
                className="shrink-0 rounded-2xl ring-1 ring-slate-200"
              />
            ) : (
              <div className="grid h-[84px] w-[84px] shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-lime-400 to-emerald-600 text-white shadow-sm">
                <Leaf className="h-8 w-8" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-lg font-semibold leading-snug text-slate-900">
                {c.commonName}
              </div>
              <div className="text-sm italic text-slate-400">
                {c.scienificName || "Chưa có tên khoa học"}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {c.lightRequirement && (
                  <Tag
                    bordered={false}
                    color={LIGHT_COLOR(c.lightRequirement)}
                    icon={<Sun className="h-3 w-3" />}
                    className="!m-0"
                  >
                    {c.lightRequirement}
                  </Tag>
                )}
                {c.soilType && (
                  <Tag
                    bordered={false}
                    icon={<Layers className="h-3 w-3" />}
                    className="!m-0"
                  >
                    {c.soilType}
                  </Tag>
                )}
              </div>
            </div>
          </div>

          {/* Thông số chăm sóc: 3 thẻ ngang, nội dung hiển thị đầy đủ */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard
              icon={Droplets}
              iconCls="bg-sky-50 text-sky-600"
              label="Chu kỳ tưới"
            >
              <span className="text-2xl font-black text-sky-700">
                {c.wateringIntervalDay ?? 0}
              </span>
              <span className="ml-1 text-sm font-semibold text-slate-500">
                ngày
              </span>
            </StatCard>
            <StatCard
              icon={Sun}
              iconCls="bg-amber-50 text-amber-600"
              label="Ánh sáng"
            >
              {c.lightRequirement || "—"}
            </StatCard>
            <StatCard
              icon={Layers}
              iconCls="bg-purple-50 text-purple-600"
              label="Loại đất"
            >
              {c.soilType || "—"}
            </StatCard>
          </div>

          {/* Thông tin chi tiết */}
          <Descriptions
            bordered
            size="small"
            column={{ xs: 1, sm: 2 }}
            labelStyle={{ width: 160, color: "#64748b" }}
            items={[
              {
                key: "commonName",
                label: "Tên thường gọi",
                children: c.commonName,
              },
              {
                key: "scienificName",
                label: "Tên khoa học",
                children: c.scienificName || "—",
              },
              {
                key: "createdAt",
                label: (
                  <span className="flex items-center gap-1.5">
                    <CalendarOutlined /> Ngày tạo
                  </span>
                ),
                children: formatDate(c.createdAt),
              },
              {
                key: "updatedAt",
                label: (
                  <span className="flex items-center gap-1.5">
                    <ClockCircleOutlined /> Cập nhật lúc
                  </span>
                ),
                children: formatDateTime(c.updatedAt),
              },
            ]}
          />

          {/* Mô tả: đặt trong thẻ, tiêu đề sát nội dung */}
          <div className="rounded-2xl mt-4 border border-slate-200/80 bg-slate-50/60 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
              <FileTextOutlined />
              Mô tả
            </div>
            <p className="whitespace-pre-line border-l-2 border-emerald-400 pl-3 text-sm leading-6 text-slate-700">
              {c.description || "Chưa có mô tả."}
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
