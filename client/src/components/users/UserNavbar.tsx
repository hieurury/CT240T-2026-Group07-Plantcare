interface UserNavbarProps {
  nav_links: { label: string; to: string }[];
}

export default function UserNavbar({ nav_links }: UserNavbarProps) {
  // Tu design lai navbar moi cho dep
  return (
    <nav className="user-navbar">
      {nav_links.map((link, index) => (
        <a key={index} href={link.to} className="nav-link">
          {link.label}
        </a>
      ))}
    </nav>
  );
}
