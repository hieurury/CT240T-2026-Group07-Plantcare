import UserNavbar from "./UserNavbar";

export default function UserHeader() {
  const nav_links = [
    {
      label: "Trang chủ",
      to: "/",
    },
    {
      label: "Vườn cây của tôi",
      to: "/my-garden",
    },
    {
      label: "Cẩm nang cây trồng",
      to: "/plant-guide",
    },
    {
      label: "Bác sĩ AI (Chẩn đoán)",
      to: "/diagnose",
    },
    {
      label: "Tài khoản",
      to: "/account",
    },
  ];
  return (
    <header className="user-header border border-gray-300 p-3">
      Header User
      <UserNavbar nav_links={nav_links} />
    </header>
  );
}
