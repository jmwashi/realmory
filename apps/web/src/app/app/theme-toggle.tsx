"use client";

import { useCallback, useState } from "react";

const themes = [
  { id: "atlas", name: "Atlas", color: "#4ec3b4", desc: "Petrol & brass" },
  { id: "ledger", name: "Ledger", color: "#1f5c52", desc: "Ivory & ink" },
  { id: "cinder", name: "Cinder", color: "#e8a04e", desc: "Near-black & ember" },
] as const;

export function ThemeToggle() {
  const [active, setActive] = useState("ledger");

  const switchTheme = useCallback((id: string) => {
    // All themes render Ledger for now
    setActive(id);
    localStorage.setItem("realmory-theme", id);
    // When other themes are implemented, swap class:
    // document.documentElement.className = document.documentElement.className.replace(/r-\w+/g, '').trim() + ` r-root r-${id}`;
  }, []);

  return (
    <div style={{ display: "flex", gap: 4 }}>
      {themes.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => switchTheme(t.id)}
          title={`${t.name} — ${t.desc}`}
          style={{
            width: 22,
            height: 22,
            borderRadius: 4,
            border: `1.5px solid ${active === t.id ? "var(--ink)" : "var(--line)"}`,
            background: t.color,
            cursor: "pointer",
            opacity: active === t.id ? 1 : 0.5,
            transition: "opacity 120ms, border-color 120ms",
          }}
        />
      ))}
    </div>
  );
}
