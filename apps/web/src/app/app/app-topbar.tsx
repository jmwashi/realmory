import Link from "next/link";

import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

type NavItem = {
  current?: boolean;
  href: string;
  label: string;
};

type AppTopbarProps = {
  navItems?: NavItem[];
  userEmail: string;
  userName: string | null;
};

export function AppTopbar({ navItems = [], userEmail, userName }: AppTopbarProps) {
  return (
    <header className="topbar">
      <Link aria-label="Realmory campaigns" className="brand" href="/app">
        <span aria-hidden="true" className="brand-mark">
          R
        </span>
        <span>Realmory</span>
      </Link>

      <nav aria-label="Primary navigation" className="main-nav">
        {navItems.map((item) => (
          <Link
            aria-current={item.current ? "page" : undefined}
            href={item.href}
            key={item.href + item.label}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="topbar-actions">
        <ThemeToggle />
        <UserMenu userEmail={userEmail} userName={userName} />
      </div>
    </header>
  );
}
