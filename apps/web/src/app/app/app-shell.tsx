"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useDiceRollerSafe } from "@/components/dice-roller-provider";
import { useSessionPanelSafe } from "@/components/session-panel-provider";

import { AppSidebar } from "./app-sidebar";

type CampaignOption = {
  id: string;
  name: string;
};

type AppShellProps = {
  children: ReactNode;
  userEmail: string;
  userName: string | null;
  campaignId?: string | undefined;
  campaignName?: string | undefined;
  campaigns?: CampaignOption[] | undefined;
  /** Breadcrumb segments for the topbar. Each can be a string or { label, href } */
  crumbs?: (string | { label: string; href: string })[] | undefined;
};

export function AppShell({
  children,
  userEmail,
  userName,
  campaignId,
  campaignName,
  campaigns,
  crumbs,
}: AppShellProps) {
  return (
    <div className="app">
      <AppSidebar
        userEmail={userEmail}
        userName={userName}
        campaignId={campaignId}
        campaignName={campaignName}
        campaigns={campaigns}
      />
      <main className="main">
        <AppTopbarInner crumbs={crumbs} campaignId={campaignId} campaignName={campaignName} />
        <div className="content">{children}</div>
      </main>
    </div>
  );
}

function AppTopbarInner({
  crumbs,
  campaignId,
  campaignName,
}: {
  crumbs?: (string | { label: string; href: string })[] | undefined;
  campaignId?: string | undefined;
  campaignName?: string | undefined;
}) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setSearchQuery("");
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim() && campaignId) {
      router.push(`/campaigns/${campaignId}?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  }

  // Build clickable breadcrumbs — campaign name links to library
  const campaignCrumb = campaignName
    ? { label: campaignName, href: campaignId ? `/campaigns/${campaignId}` : undefined }
    : { label: "Realmory", href: "/app" };

  return (
    <div className="topbar">
      <div className="crumbs">
        {campaignCrumb.href ? (
          <Link href={campaignCrumb.href} style={{ color: "inherit", textDecoration: "none" }}>
            {campaignCrumb.label}
          </Link>
        ) : (
          <span>{campaignCrumb.label}</span>
        )}
        {crumbs?.map((c, i) => {
          const isLast = i === crumbs.length - 1;
          const label = typeof c === "string" ? c : c.label;
          const href = typeof c === "string" ? undefined : c.href;
          return (
            <span key={i}>
              <span className="sep"> / </span>
              {isLast || !href ? (
                <span className={isLast ? "here" : ""}>{label}</span>
              ) : (
                <Link href={href} style={{ color: "inherit", textDecoration: "none" }}>{label}</Link>
              )}
            </span>
          );
        })}
      </div>

      {searchOpen ? (
        <form onSubmit={handleSearchSubmit} className="search" style={{ cursor: "text" }}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>
          </svg>
          <input
            ref={inputRef}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entities..."
            style={{
              border: "none",
              background: "transparent",
              outline: "none",
              font: "inherit",
              color: "inherit",
              flex: 1,
              fontSize: 12,
            }}
          />
          <span className="kbd" style={{ cursor: "pointer" }} onClick={() => { setSearchOpen(false); setSearchQuery(""); }}>Esc</span>
        </form>
      ) : (
        <button
          className="search"
          onClick={() => setSearchOpen(true)}
          style={{ cursor: "pointer", border: "none", textAlign: "left" }}
          type="button"
        >
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>
          </svg>
          <span>Search the realm…</span>
          <span className="kbd">⌘K</span>
        </button>
      )}

      <CampaignTopbarActions />
      <button className="topbar-act" title="Notifications" type="button">
        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 004 0"/>
        </svg>
      </button>
    </div>
  );
}

/** Renders dice roller + session panel toggle buttons only when inside campaign context. */
function CampaignTopbarActions() {
  const dice = useDiceRollerSafe();
  const session = useSessionPanelSafe();

  if (!dice && !session) return null;

  return (
    <>
      {dice && (
        <button
          className="topbar-act"
          title="Dice roller (⌘D)"
          type="button"
          onClick={dice.toggleRoller}
        >
          {/* Dice d20 icon */}
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </button>
      )}
      {session && (
        <button
          className="topbar-act"
          title="Session panel (⌘J)"
          type="button"
          onClick={session.togglePanel}
          style={{ position: "relative" }}
        >
          {/* Panel right icon */}
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M15 3v18" />
          </svg>
          {session.activeSession && (
            <span
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "var(--accent)",
              }}
            />
          )}
        </button>
      )}
    </>
  );
}
