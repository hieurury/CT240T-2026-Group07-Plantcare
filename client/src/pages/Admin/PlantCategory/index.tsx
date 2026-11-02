/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfigProvider, Segmented } from "antd";
import viVN from "antd/locale/vi_VN";
import {
  Droplets,
  FilePlus,
  Layers,
  Leaf,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { Plus } from "../../../components/ui/Icons";
import { useAuth } from "../../../store";
import type {
  PlantCategoryResponse,
  PlantResponse,
} from "../../../types/garden";
import PlantCategoryTable from "./PlantCategoryTable";
import PlantTable from "./PlantTable";
import { PLANT_TABLE_CSS } from "./plantShared";
import PlantDetail from "./PlantDetail";
import PlantCategoryDetail from "./PlantCategoryDetail";
import PlantCategoryEdit from "./PlantCategoryEdit";
import PlantCategoryAdd from "./PlantCategoryAdd";
import PlantAdd from "./PlantAdd";
import PlantEdit from "./PlantEdit";
import { message } from "antd";

const API_BASE = "http://localhost:8081/api";

type TabKey = "plant-types" | "plants";

type Kpi = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconCls: string;
  note: string;
};

const TAB_LABEL: Record<TabKey, string> = {
  "plant-types": "Loại cây",
  plants: "Cây đã trồng",
};

const TAB_BUTTON_LABEL: Record<TabKey, string> = {
  "plant-types": "Thêm loại cây",
  plants: "Thêm cây trồng",
};

