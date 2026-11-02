import { useMemo, useState } from "react";
import type { Key } from "react";
import {
  Button,
  Input,
  Pagination,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
} from "antd";
import type { TableColumnsType } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { Eye, FilterX, Pencil, Trash2 } from "lucide-react";
import type {
  PlantCategoryResponse,
  PlantResponse,
} from "../../../types/garden";
import {
  PAGE_SIZE_OPTIONS,
  Thumb,
  formatDate,
  plantCodeOf,
  type SortState,
} from "./plantShared";

type Field = "plantName" | "plantingDate" | "updatedAt";

type Props = {
  plants: PlantResponse[];
  categories: PlantCategoryResponse[];
  onEdit: (p: PlantResponse) => void;
  onDelete: (p: PlantResponse) => void;
  // Xem chi tiết cây trồng
  setOnViewDetail: (p: PlantResponse | null) => void;
  setIsOpenDetailModal: (isOpen: boolean) => void;
};

const SORT_OPTIONS = [
  { value: "updatedAt:descend", label: "Sắp xếp: Mới cập nhật" },
  { value: "updatedAt:ascend", label: "Sắp xếp: Cũ nhất" },
  { value: "plantingDate:descend", label: "Sắp xếp: Trồng gần đây" },
  { value: "plantingDate:ascend", label: "Sắp xếp: Trồng lâu nhất" },
  { value: "plantName:ascend", label: "Sắp xếp: Tên A → Z" },
];

// Màu tag sức khỏe, đoán theo từ khóa để không phụ thuộc giá trị cố định
const healthCls = (s: string) => {
  if (s === "HEALTHY") {
    return "border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-sm";
  }
  if (s === "MONITORING" || s === "NEED_CARE") {
    return "border border-amber-200 bg-amber-50 text-amber-700 shadow-sm";
  }
  if (s === "DISEASED") {
    return "border border-rose-200 bg-rose-50 text-rose-700 shadow-sm";
  }
  if (/khỏe|healthy|tốt|good/i.test(s)) {
    return "border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-sm";
  }
  if (/bệnh|sick|diseas|yếu|weak/i.test(s)) {
    return "border border-rose-200 bg-rose-50 text-rose-700 shadow-sm";
  }
  if (/theo dõi|warning|chú ý/i.test(s)) {
    return "border border-amber-200 bg-amber-50 text-amber-700 shadow-sm";
  }
  return "border border-slate-200 bg-slate-100 text-slate-600";
};

const healthLabel = (status: string) => {
  if (status === "HEALTHY") return "Khỏe mạnh";
  if (status === "MONITORING" || status === "NEED_CARE") return "Cần theo dõi";
  if (status === "DISEASED") return "Bị bệnh";
  return status || "—";
};

const healthDotCls = (status: string) => {
  if (status === "HEALTHY") return "bg-emerald-500";
  if (status === "MONITORING" || status === "NEED_CARE") return "bg-amber-500";
  if (status === "DISEASED") return "bg-rose-500";
  return "bg-slate-400";
};

