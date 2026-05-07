import { listCampaignsForUser } from "@realmory/db";
import { systemKeyPresets } from "@realmory/domain";
import { Play, Plus, PlusCircle } from "lucide-react";
import Link from "next/link";

import { requireCurrentSession } from "@/lib/auth";
import { FlairDropCapFrame, FlairFleuron } from "@/components/flair";

import { createFirstCampaignAction } from "./actions";
import { AppShell } from "./app-shell";

export const dynamic = "force-dynamic";

// Sample data for the dashboard (matching design prototype)
const sampleThreads = [
  { t: "The Hollow Choir", s: "Last seen · S11", tone: "rust", heat: 4 },
  { t: "Mira\u2019s Lantern", s: "Charges 3/7", tone: "brass", heat: 3 },
  { t: "Brass Concord debt", s: "Due in 2 sessions", tone: "slate", heat: 2 },
  { t: "Kael\u2019s patron", s: "Dormant", tone: "", heat: 1 },
];

const sampleScenes = [
  { t: "I.   The Black Stair", s: "Atmosphere · 10–15 min", ready: true },
  { t: "II.  The Choir\u2019s Welcome", s: "Encounter · CR 7 · 4 acolytes", ready: true },
  { t: "III. The Ledger Room", s: "Investigation · 3 clues", ready: false },
  { t: "IV.  Vaelith\u2019s Court", s: "Boss · CR 12 · environmental", ready: false },
];

const sampleParty = [
  { n: "Kael Ashbourne", c: "Paladin · 8", a: "KA" },
  { n: "Sera Vex", c: "Warlock · 8", a: "SV" },
  { n: "Bren Ironward", c: "Fighter · 8", a: "BI" },
  { n: "Tessa Quill", c: "Bard · 7", a: "TQ" },
];

const sampleRecent = [
  { id: "e1", title: "Vaelith Nightwhisper", sub: "Drow archmage · The Obsidian Spire", type: "character" },
  { id: "e4", title: "Obsidian Spire", sub: "Black-glass tower · 7 floors", type: "location" },
  { id: "e7", title: "Lantern of the Lost Hour", sub: "Wondrous · Attuned to Mira", type: "item" },
  { id: "e9", title: "The Brass Concord", sub: "Merchant cabal · Neutral", type: "faction" },
];

