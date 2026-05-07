import Link from "next/link";
import {
  BookOpen,
  EyeOff,
  Map,
  Brain,
  Layers,
  Lock,
  Clock,
  MapPin,
  BookMarked,
  Archive,
} from "lucide-react";

import { ThemeToggle } from "./app/theme-toggle";

import type { LucideIcon } from "lucide-react";

const tableSignals = [
  {
    title: "Session Prep",
    copy: "Scene outlines, NPC cues, and encounter notes laid out before the first roll.",
    tone: "brass",
    icon: BookOpen,
  },
  {
    title: "Private Canon",
    copy: "Truths only the DM knows. Faction secrets, hidden timelines, reveal triggers.",
    tone: "slate",
    icon: EyeOff,
  },
  {
    title: "Player Reveals",
    copy: "Handouts, maps, and lore staged for the moment they matter most.",
    tone: "rust",
    icon: Map,
  },
] as const;

const tableFeatures: readonly [string, string, LucideIcon][] = [
  ["Campaign Memory", "Every NPC, location, and thread — linked and searchable", Brain],
  ["Session Toolkit", "Scene prep, initiative, handouts, all in one view", Layers],
  ["DM-Only Canon", "Private notes that never leak to the player side", Lock],
];

const worldBuilding: readonly [string, string, LucideIcon][] = [
  ["Faction Clocks", "Track the forces moving behind the scenes between sessions", Clock],
  ["Linked Atlas", "Locations, NPCs, and lore entries that reference each other", MapPin],
  ["Player Journals", "What your party knows, in their own words", BookMarked],
  ["Session Archive", "A running record of every session, searchable by thread", Archive],
];

export default function Home() {
  return (
    <main className="r-root r-ledger" style={{ minHeight: "100vh" }}>
      {/* Topbar */}
      <header style={{
        display: "flex", alignItems: "center", padding: "14px 32px",
        borderBottom: "1px solid var(--line)", background: "var(--panel)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 28, height: 28, borderRadius: 6, background: "linear-gradient(135deg, #c89a4a, #8a5a18)",
            color: "#fff", fontFamily: "var(--font-serif)", fontStyle: "italic", fontSize: 16, fontWeight: 400,
          }}>R</span>
          <span style={{ fontFamily: "var(--font-serif)", fontSize: 17, fontWeight: 400, color: "var(--ink)" }}>Realmory</span>
        </div>

        <nav style={{ flex: 1 }} />

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <ThemeToggle />
          <Link className="btn ghost" href="/sign-in">Sign in</Link>
          <Link className="btn primary" href="/sign-up">Start your table</Link>
        </div>
      </header>

      {/* Hero */}
      <section style={{ textAlign: "center", padding: "80px 32px 48px", maxWidth: 680, margin: "0 auto" }}>
        <div className="eyebrow" style={{ marginBottom: 12 }}>For game masters who run long campaigns</div>
        <h1 className="display" style={{ margin: 0, fontSize: 52, lineHeight: 1.02 }}>
          Your table, <em>remembered.</em>
        </h1>
        <p style={{ margin: "16px 0 0", color: "var(--ink-2)", fontSize: 15, lineHeight: 1.7, maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>
          Realmory keeps the full weight of your campaign &mdash; every NPC, faction, secret, and
          session &mdash; organized and ready for the next time you sit down. Built for DMs who
          run worlds that last.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 28 }}>
          <Link className="btn primary" href="/sign-up">Start your table</Link>
          <Link className="btn ghost" href="/sign-in">Sign in</Link>
        </div>
      </section>

      {/* Signal cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, maxWidth: 960, margin: "0 auto", padding: "0 32px 48px" }}>
        {tableSignals.map((signal) => {
          const Icon = signal.icon;
          return (
            <div className="panel" key={signal.title} style={{ padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <span className={`pill ${signal.tone}`}><Icon size={11} /> {signal.title}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>{signal.copy}</p>
            </div>
          );
        })}
      </div>

      {/* Features */}
      <section style={{ maxWidth: 680, margin: "0 auto", padding: "32px 32px 48px" }}>
        <h2 className="display" style={{ fontSize: 30, margin: "0 0 20px", textAlign: "center" }}>What you get</h2>
        <div style={{ display: "grid", gap: 12 }}>
          {tableFeatures.map(([title, detail, Icon]) => (
            <div className="panel" key={title} style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ color: "var(--accent)" }}><Icon size={18} /></span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{title}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-2)" }}>{detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* World building */}
      <section style={{ maxWidth: 960, margin: "0 auto", padding: "0 32px 80px" }}>
        <h2 className="display" style={{ fontSize: 30, margin: "0 0 20px", textAlign: "center" }}>A world that grows</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
          {worldBuilding.map(([title, detail, Icon]) => (
            <div className="panel" key={title} style={{ padding: "16px 18px", display: "flex", alignItems: "flex-start", gap: 12 }}>
              <span style={{ color: "var(--brass)", marginTop: 2 }}><Icon size={16} /></span>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{title}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-2)", marginTop: 2 }}>{detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
