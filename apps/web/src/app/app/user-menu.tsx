"use client";

import { ChevronDown, LogOut, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { authClient } from "@/lib/auth-client";

type UserMenuProps = {
  userEmail: string;
  userName: string | null;
};

export function UserMenu({ userEmail, userName }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const initials = (userName || userEmail).slice(0, 2).toUpperCase();
  const displayName = userName || userEmail.split("@")[0];

  const handleSignOut = useCallback(async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }, [router]);

  return (
    <div ref={menuRef} style={{ position: "relative" }}>
      <button
        aria-expanded={open}
        aria-haspopup="true"
        className="btn ghost sm"
        onClick={() => setOpen(!open)}
        style={{ display: "flex", alignItems: "center", gap: 6 }}
        type="button"
      >
        <span className="avatar" style={{ width: 22, height: 22, fontSize: 9 }}>{initials}</span>
        <span style={{ fontSize: 12, fontWeight: 500 }}>{displayName}</span>
        <ChevronDown aria-hidden="true" size={12} />
      </button>

      {open && (
        <div role="menu" style={{
          position: "absolute", top: "calc(100% + 6px)", right: 0, minWidth: 160,
          background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 8,
          boxShadow: "var(--shadow)", padding: 4, zIndex: 100,
        }}>
          <a href="/app/settings" role="menuitem" style={{
            display: "flex", alignItems: "center", gap: 8, padding: "8px 12px",
            borderRadius: 6, fontSize: 12.5, color: "var(--ink)", textDecoration: "none",
            cursor: "pointer",
          }}>
            <Settings aria-hidden="true" size={13} />
            Settings
          </a>
          <div style={{ height: 1, background: "var(--line)", margin: "4px 8px" }} />
          <button
            onClick={() => void handleSignOut()}
            role="menuitem"
            type="button"
            style={{
              all: "unset", display: "flex", alignItems: "center", gap: 8, padding: "8px 12px",
              borderRadius: 6, fontSize: 12.5, color: "var(--rust)", cursor: "pointer", width: "100%",
              boxSizing: "border-box",
            }}
          >
            <LogOut aria-hidden="true" size={13} />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
