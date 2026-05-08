import { CalendarClock, Play, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getCampaignForUser,
  listCampaignSessionsForUser,
  listCampaignsForUser,
} from "@realmory/db";

import { requireCurrentSession } from "@/lib/auth";
import { FlairFleuron } from "@/components/flair";

import { AppShell } from "../../../app/app-shell";
import {
  createCampaignSessionAction,
  deleteCampaignSessionAction,
  setActiveCampaignSessionAction,
} from "./actions";

type SessionsPageProps = {
  params: Promise<{
    campaignId: string;
  }>;
  searchParams?: Promise<{
    status?: string;
  }>;
};

export const dynamic = "force-dynamic";

const STATUS_TONES: Record<string, string> = {
  planned: "muted",
  live: "",
  completed: "brass",
};

export default async function SessionsPage({ params, searchParams }: SessionsPageProps) {
  const { campaignId } = await params;
  const search = searchParams ? await searchParams : {};
  const authSession = await requireCurrentSession();
  const [campaign, sessions, allCampaigns] = await Promise.all([
    getCampaignForUser({
      campaignId,
      userId: authSession.user.id,
    }),
    listCampaignSessionsForUser({
      campaignId,
      userId: authSession.user.id,
    }),
    listCampaignsForUser(authSession.user.id),
  ]);

  if (!campaign) {
    notFound();
  }

  const statusFilter = search.status ?? "all";
  const filtered = statusFilter === "all"
    ? sessions
    : sessions.filter((s) => s.status === statusFilter);

  const totalScenes = sessions.reduce((n, s) => n + s.sceneCount, 0);
  const totalRolls = sessions.reduce((n, s) => n + s.diceRollCount, 0);

  return (
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        userEmail={authSession.user.email}
        userName={authSession.user.name}
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        campaigns={allCampaigns.map((c) => ({ id: c.campaignId, name: c.campaignName }))}
        crumbs={["Sessions"]}
      >
        <div style={{ padding: "24px 32px 48px", maxWidth: 1280, margin: "0 auto" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h1 className="display" style={{ margin: 0, fontSize: 46, lineHeight: 1.02, letterSpacing: 0 }}>
                <em>Sessions</em>
              </h1>
              <div style={{ margin: "8px 0 4px", color: "var(--brass)" }}>
                <FlairFleuron width={140} />
              </div>
              <p style={{ margin: "4px 0 0", color: "var(--ink-2)", fontSize: 13.5 }}>
                {sessions.length} session{sessions.length !== 1 ? "s" : ""} / {totalScenes} scene{totalScenes !== 1 ? "s" : ""} / {totalRolls} roll{totalRolls !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {/* Filter bar */}
          <div className="panel" style={{ padding: "8px 12px", marginBottom: 16, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 4, padding: 3, border: "1px solid var(--line)", borderRadius: 7, background: "var(--bg-2)" }}>
              <StatusTab href={`/campaigns/${campaignId}/sessions`} active={statusFilter === "all"} label="All" count={sessions.length} />
              <StatusTab href={`/campaigns/${campaignId}/sessions?status=planned`} active={statusFilter === "planned"} label="Planned" count={sessions.filter((s) => s.status === "planned").length} />
              <StatusTab href={`/campaigns/${campaignId}/sessions?status=live`} active={statusFilter === "live"} label="Live" count={sessions.filter((s) => s.status === "live").length} />
              <StatusTab href={`/campaigns/${campaignId}/sessions?status=completed`} active={statusFilter === "completed"} label="Completed" count={sessions.filter((s) => s.status === "completed").length} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20, alignItems: "start" }}>
            {/* Session cards */}
            <div>
              {filtered.length > 0 ? (
                <div style={{ display: "grid", gap: 10 }}>
                  {filtered.map((session) => (
                    <div
                      key={session.id}
                      className="panel"
                      style={{ padding: 16, display: "grid", gap: 8 }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`pill ${STATUS_TONES[session.status] ?? "muted"}`}>
                          {formatStatus(session.status)}
                        </span>
                        {session.sessionNumber != null && (
                          <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)", fontWeight: 600 }}>
                            #{session.sessionNumber}
                          </span>
                        )}
                        {session.scheduledAt && (
                          <span style={{ fontSize: 11, color: "var(--ink-3)", display: "flex", alignItems: "center", gap: 4 }}>
                            <CalendarClock size={11} />
                            {session.scheduledAt.toLocaleDateString()}
                          </span>
                        )}
                        <span className="mono" style={{ marginLeft: "auto", fontSize: 10.5, color: "var(--ink-4)" }}>
                          {session.sceneCount} scene{session.sceneCount !== 1 ? "s" : ""} / {session.encounterRunCount} encounter{session.encounterRunCount !== 1 ? "s" : ""} / round {session.currentRound}
                        </span>
                      </div>

                      <Link
                        href={`/campaigns/${campaignId}/sessions/${session.id}`}
                          style={{ fontSize: 16, fontWeight: 600, letterSpacing: 0, color: "inherit", textDecoration: "none" }}
                      >
                        {session.title}
                      </Link>

                      <p style={{ margin: 0, color: "var(--ink-2)", fontSize: 12.5, lineHeight: 1.55 }}>
                        {session.summary || "No session summary yet."}
                      </p>

                      <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                        <Link
                          href={`/campaigns/${campaignId}/sessions/${session.id}`}
                          className="btn sm"
                          style={{ textDecoration: "none" }}
                        >
                          Open
                        </Link>
                        <Link
                          href={`/campaigns/${campaignId}/encounters`}
                          className="btn sm"
                          style={{ textDecoration: "none" }}
                        >
                          Encounters
                        </Link>
                        {session.status !== "completed" && (
                          <form action={setActiveCampaignSessionAction}>
                            <input type="hidden" name="campaignId" value={campaignId} />
                            <input type="hidden" name="sessionId" value={session.id} />
                            <button type="submit" className="btn sm primary">
                              <Play size={11} /> Go live
                            </button>
                          </form>
                        )}
                        <form action={deleteCampaignSessionAction} style={{ marginLeft: "auto" }}>
                          <input type="hidden" name="campaignId" value={campaignId} />
                          <input type="hidden" name="sessionId" value={session.id} />
                          <button type="submit" className="btn sm ghost" title="Delete session" style={{ color: "var(--ink-4)" }}>
                            <Trash2 size={12} />
                          </button>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="panel" style={{ padding: 32, textAlign: "center" }}>
                  <div className="eyebrow" style={{ marginBottom: 8 }}>No sessions</div>
                  <p style={{ margin: "0 0 16px", color: "var(--ink-2)", fontSize: 13.5 }}>
                    {statusFilter !== "all"
                      ? `No ${statusFilter} sessions found.`
                      : "Create the first session to start prepping your next table night."}
                  </p>
                </div>
              )}
            </div>

            {/* Side stack */}
            <div style={{ display: "grid", gap: 12 }}>
              {/* Quick create */}
              <form action={createCampaignSessionAction} className="panel" style={{ padding: 16, display: "grid", gap: 10 }}>
                <input name="campaignId" type="hidden" value={campaignId} />
                <div className="eyebrow">New session</div>
                <div className="form-group">
                  <label className="form-label" htmlFor="session-title">Title</label>
                  <input id="session-title" name="title" placeholder="Session 12: Under the Ash Gate" required />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="session-number">Session #</label>
                    <input id="session-number" name="sessionNumber" type="number" placeholder={String(sessions.length + 1)} style={{ height: 32 }} />
                  </div>
                  <div className="form-group" style={{ flex: 2 }}>
                    <label className="form-label" htmlFor="session-date">Scheduled date</label>
                    <input id="session-date" name="scheduledAt" type="date" style={{ height: 32 }} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="session-summary">Summary</label>
                  <textarea
                    id="session-summary"
                    name="summary"
                    placeholder="What this table night is meant to resolve."
                    rows={4}
                  />
                </div>
                <button className="btn primary" type="submit">
                  <Plus size={13} /> Create session
                </button>
              </form>

              {/* Info card */}
              <div className="panel" style={{ padding: 16, display: "grid", gap: 8 }}>
                <div className="eyebrow">Cockpit tools</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-2)", lineHeight: 1.6 }}>
                  <p style={{ margin: "0 0 6px" }}>
                    <strong style={{ color: "var(--ink)" }}>Scenes</strong> - Prep beats, boxed text, notes, and references.
                  </p>
                  <p style={{ margin: "0 0 6px" }}>
                    <strong style={{ color: "var(--ink)" }}>Encounters</strong> - Scene-linked combat notepads with copied HP, conditions, and turns.
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong style={{ color: "var(--ink)" }}>Dice roller</strong> - Roll from anywhere with Ctrl+D.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </div>
  );
}

function StatusTab({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      className="btn ghost sm"
      style={{
        background: active ? "var(--panel)" : "transparent",
        borderColor: active ? "var(--line-2)" : "transparent",
        color: active ? "var(--ink)" : "var(--ink-2)",
        height: 24,
        padding: "0 10px",
        fontSize: 11.5,
        textDecoration: "none",
      }}
    >
      {label}
      <span className="mono" style={{ marginLeft: 6, color: "var(--ink-3)", fontSize: 10.5 }}>
        {count}
      </span>
    </Link>
  );
}

function formatStatus(status: string) {
  return status
    .split("-")
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(" ");
}
