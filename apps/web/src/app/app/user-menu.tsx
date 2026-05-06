"use client";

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
        className="user-menu-trigger"
        onClick={() => setOpen(!open)}
        type="button"
      >
        <span className="user-avatar">{initials}</span>
        <span className="user-menu-name">{displayName}</span>
      </button>

      {open && (
        <div className="user-dropdown" role="menu">
          <a className="user-dropdown-item" href="/app/settings" role="menuitem">
            Settings
          </a>
          <div className="user-dropdown-separator" />
          <button
            className="user-dropdown-item user-dropdown-item--danger"
            onClick={() => void handleSignOut()}
            role="menuitem"
            type="button"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
