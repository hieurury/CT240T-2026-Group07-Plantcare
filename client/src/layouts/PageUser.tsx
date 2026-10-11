import UserFooter from "../components/users/UserFooter";
import UserHeader from "../components/users/UserHeader";
import UserMainContent from "../components/users/UserMainContent";

export default function PageUser() {
  return (
    <div className="page-user grid grid-rows-[auto_1fr_auto] min-h-screen">
      {/* LAYOUT USER */}
      {/* HEADER USER */}
      <UserHeader />

      {/* CONTENT USER */}
      <UserMainContent />

      {/* FOOTER USER */}
      <UserFooter />
    </div>
  );
}
