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
import {
  FadeIn,
  FadeInSection,
  StaggerChildren,
  StaggerItem,
} from "./landing-motion";

import type { LucideIcon } from "lucide-react";

const tableSignals = [
  {
    title: "Session Prep",
    copy: "Scene outlines, NPC cues, and encounter notes laid out before the first roll.",
    tone: "amber",
    icon: BookOpen,
  },
  {
    title: "Private Canon",
    copy: "Truths only the DM knows. Faction secrets, hidden timelines, reveal triggers.",
    tone: "plum",
    icon: EyeOff,
  },
  {
    title: "Player Reveals",
    copy: "Handouts, maps, and lore staged for the moment they matter most.",
    tone: "coral",
    icon: Map,
  },
] as const;

const tableFeatures: readonly [string, string, LucideIcon][] = [
  ["Campaign Memory", "Every NPC, location, and thread \u2014 linked and searchable", Brain],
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
    <main className="app-shell landing">
      <header className="topbar">
        <a aria-label="Realmory home" className="brand" href="/">
          <span aria-hidden="true" className="brand-mark">
            R
          </span>
          <span>Realmory</span>
        </a>

        <nav aria-label="Primary navigation" className="main-nav" />

        <div className="topbar-actions">
          <ThemeToggle />
          <Link className="realmory-button realmory-button--ghost" href="/sign-in">
            Sign in
          </Link>
          <Link className="realmory-button realmory-button--primary" href="/sign-up">
            Start your table
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="landing-hero">
        <div aria-hidden="true" className="hero-glow" />
        <FadeIn>
          <p className="landing-overline">For game masters who run long campaigns</p>
          <h1 className="landing-title">Your table, remembered.</h1>
          <p className="landing-copy">
            Realmory keeps the full weight of your campaign &mdash; every NPC, faction, secret, and
            session &mdash; organized and ready for the next time you sit down. Built for DMs who
            run worlds that last.
          </p>
          <div className="landing-actions">
            <Link className="realmory-button realmory-button--primary" href="/sign-up">
              Start your table
            </Link>
            <Link className="realmory-button realmory-button--ghost" href="/sign-in">
              Sign in
            </Link>
          </div>
        </FadeIn>
      </section>

      {/* Signal cards */}
      <StaggerChildren className="landing-signals">
        {tableSignals.map((signal) => {
          const Icon = signal.icon;
          return (
            <StaggerItem
              className="signal-card"
              data-tone={signal.tone}
              key={signal.title}
            >
              <div className="signal-card-icon">
                <Icon size={20} />
              </div>
              <strong>{signal.title}</strong>
              <p>{signal.copy}</p>
            </StaggerItem>
          );
        })}
      </StaggerChildren>

      {/* Features */}
      <FadeInSection className="landing-section">
        <h2 className="landing-heading">What you get</h2>
        <div className="feature-list">
          {tableFeatures.map(([title, detail, Icon]) => (
            <div className="feature-row" key={title}>
              <div className="feature-row-icon">
                <Icon size={20} />
              </div>
              <div>
                <strong>{title}</strong>
                <span>{detail}</span>
              </div>
            </div>
          ))}
        </div>
      </FadeInSection>

      {/* World building */}
      <FadeInSection className="landing-section">
        <h2 className="landing-heading">A world that grows</h2>
        <div className="landing-world-grid">
          {worldBuilding.map(([title, detail, Icon]) => (
            <div className="world-cell" key={title}>
              <div className="world-cell-icon">
                <Icon size={18} />
              </div>
              <strong>{title}</strong>
              <span>{detail}</span>
            </div>
          ))}
        </div>
      </FadeInSection>
    </main>
  );
}
