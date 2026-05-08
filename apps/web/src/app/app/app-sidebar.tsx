"use client";

import {
  BookOpen,
  ChevronDown,
  Clock,
  Dices,
  Flag,
  Home,
  Map,
  Plus,
  Scroll,
  Settings,
  Sparkles,
  Swords,
  FileText,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useSessionPanelSafe } from "@/components/session-panel-provider";

type CampaignOption = {
  id: string;
  name: string;
};

type AppSidebarProps = {
  userEmail: string;
  userName: string | null;
  campaignId?: string | undefined;
  campaignName?: string | undefined;
  campaigns?: CampaignOption[] | undefined;
};

export function AppSidebar({ userEmail, userName, campaignId, campaignName, campaigns }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const sessionPanel = useSessionPanelSafe();
  const initials = (userName || userEmail).slice(0, 2).toUpperCase();
  const displayName = userName || userEmail.split("@")[0];
  const [showCampaignMenu, setShowCampaignMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowCampaignMenu(false);
      }
    }
    if (showCampaignMenu) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [showCampaignMenu]);

  const isActive = (id: string) => {
    if (id === "dashboard") return pathname === "/app";
    if (id === "library") return pathname?.includes("/campaigns/") && !pathname?.includes("/sessions/") && !pathname?.includes("/encounters");
    if (id === "cockpit") return pathname?.includes("/sessions/");
    if (id === "encounters") return pathname?.includes("/encounters");
    return false;
  };

  const navItems = [
    { id: "dashboard", label: "Home", icon: Home, href: "/app" },
    { id: "library", label: "Library", icon: BookOpen, href: campaignId ? `/campaigns/${campaignId}` : "/app" },
    { id: "cockpit", label: "Sessions", icon: Swords, href: campaignId ? `/campaigns/${campaignId}/sessions` : "/app" },
    { id: "encounters", label: "Encounters", icon: Dices, href: campaignId ? `/campaigns/${campaignId}/encounters` : "/app" },
  ];

  const libraryItems = [
    { label: "Characters", icon: Users, typeKey: "character" },
    { label: "Locations", icon: Map, typeKey: "location" },
    { label: "Factions", icon: Flag, typeKey: "faction" },
    { label: "Items", icon: Sparkles, typeKey: "item" },
    { label: "Lore", icon: Scroll, typeKey: "lore" },
    { label: "Notes", icon: FileText, typeKey: "note" },
  ];

  function switchCampaign(id: string) {
    setShowCampaignMenu(false);
    router.push(`/campaigns/${id}`);
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <span style={{ fontFamily: "var(--font-display, 'Instrument Serif', serif)", fontSize: 18, fontStyle: "italic" }}>R</span>
        </div>
        <span className="brand-name">Realmory</span>
        <span className="brand-sub">Pro</span>
      </div>

      <div className="campaign-switch" ref={menuRef} style={{ position: "relative" }}>
        <span className="label">Campaign</span>
        <button
          className="name"
          onClick={() => setShowCampaignMenu((v) => !v)}
          style={{ background: "none", border: "none", cursor: "pointer", width: "100%", textAlign: "left", padding: 0, font: "inherit", color: "inherit", display: "flex", alignItems: "center", gap: 6 }}
          type="button"
        >
          <span>{campaignName || "Select campaign"}</span>
          <ChevronDown size={13} className="chev" />
        </button>
        {showCampaignMenu && campaigns && campaigns.length > 0 && (
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              zIndex: 100,
              background: "var(--panel)",
              border: "1px solid var(--line)",
              borderRadius: 8,
              boxShadow: "var(--shadow)",
              marginTop: 4,
              overflow: "hidden",
            }}
          >
            {campaigns.map((c) => (
              <button
                key={c.id}
                onClick={() => switchCampaign(c.id)}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "8px 12px",
                  border: "none",
                  background: c.id === campaignId ? "var(--panel-2)" : "transparent",
                  cursor: "pointer",
                  fontSize: 12.5,
                  fontFamily: "inherit",
                  color: "var(--ink)",
                  fontWeight: c.id === campaignId ? 600 : 400,
                }}
                type="button"
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <nav className="nav">
        {navItems.map((it) => (
          <Link
            key={it.id}
            href={it.href}
            className={`nav-item ${isActive(it.id) ? "active" : ""}`}
          >
            <it.icon className="ic" size={14} />
            <span>{it.label}</span>
          </Link>
        ))}

        <div className="nav-section">Library</div>
        {libraryItems.map((it) => (
          <Link
            key={it.label}
            href={campaignId ? `/campaigns/${campaignId}?type=${it.typeKey}` : "/app"}
            className="nav-item"
          >
            <it.icon className="ic" size={14} />
            <span>{it.label}</span>
          </Link>
        ))}

        <div className="nav-section">Sessions</div>
        {campaignId && sessionPanel?.activeSession?.activeScene && (
          <Link
            href={`/campaigns/${campaignId}/sessions/${sessionPanel.activeSession.id}/live`}
            className="nav-item active-scene-nav"
          >
            <Swords className="ic" size={14} />
            <span>{sessionPanel.activeSession.activeScene.title}</span>
            <span className="pill" style={{ marginLeft: "auto", padding: "1px 6px", fontSize: 9 }}>
              Active
            </span>
          </Link>
        )}
        <Link href={campaignId ? `/campaigns/${campaignId}/sessions` : "/app"} className="nav-item">
          <Clock className="ic" size={14} />
          <span>All sessions</span>
        </Link>
        {campaignId && (
          <Link href={`/campaigns/${campaignId}/sessions?new=true`} className="nav-item">
            <Plus className="ic" size={14} />
            <span>New session</span>
          </Link>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="avatar">{initials}</div>
        <div className="who">
          {displayName}
          <small>Owner / Pro</small>
        </div>
        <Link href="/app/settings" style={{ marginLeft: "auto", color: "var(--ink-3)" }}>
          <Settings size={14} />
        </Link>
      </div>
    </aside>
  );
}
