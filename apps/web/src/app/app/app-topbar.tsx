// Legacy AppTopbar — now integrated into AppShell.
// This file remains for backward compat with settings page and other pages
// that haven't switched to the new shell yet.

import Link from "next/link";

import { ThemeToggle } from "./theme-toggle";

type NavItem = {
  current?: boolean;
  href: string;
  label: string;
};

type AppTopbarProps = {
  navItems?: NavItem[];
  userEmail?: string;
  userName?: string | null;
};

export function AppTopbar({ navItems = [] }: AppTopbarProps) {
  return (
    <div className="topbar">
      <div className="crumbs">
        <Link href="/app" style={{ color: "var(--ink-3)", textDecoration: "none" }}>
          Realmory
        </Link>
        {navItems.map((item) => (
          <span key={item.href + item.label}>
            <span className="sep"> / </span>
            <Link
              href={item.href}
              className={item.current ? "here" : ""}
              style={{ color: item.current ? "var(--ink)" : "var(--ink-3)", textDecoration: "none" }}
            >
              {item.label}
            </Link>
          </span>
        ))}
      </div>
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
        <ThemeToggle />
      </div>
    </div>
  );
}