export default async function AppPage() {
  const session = await requireCurrentSession();
  const campaigns = await listCampaignsForUser(session.user.id);
  const firstCampaign = campaigns[0];

  // If no campaigns, show the creation form
  if (campaigns.length === 0) {
    return (
      <div className="r-root r-ledger" style={{ minHeight: "100vh" }}>
        <div style={{ maxWidth: 640, margin: "0 auto", padding: "80px 24px" }}>
          <div className="panel" style={{ padding: 32 }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Your table awaits</div>
            <h1 className="display" style={{ margin: "0 0 8px", fontSize: 38 }}>
              Begin a new <em>campaign</em>.
            </h1>
            <div style={{ margin: "10px 0 20px", color: "var(--brass)" }}>
              <FlairFleuron width={180} />
            </div>
            <p style={{ margin: "0 0 24px", color: "var(--ink-2)", fontSize: 14, lineHeight: 1.6 }}>
              Every great campaign starts with a name and a place to keep it. Realmory handles the
              workspace — you bring the world.
            </p>

            <form action={createFirstCampaignAction} style={{ display: "grid", gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Workspace name</label>
                <input
                  defaultValue={`${session.user.name || "My"}'s Realm`}
                  name="workspaceName"
                  required
                  type="text"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Campaign name</label>
                <input
                  autoFocus
                  name="campaignName"
                  placeholder="e.g. The Shattered Coast"
                  required
                  type="text"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  placeholder="A sentence or two about your campaign world"
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label className="form-label">System</label>
                <select defaultValue="dnd-5e-compatible" name="systemKey">
                  {systemKeyPresets.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              <button className="btn primary" type="submit" style={{ height: 36, justifyContent: "center" }}>
                <PlusCircle size={14} />
                Create campaign
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        userEmail={session.user.email}
        userName={session.user.name}
        campaignId={firstCampaign?.campaignId}
        campaignName={firstCampaign?.campaignName}
        campaigns={campaigns.map((c) => ({ id: c.campaignId, name: c.campaignName }))}
        crumbs={["Home"]}
      >
        <DashboardContent campaignId={firstCampaign?.campaignId} />
      </AppShell>
    </div>
  );
}

function DashboardContent({ campaignId }: { campaignId?: string | undefined }) {
  return (
    <div style={{ padding: "28px 32px 48px", maxWidth: 1280, margin: "0 auto", position: "relative" }}>
      {/* Ledger watermark flair */}
      <div className="flair-watermark" style={{ top: 200, right: 40, color: "var(--brass)", opacity: 0.07 }}>
        <FlairDropCapFrame size={120} />
      </div>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>Friday · 7:30pm</div>
          <h1 className="display" style={{ margin: 0, fontSize: 54, lineHeight: 0.98, color: "var(--ink)", letterSpacing: "-0.02em" }}>
            Welcome back, <em>Game Master</em>.
          </h1>
          <div style={{ margin: "10px 0", color: "var(--brass)" }}>
            <FlairFleuron width={180} />
          </div>
          <p style={{ margin: "6px 0 0", color: "var(--ink-2)", fontSize: 14, fontWeight: 500 }}>
            Your party arrives at the Obsidian Spire in <strong style={{ color: "var(--accent)" }}>3 days</strong>. Four scenes are still loose.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link href={campaignId ? `/campaigns/${campaignId}/entities/new` : "/app"} className="btn" style={{ textDecoration: "none" }}>
            <Plus size={13} /> New entity
          </Link>
          <Link href={campaignId ? `/campaigns/${campaignId}/sessions/live` : "/app"} className="btn primary" style={{ textDecoration: "none" }}>
            <Play size={13} /> Run session
          </Link>
        </div>
      </div>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 0.9fr", gap: 16 }}>
        {/* Left: Next session */}
        <div className="panel" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div className="eyebrow">Next session · in 3 days</div>
            <span className="pill brass">Prep · 60%</span>
          </div>
          <h2 className="display" style={{ margin: "0 0 4px", fontSize: 28, color: "var(--ink)" }}>
            Session 12 — Into the Spire
          </h2>
          <p className="drop-cap" style={{ margin: "0 0 18px", color: "var(--ink-2)", fontSize: 13.5, lineHeight: 1.65 }}>
            The party ascends to confront Vaelith. Four scenes drafted, two need encounter rosters.
            Encounter difficulty trends hard — adjust if Tessa is still concentrating on Polymorph.
          </p>

          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 18 }}>
            <StatBox label="Scenes" value="4" sub="2 ready" />
            <StatBox label="Encounters" value="2" sub="1 missing CR" />
            <StatBox label="Handouts" value="3" sub="all uploaded" tone="ok" />
            <StatBox label="NPCs queued" value="7" sub="" />
          </div>

          {/* Scene plan */}
          <div className="eyebrow" style={{ marginBottom: 8 }}>Scene plan</div>
          <div style={{ display: "grid", gap: 6 }}>
            {sampleScenes.map((s, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "8px 10px",
                border: "1px solid var(--line)", borderRadius: 6, background: "var(--bg-2)"
              }}>
                <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)", width: 20 }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ fontSize: 13.5, fontWeight: 600, flex: 1 }}>{s.t}</span>
                <span style={{ fontSize: 12, color: "var(--ink-3)" }}>{s.s}</span>
                <span className={`pill ${s.ready ? "" : "muted"}`} style={{ padding: "1px 7px" }}>
                  {s.ready ? "Ready" : "Draft"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          {/* Threads in motion */}
          <div className="panel" style={{ padding: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Threads in motion</div>
            {sampleThreads.map((t, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "8px 0",
                borderTop: i ? "1px solid var(--line)" : "none"
              }}>
                <span className={`pill ${t.tone}`} style={{ width: 8, height: 8, padding: 0, borderRadius: "50%" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{t.t}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{t.s}</div>
                </div>
                <HeatBar level={t.heat} />
              </div>
            ))}
          </div>

          {/* Recent in canon */}
          <div className="panel" style={{ padding: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Recent in canon</div>
            {sampleRecent.map((e) => (
              <Link key={e.id} href={campaignId ? `/campaigns/${campaignId}/entities/${e.id}` : "/app"} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "7px 0",
                borderTop: "1px solid var(--line)", cursor: "pointer", textDecoration: "none", color: "inherit"
              }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{e.title}</div>
                  <div style={{ fontSize: 11, color: "var(--ink-3)" }}>{e.sub}</div>
                </div>
                <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-3)" }}>{e.type}</span>
              </Link>
            ))}
          </div>

          {/* Party */}
          <div className="panel" style={{ padding: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Party</div>
            <div style={{ display: "grid", gap: 8 }}>
              {sampleParty.map((p, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div className="avatar" style={{ background: "var(--slate-tint)", color: "var(--slate)" }}>{p.a}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{p.n}</div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)" }}>{p.c}</div>
                  </div>
                  <span className="chip"><span className="dot" style={{ background: "var(--accent)" }} />online</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, sub, tone }: { label: string; value: string; sub: string; tone?: string }) {
  return (
    <div style={{ padding: "12px 14px", border: "1px solid var(--line)", borderRadius: 6, background: "var(--bg-2)" }}>
      <div className="eyebrow" style={{ marginBottom: 4, fontSize: 9.5 }}>{label}</div>
      <div className="mono" style={{ fontSize: 22, fontWeight: 600, color: "var(--ink)", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: tone === "ok" ? "var(--accent)" : "var(--ink-3)", marginTop: 4 }}>{sub || "\u00a0"}</div>
    </div>
  );
}

function HeatBar({ level }: { level: number }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} style={{
          width: 4, height: 12, borderRadius: 1,
          background: i <= level ? "var(--accent)" : "var(--line-2)"
        }} />
      ))}
    </div>
  );
}
