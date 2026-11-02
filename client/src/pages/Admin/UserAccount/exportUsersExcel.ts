import * as XLSX from "xlsx";
import type { AccountRow } from "./UserAccountTable";

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Hoạt động",
  LOCKED: "Đã khóa",
  SUSPENDED: "Tạm ngưng",
};

const ROLE_LABEL = (role?: string) =>
  (role ?? "").toUpperCase().includes("ADMIN") ? "Quản trị viên" : "Người dùng";

const formatDateTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("vi-VN") : "";

export function exportUsersToExcel(
  users: AccountRow[],
  fileName = "danh-sach-nguoi-dung",
) {
  const rows = users.map((u, index) => ({
    STT: index + 1,
    "Họ và tên": u.fullName,
    Email: u.email,
    "Số điện thoại": u.phone ?? "",
    "Vai trò": ROLE_LABEL(u.role),
    "Trạng thái": STATUS_LABEL[u.userStatus] ?? u.userStatus,
    "Ngày tham gia": formatDateTime(u.createdAt),
    "Hoạt động gần nhất": formatDateTime(u.lastActiveAt),
    "Lượt chẩn đoán": u.diagnosisCount ?? 0,
    "Ảnh đại diện": u.avatar_url ?? "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Độ rộng cột cho dễ đọc
  worksheet["!cols"] = [
    { wch: 6 }, // STT
    { wch: 24 }, // Họ và tên
    { wch: 30 }, // Email
    { wch: 16 }, // Số điện thoại
    { wch: 16 }, // Vai trò
    { wch: 14 }, // Trạng thái
    { wch: 20 }, // Ngày tham gia
    { wch: 20 }, // Hoạt động gần nhất
    { wch: 16 }, // Lượt chẩn đoán
    { wch: 50 }, // Ảnh đại diện
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Người dùng");

  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${fileName}-${date}.xlsx`);
}
