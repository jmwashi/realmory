import { Button } from "@realmory/ui";
import Link from "next/link";

const sessionSignals = [
  {
    title: "Opening Scene",
    copy: "Harbor bells, missing courier, and a quiet warning from the dockmaster.",
    tone: "amber",
  },
  {
    title: "Private Canon",
    copy: "The courier's satchel is already in faction hands. Keep player-facing notes clean.",
    tone: "plum",
  },
  {
    title: "Ready Reveal",
    copy: "Moonlit warehouse map and two witness handouts are staged for the party portal.",
    tone: "coral",
  },
] as const;

const prepRows = [
  ["Session 18", "Tonight, 7:30 PM", "Ready"],
  ["Faction clocks", "3 active fronts", "Review"],
  ["Unresolved links", "5 campaign mentions", "Triage"],
] as const;

const atlasCells = [
  ["Blackwater Quay", "Smugglers, old shrine, salt-stained ledgers"],
  ["The Ashen Cabinet", "Civic patrons with a private inheritance war"],
  ["Mira Voss", "Courier contact, last seen under the bell tower"],
  ["Moon Gate", "Locked route into the flooded undercity"],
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

        <nav aria-label="Primary navigation" className="main-nav">
          <a aria-current="page" href="/">
            Command
          </a>
          <a href="/">Campaigns</a>
          <a href="/">Library</a>
          <a href="/">Players</a>
        </nav>

        <Link className="realmory-button realmory-button--primary" href="/sign-up">
          New campaign
        </Link>
      </header>

      <div className="workspace">
        <section aria-labelledby="command-title" className="panel command-panel">
          <p className="section-title">Game master cockpit</p>
          <h1 className="hero-title" id="command-title">
            Keep the campaign brain alive at the table.
          </h1>
          <p className="hero-copy">
            Realmory starts with a focused command surface for session prep, private canon,
            player-safe reveals, and linked campaign memory.
          </p>

          <div className="hero-actions">
            <Link className="realmory-button realmory-button--primary" href="/sign-in">
              Open tonight
            </Link>
            <Button type="button" variant="secondary">
              Import pack
            </Button>
          </div>

          <div aria-label="Session signals" className="session-board">
            {sessionSignals.map((signal) => (
              <article className="signal" data-tone={signal.tone} key={signal.title}>
                <strong>{signal.title}</strong>
                <p>{signal.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <aside className="side-stack">
          <section aria-labelledby="prep-title" className="panel compact-panel">
            <p className="section-title" id="prep-title">
              Prep Queue
            </p>
            <div className="list">
              {prepRows.map(([title, meta, status]) => (
                <div className="list-row" key={title}>
                  <div>
                    <strong>{title}</strong>
                    <span>{meta}</span>
                  </div>
                  <span className="status">{status}</span>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="atlas-title" className="panel compact-panel">
            <p className="section-title" id="atlas-title">
              Linked Atlas
            </p>
            <div className="map-grid">
              {atlasCells.map(([title, detail]) => (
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
