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
  Tooltip,
} from "antd";
import type { TableColumnsType } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { Eye, FilterX, Pencil, Trash2 } from "lucide-react";
import type { PlantCategoryResponse } from "../../../types/garden";
import {
  PAGE_SIZE_OPTIONS,
  Thumb,
  categoryCodeOf,
  formatDate,
  type SortState,
} from "./plantShared";

type Field = "commonName" | "wateringIntervalDay" | "updatedAt";

type Props = {
  categories: PlantCategoryResponse[];
  onEdit: (c: PlantCategoryResponse) => void;
  onDelete: (c: PlantCategoryResponse) => void;

  setOpenPlantCateDetailModal: (isOpen: boolean) => void;
  setOnViewDetailPlantCate: (c: PlantCategoryResponse | null) => void;
};

const SORT_OPTIONS = [
  { value: "updatedAt:descend", label: "Sắp xếp: Mới cập nhật" },
  { value: "updatedAt:ascend", label: "Sắp xếp: Cũ nhất" },
  { value: "commonName:ascend", label: "Sắp xếp: Tên A → Z" },
  { value: "wateringIntervalDay:ascend", label: "Sắp xếp: Tưới ít ngày nhất" },
  {
    value: "wateringIntervalDay:descend",
    label: "Sắp xếp: Tưới nhiều ngày nhất",
  },
];

export default function PlantCategoryTable({
  categories,
  onEdit,
  onDelete,
  setOpenPlantCateDetailModal,
  setOnViewDetailPlantCate,
}: Props) {
  const [keyword, setKeyword] = useState("");
  const [lightFilter, setLightFilter] = useState("ALL");
  const [soilFilter, setSoilFilter] = useState("ALL");
  const [sort, setSort] = useState<SortState<Field>>({
    field: "updatedAt",
    order: "descend",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedKeys, setSelectedKeys] = useState<Key[]>([]);

  const lightOptions = useMemo(
    () => [
      { value: "ALL", label: "Ánh sáng: Tất cả" },
      ...Array.from(
        new Set(categories.map((c) => c.lightRequirement).filter(Boolean)),
      ).map((v) => ({ value: v, label: `Ánh sáng: ${v}` })),
    ],
    [categories],
  );

  const soilOptions = useMemo(
    () => [
      { value: "ALL", label: "Loại đất: Tất cả" },
      ...Array.from(
        new Set(categories.map((c) => c.soilType).filter(Boolean)),
      ).map((v) => ({ value: v, label: `Loại đất: ${v}` })),
    ],
    [categories],
  );

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const dir = sort.order === "ascend" ? 1 : -1;

    return categories
      .filter((c) => {
        if (lightFilter !== "ALL" && c.lightRequirement !== lightFilter)
          return false;
        if (soilFilter !== "ALL" && c.soilType !== soilFilter) return false;
        if (
          q &&
          !`${c.commonName} ${c.scienificName} ${categoryCodeOf(c.id)}`
            .toLowerCase()
            .includes(q)
        )
          return false;
        return true;
      })
      .sort((a, b) => {
        switch (sort.field) {
          case "commonName":
            return dir * a.commonName.localeCompare(b.commonName, "vi");
          case "wateringIntervalDay":
            return dir * (a.wateringIntervalDay - b.wateringIntervalDay);
          default:
            return (
              dir *
              (new Date(a.updatedAt).getTime() -
                new Date(b.updatedAt).getTime())
            );
        }
      });
  }, [categories, keyword, lightFilter, soilFilter, sort]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  const hasFilter =
    keyword !== "" || lightFilter !== "ALL" || soilFilter !== "ALL";

  const resetFilters = () => {
    setKeyword("");
    setLightFilter("ALL");
    setSoilFilter("ALL");
    setPage(1);
  };

  const handleViewDetail = (category: PlantCategoryResponse) => {
    setOpenPlantCateDetailModal(true);
    setOnViewDetailPlantCate(category);
  };

  const columns: TableColumnsType<PlantCategoryResponse> = [
    {
      title: "Mã",
      key: "code",
      responsive: ["md"],
      render: (_, c) => (
        <span className="font-mono text-xs text-slate-500">
          {categoryCodeOf(c.id)}
        </span>
      ),
    },
    {
      title: "Loại cây",
      key: "commonName",
      sorter: true,
      sortOrder: sort.field === "commonName" ? sort.order : null,
      render: (_, c) => (
        <div className="flex items-center gap-3">
          <Thumb src={c.defaultImageUrl} name={c.commonName} />
          <div className="min-w-0">
            <div className="truncate font-semibold text-slate-900">
              {c.commonName}
            </div>
            <div className="truncate text-xs italic text-slate-400">
              {c.scienificName}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Ánh sáng",
      dataIndex: "lightRequirement",
      key: "lightRequirement",
      responsive: ["md"],
      render: (v: string) => (
        <span className="inline-flex rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
          {v || "—"}
        </span>
      ),
    },
    {
      title: "Chu kỳ tưới",
      key: "wateringIntervalDay",
      align: "right",
      sorter: true,
      sortOrder: sort.field === "wateringIntervalDay" ? sort.order : null,
      render: (_, c) => (
        <span className="font-semibold tabular-nums text-sky-700">
          {c.wateringIntervalDay} ngày
        </span>
      ),
    },
    {
      title: "Loại đất",
      dataIndex: "soilType",
      key: "soilType",
      responsive: ["lg"],
      render: (v: string) => <span className="text-slate-600">{v || "—"}</span>,
    },
    {
      title: "Cập nhật",
      key: "updatedAt",
      responsive: ["lg"],
      sorter: true,
      sortOrder: sort.field === "updatedAt" ? sort.order : null,
      render: (_, c) => (
        <span className="text-slate-600">{formatDate(c.updatedAt)}</span>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      align: "center",
      render: (_, c) => (
        <Space size={4}>
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              size="small"
              icon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => onEdit(c)}
              className="!text-slate-500 hover:!bg-slate-100"
            />
          </Tooltip>
          {/* XEM CHI TIET */}
          <Tooltip title="Xem chi tiết">
            <Button
              type="text"
              size="small"
              icon={<Eye className="h-3.5 w-3.5" />}
              onClick={() => {
                handleViewDetail(c);
              }}
              className="!text-slate-500 hover:!bg-slate-100"
            />
          </Tooltip>
          <Popconfirm
            title="Xóa loại cây này?"
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            onConfirm={() => onDelete(c)}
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
          placeholder="Tìm theo tên, tên khoa học, mã..."
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setPage(1);
          }}
          className="min-w-0 flex-1 md:max-w-sm"
        />
        <Select
          value={lightFilter}
          options={lightOptions}
          onChange={(v) => {
            setLightFilter(v);
            setPage(1);
          }}
          className="min-w-[180px]"
        />
        <Select
          value={soilFilter}
          options={soilOptions}
          onChange={(v) => {
            setSoilFilter(v);
            setPage(1);
          }}
          className="min-w-[170px]"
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
      <Table<PlantCategoryResponse>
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
        locale={{ emptyText: "Không tìm thấy loại cây phù hợp" }}
        rowSelection={{
          selectedRowKeys: selectedKeys,
          onChange: (keys) => setSelectedKeys(keys),
          columnWidth: 48,
        }}
        onRow={(c) => ({
          className: selectedKeys.includes(c.id) ? "plant-row-selected" : "",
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
          loại cây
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
