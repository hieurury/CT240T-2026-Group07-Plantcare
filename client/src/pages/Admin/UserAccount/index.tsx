import { useCallback, useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Download,
  TrendingUp,
  UserCheck,
  UserCog,
  UserKey,
  UserPlus,
  Users,
} from "lucide-react";
import { useAuth } from "../../../store";
import UserAccountTable from "./UserAccountTable";
import type { AccountRow } from "./UserAccountTable";
import UserAccountDetail from "./UserAccountDetail";
import UserEditModal from "./UserEditModal";

const API_BASE = "http://localhost:8081/api/admin/users";

const isAdminRole = (u: AccountRow) =>
  (u.role ?? "").toUpperCase().includes("ADMIN");

type Kpi = {
  label: string;
  value: number;
  icon: LucideIcon;
  iconCls: string;
  valueCls?: string;
  note: string;
  noteCls: string;
  trend?: boolean;
};

export default function AdminUserAccountPage() {
  const { token } = useAuth();
  const [accountList, setAccountList] = useState<AccountRow[]>([]);

  // Chi tiết: lưu email để luôn lấy bản ghi mới nhất từ danh sách
  const [detailEmail, setDetailEmail] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Chỉnh sửa
  const [editing, setEditing] = useState<AccountRow | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const detailUser = useMemo(
    () => accountList.find((u) => u.email === detailEmail) ?? null,
    [accountList, detailEmail],
  );

  // Tải danh sách người dùng
  useEffect(() => {
    const controller = new AbortController();

    const fetchAllUsers = async () => {
      try {
        const res = await fetch(API_BASE, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });
        if (res.ok) setAccountList(await res.json());
      } catch (err) {
        if ((err as Error).name !== "AbortError") console.error(err);
      }
    };

    fetchAllUsers();
    return () => controller.abort();
  }, [token]);

  /* ---------- Xem chi tiết ---------- */

  const openDetail = useCallback((u: AccountRow) => {
    setDetailEmail(u.email);
    setDetailOpen(true);
  }, []);

  const closeDetail = () => setDetailOpen(false);

  /* ---------- Chỉnh sửa ---------- */

  const openEdit = (u: AccountRow) => {
    setDetailOpen(false);
    setEditing(u);
    setEditOpen(true);
  };

  const saveEdit = async (updated: AccountRow) => {
    setSaving(true);
    try {
      // TODO: gọi API cập nhật tài khoản tại đây
      setAccountList((prev) =>
        prev.map((x) => (x.email === updated.email ? updated : x)),
      );
      setEditOpen(false);
    } finally {
      setSaving(false);
    }
  };

  /* ---------- Khóa / mở khóa ---------- */

  const toggleLock = async (u: AccountRow) => {
    const nextStatus = u.userStatus === "LOCKED" ? "ACTIVE" : "LOCKED";
    // TODO: gọi API khóa/mở khóa tại đây, ví dụ:
    // await fetch(`${API_BASE}/${encodeURIComponent(u.email)}/status`, { ... })
    setAccountList((prev) =>
      prev.map((x) =>
        x.email === u.email ? { ...x, userStatus: nextStatus } : x,
      ),
    );
  };

  /* ---------- KPI ---------- */

  const kpis: Kpi[] = [
    {
      label: "Tổng người dùng",
      value: accountList.length,
      icon: Users,
      iconCls: "bg-emerald-50 text-emerald-600",
      note: "↑ 8,2% so với tháng 8",
      noteCls: "text-emerald-700",
      trend: true,
    },
    {
      label: "Tài khoản đang hoạt động",
      value: accountList.filter((a) => a.userStatus === "ACTIVE").length,
      icon: UserCheck,
      iconCls: "bg-sky-50 text-sky-600",
      note: "↑ 14,6% • ~191 lượt/ngày",
      noteCls: "text-emerald-700",
      trend: true,
    },
    {
      label: "Tài khoản đang bị khóa",
      value: accountList.filter((a) => a.userStatus === "LOCKED").length,
      icon: UserKey,
      iconCls: "bg-amber-50 text-amber-600",
      note: "giảm 0,3% so với tháng 8 • ~2 tài khoản/ngày",
      noteCls: "text-slate-500",
    },
    {
      label: "Số lượng quản trị viên",
      value: accountList.filter(isAdminRole).length,
      icon: UserCog,
      iconCls: "bg-purple-50 text-purple-600",
      valueCls: "text-emerald-600",
      note: "",
      noteCls: "text-slate-500",
    },
  ];

  return (
    <div className="admin-user_manage">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex w-fit items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold tracking-wider text-emerald-700 uppercase">
            <Users className="mr-1 inline-block h-3.5 w-3.5" />
            Quản lý
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
            Quản lý tài khoản người dùng
          </h1>
          <p className="text-sm text-slate-600">
            Xem thông tin khóa{" "}
            <b className="font-semibold text-emerald-700">(lock/unlock)</b> mở
            và phân quyền cho tài khoản hệ thống.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-600 shadow-xs transition-colors duration-200 hover:scale-101 hover:cursor-pointer hover:bg-emerald-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất danh sách</span>
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors duration-200 hover:scale-101 hover:cursor-pointer hover:bg-emerald-700"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Thêm người dùng</span>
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
              <div
                className={`text-3xl font-black ${k.valueCls ?? "text-slate-900"}`}
              >
                {k.value}
              </div>
              {k.note && (
                <div
                  className={`flex items-center gap-1 text-xs font-medium ${k.noteCls}`}
                >
                  {k.trend && <TrendingUp className="h-3 w-3" />}
                  <span>{k.note}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* TABLE */}
      <div className="mt-6">
        <UserAccountTable
          accountList={accountList}
          onView={openDetail}
          onEdit={openEdit}
          onToggleLock={toggleLock}
        />
      </div>

      {/* MODAL CHI TIẾT */}
      <UserAccountDetail
        open={detailOpen}
        user={detailUser}
        onClose={closeDetail}
        onEdit={openEdit}
        onToggleLock={toggleLock}
      />

      {/* MODAL CHỈNH SỬA */}
      <UserEditModal
        open={editOpen}
        user={editing}
        saving={saving}
        onCancel={() => setEditOpen(false)}
        onSave={saveEdit}
      />
    </div>
  );
}