export default function PlantTable({
  plants,
  categories,
  onEdit,
  onDelete,
  setOnViewDetail,
  setIsOpenDetailModal,
}: Props) {
  const [keyword, setKeyword] = useState("");
  const [healthFilter, setHealthFilter] = useState("ALL");
  const [sort, setSort] = useState<SortState<Field>>({
    field: "updatedAt",
    order: "descend",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedKeys, setSelectedKeys] = useState<Key[]>([]);

  const categoryName = useMemo(
    () => new Map(categories.map((c) => [c.id, c.commonName])),
    [categories],
  );

  const healthOptions = useMemo(
    () => [
      { value: "ALL", label: "Sức khỏe: Tất cả" },
      ...Array.from(
        new Set(plants.map((p) => p.healthStatus).filter(Boolean)),
      ).map((v) => ({ value: v, label: `Sức khỏe: ${healthLabel(v)}` })),
    ],
    [plants],
  );

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const dir = sort.order === "ascend" ? 1 : -1;

    return plants
      .filter((p) => {
        if (healthFilter !== "ALL" && p.healthStatus !== healthFilter)
          return false;
        if (
          q &&
          !`${p.plantName} ${p.location} ${plantCodeOf(p.id)}`
            .toLowerCase()
            .includes(q)
        )
          return false;
        return true;
      })
      .sort((a, b) => {
        switch (sort.field) {
          case "plantName":
            return dir * a.plantName.localeCompare(b.plantName, "vi");
          case "plantingDate":
            return (
              dir *
              (new Date(a.plantingDate).getTime() -
                new Date(b.plantingDate).getTime())
            );
          default:
            return (
              dir *
              (new Date(a.updatedAt).getTime() -
                new Date(b.updatedAt).getTime())
            );
        }
      });
  }, [plants, keyword, healthFilter, sort]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  const hasFilter = keyword !== "" || healthFilter !== "ALL";

  // XEM CHI TIET CAY TRONG
  const handleViewDetail = (plant: PlantResponse) => {
    setIsOpenDetailModal(true);
    setOnViewDetail(plant);
  };

  const resetFilters = () => {
    setKeyword("");
    setHealthFilter("ALL");
    setPage(1);
  };

  const columns: TableColumnsType<PlantResponse> = [
    {
      title: "Mã",
      key: "code",
      responsive: ["md"],
      render: (_, p) => (
        <span className="font-mono text-xs text-slate-500">
          {plantCodeOf(p.id)}
        </span>
      ),
    },
    {
      title: "Tên cây",
      key: "plantName",
      sorter: true,
      sortOrder: sort.field === "plantName" ? sort.order : null,
      render: (_, p) => (
        <div className="flex items-center gap-3">
          <Thumb src={p.imageUrl} name={p.plantName} />
          <div className="min-w-0">
            <div className="truncate font-semibold text-slate-900">
              {p.plantName}
            </div>
            <div className="truncate text-xs text-slate-400">
              {p.location || "—"}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Loại cây",
      key: "plantTypeId",
      responsive: ["md"],
      render: (_, p) => (
        <span className="inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
          {categoryName.get(p.plantTypeId) ?? "—"}
        </span>
      ),
    },
    {
      title: "Ngày trồng",
      key: "plantingDate",
      responsive: ["lg"],
      sorter: true,
      sortOrder: sort.field === "plantingDate" ? sort.order : null,
      render: (_, p) => (
        <span className="text-slate-600">{formatDate(p.plantingDate)}</span>
      ),
    },
    {
      title: "Sức khỏe",
      key: "healthStatus",
      render: (_, p) => (
        <Tag
          bordered={false}
          className={`!m-0 !inline-flex !items-center !gap-1.5 !rounded-full !px-2.5 !py-0.5 !font-semibold ${healthCls(p.healthStatus)}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${healthDotCls(p.healthStatus)}`}
          />
          {healthLabel(p.healthStatus)}
        </Tag>
      ),
    },
    {
      title: "Cập nhật",
      key: "updatedAt",
      responsive: ["lg"],
      sorter: true,
      sortOrder: sort.field === "updatedAt" ? sort.order : null,
      render: (_, p) => (
        <span className="text-slate-600">{formatDate(p.updatedAt)}</span>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      align: "center",
      render: (_, p) => (
        <Space size={4}>
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              size="small"
              icon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => onEdit(p)}
              className="!text-slate-500 hover:!bg-slate-100"
            />
          </Tooltip>

          {/* XEM CHI TIẾT */}
          <Tooltip title="Xem chi tiết">
            <Button
              type="text"
              size="small"
              icon={<Eye className="h-3.5 w-3.5" />}
              onClick={() => handleViewDetail(p)}
              className="!text-slate-500 hover:!bg-slate-100"
            />
          </Tooltip>
          <Popconfirm
            title="Xóa cây này?"
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            onConfirm={() => onDelete(p)}
          >
            <Tooltip title="Xóa">
              <Button
                type="text"
                size="small"
                icon={<Trash2 className="h-3.5 w-3.5" />}
                className="!text-red-500 hover:!bg-red-50"
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      {/* BỘ LỌC */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-3">
        <Input
          allowClear
          prefix={<SearchOutlined className="text-slate-400" />}
          placeholder="Tìm theo tên cây, vị trí, mã..."
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setPage(1);
          }}
          className="min-w-0 flex-1 md:max-w-sm"
        />
        <Select
          value={healthFilter}
          options={healthOptions}
          onChange={(v) => {
            setHealthFilter(v);
            setPage(1);
          }}
          className="min-w-[180px]"
        />
        <Select
          value={`${sort.field}:${sort.order}`}
          options={SORT_OPTIONS}
          onChange={(v) => {
            const [field, order] = v.split(":") as [
              Field,
              SortState<Field>["order"],
            ];
            setSort({ field, order });
          }}
          className="min-w-[220px]"
        />
        <Tooltip title="Xóa bộ lọc">
          <Button
            icon={<FilterX className="h-4 w-4" />}
            onClick={resetFilters}
            disabled={!hasFilter}
          />
        </Tooltip>
      </div>

      {/* BẢNG */}
      <Table<PlantResponse>
        rowKey="id"
        columns={columns}
        dataSource={rows}
        pagination={false}
        onChange={(_p, _f, sorter) => {
          const one = Array.isArray(sorter) ? sorter[0] : sorter;
          if (!one?.order || !one.columnKey) return;
          setSort({ field: String(one.columnKey) as Field, order: one.order });
        }}
        scroll={{ x: 800 }}
        locale={{ emptyText: "Chưa có cây nào được trồng" }}
        rowSelection={{
          selectedRowKeys: selectedKeys,
          onChange: (keys) => setSelectedKeys(keys),
          columnWidth: 48,
        }}
        onRow={(p) => ({
          className: selectedKeys.includes(p.id) ? "plant-row-selected" : "",
        })}
      />

      {/* CHÂN BẢNG */}
      <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="text-sm text-slate-500">
          Hiển thị{" "}
          <b className="text-slate-700">
            {total ? start + 1 : 0}–{start + rows.length}
          </b>{" "}
          trên <b className="text-slate-700">{total.toLocaleString("vi-VN")}</b>{" "}
          cây
        </div>
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={total}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          showSizeChanger
          showQuickJumper
          onChange={(p, s) => {
            setPage(p);
            setPageSize(s);
          }}
        />
      </div>
    </>
  );
}
