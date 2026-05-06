import Link from "next/link";

import { ThemeToggle } from "./app/theme-toggle";

const tableSignals = [
  {
    title: "Session Prep",
    copy: "Scene outlines, NPC cues, and encounter notes laid out before the first roll.",
    tone: "amber",
  },
  {
    title: "Private Canon",
    copy: "Truths only the DM knows. Faction secrets, hidden timelines, reveal triggers.",
    tone: "plum",
  },
  {
    title: "Player Reveals",
    copy: "Handouts, maps, and lore staged for the moment they matter most.",
    tone: "coral",
  },
] as const;

const tableFeatures = [
  ["Campaign Memory", "Every NPC, location, and thread \u2014 linked and searchable"],
  ["Session Toolkit", "Scene prep, initiative, handouts, all in one view"],
  ["DM-Only Canon", "Private notes that never leak to the player side"],
] as const;

const worldBuilding = [
  ["Faction Clocks", "Track the forces moving behind the scenes between sessions"],
  ["Linked Atlas", "Locations, NPCs, and lore entries that reference each other"],
  ["Player Journals", "What your party knows, in their own words"],
  ["Session Archive", "A running record of every session, searchable by thread"],
] as const;

export default function Home() {
  return (
    <main className="app-shell">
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

      <div className="workspace">
        <section aria-labelledby="hero-title" className="panel command-panel">
          <p className="section-title">For game masters who run long campaigns</p>
          <h1 className="hero-title" id="hero-title">
            Your table, remembered.
          </h1>
          <p className="hero-copy">
            Realmory keeps the full weight of your campaign &mdash; every NPC, faction, secret, and session &mdash;
            organized and ready for the next time you sit down. Built for DMs who run worlds that last.
          </p>

          <div className="hero-actions">
            <Link className="realmory-button realmory-button--primary" href="/sign-up">
              Start your table
            </Link>
            <Link className="realmory-button realmory-button--ghost" href="/sign-in">
              Sign in
            </Link>
          </div>

          <div aria-label="What Realmory does" className="session-board">
            {tableSignals.map((signal) => (
              <article className="signal" data-tone={signal.tone} key={signal.title}>
                <strong>{signal.title}</strong>
                <p>{signal.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <aside className="side-stack">
          <section aria-labelledby="features-title" className="panel compact-panel">
            <p className="section-title" id="features-title">
              What you get
            </p>
            <div className="list">
              {tableFeatures.map(([title, detail]) => (
                <div className="list-row" key={title}>
                  <div>
                    <strong>{title}</strong>
                    <span>{detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="world-title" className="panel compact-panel">
            <p className="section-title" id="world-title">
              A world that grows
            </p>
            <div className="map-grid">
              {worldBuilding.map(([title, detail]) => (
                <div className="map-cell" key={title}>
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