export default function AdminPlantCategoryPage() {
  const { token } = useAuth();

  const [categories, setCategories] = useState<PlantCategoryResponse[]>([]);
  const [plants, setPlants] = useState<PlantResponse[]>([]);
  const [tab, setTab] = useState<TabKey>("plant-types");

  // Chi tiết cây trồng
  const [isOpenDetailModal, setIsOpenDetailModal] = useState(false);
  const [onViewDetailPlant, setOnViewDetailPlant] =
    useState<PlantResponse | null>(null);

  // Chi tiết loại cây
  const [isOpenPlantCateDetailModal, setIsOpenPlantCateDetailModal] =
    useState(false);
  const [onViewDetailPlantCate, setOnViewDetailPlantCate] =
    useState<PlantCategoryResponse | null>(null);

  // Chỉnh sửa loại cây
  const [isOpenEditPlantCateModal, setIsOpenEditPlantCateModal] =
    useState(false);
  const [onEditPlantCate, setOnEditPlantCate] =
    useState<PlantCategoryResponse | null>(null);

  // Thêm loại cây
  const [isOpenAddPlantCateModal, setIsOpenAddPlantCateModal] = useState(false);
  const [isOpenAddPlantModal, setIsOpenAddPlantModal] = useState(false);
  const [isOpenEditPlantModal, setIsOpenEditPlantModal] = useState(false);
  const [onEditPlant, setOnEditPlant] = useState<PlantResponse | null>(null);

  /* ---------- Tải dữ liệu ---------- */

  const loadCategories = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/plant-types`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) setCategories(await res.json());
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const loadPlants = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/plants`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) setPlants(await res.json());
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  console.log("plants list", plants);

  useEffect(() => {
    loadCategories();
    loadPlants();
  }, [loadCategories, loadPlants]);

  // Cây chưa bị xóa mềm
  const activePlants = useMemo(
    () => plants.filter((p) => !p.isDeleted),
    [plants],
  );

  /* ---------- Thao tác ---------- */

  const handleEditCategory = (c: PlantCategoryResponse) => {
    setIsOpenPlantCateDetailModal(false);
    setOnEditPlantCate(c);
    setIsOpenEditPlantCateModal(true);
  };

  const handleDeleteCategory = async (c: PlantCategoryResponse) => {
    try {
      const res = await fetch(`${API_BASE}/plant-types/${c.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        message.success("Đã xóa loại cây");
        setIsOpenPlantCateDetailModal(false);
        await loadCategories();
      } else {
        message.error(
          (await res.text().catch(() => "")) || "Xóa loại cây thất bại",
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditPlant = (p: PlantResponse) => {
    setIsOpenDetailModal(false);
    setOnEditPlant(p);
    setIsOpenEditPlantModal(true);
  };

  const handleDeletePlant = async (p: PlantResponse) => {
    try {
      const res = await fetch(`${API_BASE}/plants/${p.id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (res.ok) {
        message.success("Đã xóa cây");
        setIsOpenDetailModal(false);
        await loadPlants();
      } else {
        message.error((await res.text().catch(() => "")) || "Xóa cây thất bại");
      }
    } catch (err) {
      console.error(err);
      message.error("Không thể kết nối tới máy chủ");
    }
  };

  /* ---------- KPI ---------- */

  const avgWatering =
    categories.length > 0
      ? Math.round(
          categories.reduce((s, c) => s + c.wateringIntervalDay, 0) /
            categories.length,
        )
      : 0;

  const kpis: Kpi[] = [
    {
      label: "Cây đã trồng",
      value: activePlants.length,
      icon: Sprout,
      iconCls: "bg-emerald-50 text-emerald-600",
      note: "Cây do người dùng thêm",
    },
    {
      label: "Danh mục loài cây",
      value: categories.length,
      icon: Leaf,
      iconCls: "bg-sky-50 text-sky-600",
      note: "Loài cây trong hệ thống",
    },
    {
      label: "Chu kỳ tưới trung bình",
      value: `${avgWatering} ngày`,
      icon: Droplets,
      iconCls: "bg-amber-50 text-amber-600",
      note: "Tính trên tất cả loại cây",
    },
    {
      label: "Loại đất",
      value: new Set(categories.map((c) => c.soilType).filter(Boolean)).size,
      icon: Layers,
      iconCls: "bg-purple-50 text-purple-600",
      note: "Số loại đất đang dùng",
    },
  ];

  const tabOptions = (Object.keys(TAB_LABEL) as TabKey[]).map((key) => {
    const count =
      key === "plant-types" ? categories.length : activePlants.length;
    const active = tab === key;
    return {
      value: key,
      label: (
        <span className="flex items-center gap-2 px-1 py-0.5 text-sm">
          {TAB_LABEL[key]}
          <span
            className={`rounded-md px-1.5 text-xs font-semibold tabular-nums ${
              active
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-200/70 text-slate-500"
            }`}
          >
            {count.toLocaleString("vi-VN")}
          </span>
        </span>
      ),
      onClick: () => setTab(key),
    };
  });

  return (
    <div className="admin_plant_category">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex w-fit items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold tracking-wider text-emerald-700 uppercase">
            <Sprout className="mr-1 inline-block h-3.5 w-3.5" />
            Quản lý
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
            Quản lý danh mục cây trồng
          </h1>
          <p className="text-sm text-slate-600">
            Thêm, cập nhật loài cây và theo dõi các cây đã được trồng.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-600 shadow-xs transition-colors duration-200 hover:scale-101 hover:cursor-pointer hover:bg-emerald-200"
          >
            <FilePlus className="h-3.5 w-3.5" />
            <span>Nhập từ Excel</span>
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors duration-200 hover:scale-101 hover:cursor-pointer hover:bg-emerald-700"
            onClick={() => {
              if (tab === "plant-types") {
                setIsOpenAddPlantCateModal(true);
              } else {
                setIsOpenAddPlantModal(true);
              }
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{TAB_BUTTON_LABEL[tab]}</span>
          </button>
        </div>
      </div>

      {/* KPI */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="space-y-2 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  {k.label}
                </span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${k.iconCls}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="text-3xl font-black text-slate-900">
                {k.value}
              </div>
              <div className="text-xs font-medium text-slate-500">{k.note}</div>
            </div>
          );
        })}
      </div>

      {/* MAIN */}
      <main className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
        <ConfigProvider
          locale={viVN}
          theme={{
            token: {
              colorPrimary: "#10b981",
              borderRadius: 10,
              fontFamily: "inherit",
            },
            components: {
              Table: {
                headerBg: "#f0f8f4",
                headerColor: "#64748b",
                headerSplitColor: "transparent",
                headerSortActiveBg: "#e6f4ec",
                rowHoverBg: "#f8fafc",
                rowSelectedBg: "#ecfdf5",
                rowSelectedHoverBg: "#d1fae5",
                borderColor: "#eef2f0",
                cellPaddingBlock: 12,
                cellPaddingInline: 16,
              },
              Segmented: {
                trackBg: "#f1f5f9",
                itemSelectedBg: "#ffffff",
                itemSelectedColor: "#0f172a",
                itemColor: "#64748b",
              },
              Pagination: {
                itemActiveBg: "#10b981",
                itemActiveColor: "#ffffff",
              },
            },
          }}
        >
          <style>{PLANT_TABLE_CSS}</style>

          <div className="border-b border-slate-100 px-4 py-3">
            <Segmented
              value={tab}
              onChange={(v) => setTab(v as TabKey)}
              options={tabOptions}
            />
          </div>

          {tab === "plant-types" ? (
            <PlantCategoryTable
              key="categories"
              categories={categories}
              onEdit={handleEditCategory}
              onDelete={handleDeleteCategory}
              setOpenPlantCateDetailModal={setIsOpenPlantCateDetailModal}
              setOnViewDetailPlantCate={setOnViewDetailPlantCate}
            />
          ) : (
            <PlantTable
              key="plants"
              plants={activePlants}
              categories={categories}
              onEdit={handleEditPlant}
              onDelete={handleDeletePlant}
              setOnViewDetail={setOnViewDetailPlant}
              setIsOpenDetailModal={setIsOpenDetailModal}
            />
          )}
        </ConfigProvider>
      </main>

      {/* MODAL CHI TIẾT CÂY TRỒNG */}
      <PlantDetail
        plant={onViewDetailPlant}
        isOpen={isOpenDetailModal}
        onClose={() => setIsOpenDetailModal(false)}
        onEdit={handleEditPlant}
        onDelete={handleDeletePlant}
      />

      {/* MODAL CHI TIẾT LOẠI CÂY */}
      <PlantCategoryDetail
        plantCategory={onViewDetailPlantCate}
        isOpen={isOpenPlantCateDetailModal}
        onClose={() => setIsOpenPlantCateDetailModal(false)}
        onEdit={handleEditCategory}
        onDelete={handleDeleteCategory}
      />

      {/* MODAL CHỈNH SỬA LOẠI CÂY */}
      <PlantCategoryEdit
        plantCategory={onEditPlantCate}
        isOpen={isOpenEditPlantCateModal}
        onClose={() => setIsOpenEditPlantCateModal(false)}
        onSaved={loadCategories}
      />

      {/* MODAL THÊM LOẠI CÂY */}
      <PlantCategoryAdd
        isOpen={isOpenAddPlantCateModal}
        onClose={() => setIsOpenAddPlantCateModal(false)}
        onSaved={loadCategories}
      />
      <PlantAdd
        categories={categories}
        isOpen={isOpenAddPlantModal}
        onClose={() => setIsOpenAddPlantModal(false)}
        onSaved={loadPlants}
      />
      <PlantEdit
        plant={onEditPlant}
        categories={categories}
        isOpen={isOpenEditPlantModal}
        onClose={() => setIsOpenEditPlantModal(false)}
        onSaved={loadPlants}
      />
    </div>
  );
}
