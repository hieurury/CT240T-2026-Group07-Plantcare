import { NavLink } from "react-router-dom";

interface UserNavbarProps {
  nav_links: { label: string; to: string }[];
}

export default function UserNavbar({ nav_links }: UserNavbarProps) {
  return (
    <nav className="user-navbar flex items-center gap-1 sm:gap-2">
      {nav_links.map((link, index) => (
        <NavLink
          key={index}
          to={link.to}
          className={({ isActive }) =>
            `px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
              isActive
                ? "bg-emerald-50 text-emerald-700 font-semibold shadow-xs"
                : "text-slate-600 hover:text-emerald-700 hover:bg-slate-50"
            }`
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
