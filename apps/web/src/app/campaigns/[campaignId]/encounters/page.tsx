import { BookOpenCheck, Plus, Swords } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getCampaignForUser, listCampaignsForUser, listEncountersForUser } from "@realmory/db";

import { FlairFleuron } from "@/components/flair";
import { requireCurrentSession } from "@/lib/auth";

import { AppShell } from "../../../app/app-shell";
import { createEncounterAction } from "./actions";

type EncountersPageProps = {
  params: Promise<{
    campaignId: string;
  }>;
};

export const dynamic = "force-dynamic";

const STATUS_TONES: Record<string, string> = {
  archived: "muted",
  completed: "brass",
  draft: "muted",
  ready: "",
};

export default async function EncountersPage({ params }: EncountersPageProps) {
  const { campaignId } = await params;
  const authSession = await requireCurrentSession();
  const [campaign, encounters, allCampaigns] = await Promise.all([
    getCampaignForUser({ campaignId, userId: authSession.user.id }),
    listEncountersForUser({ campaignId, userId: authSession.user.id }),
    listCampaignsForUser(authSession.user.id),
  ]);

  if (!campaign) {
    notFound();
  }

  const activeRuns = encounters.reduce((count, encounter) => count + encounter.runCount, 0);

  return (
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        campaigns={allCampaigns.map((item) => ({ id: item.campaignId, name: item.campaignName }))}
        crumbs={["Encounters"]}
        userEmail={authSession.user.email}
        userName={authSession.user.name}
      >
        <div className="encounter-library-page">
          <header className="encounter-library-header">
            <div>
              <h1 className="display">
                <em>Encounters</em>
              </h1>
              <div className="encounter-flair">
                <FlairFleuron width={140} />
              </div>
              <p>
                {encounters.length} saved encounter{encounters.length !== 1 ? "s" : ""} / {activeRuns} run{activeRuns !== 1 ? "s" : ""}
              </p>
            </div>
          </header>

          <div className="encounter-library-layout">
            <main className="encounter-card-grid">
              {encounters.map((encounter) => (
                <Link
                  className="panel encounter-library-card"
                  href={`/campaigns/${campaignId}/encounters/${encounter.id}`}
                  key={encounter.id}
                >
                  <div className="encounter-card-topline">
                    <span className={`pill ${STATUS_TONES[encounter.status] ?? "muted"}`}>
                      {formatStatus(encounter.status)}
                    </span>
                    <span className="mono">{encounter.combatantCount} saved / {encounter.runCount} run{encounter.runCount !== 1 ? "s" : ""}</span>
                  </div>
                  <h2>{encounter.title}</h2>
                  <p>{encounter.summary || "No encounter summary yet."}</p>
                </Link>
              ))}

              {encounters.length === 0 && (
                <section className="panel encounter-empty-state">
                  <Swords size={22} />
                  <h2>No saved encounters yet.</h2>
                  <p>Create an encounter here, or attach one directly from a combat scene.</p>
                </section>
              )}
            </main>

            <aside className="encounter-library-side">
              <form action={createEncounterAction} className="panel encounter-create-form">
                <input name="campaignId" type="hidden" value={campaignId} />
                <div className="eyebrow">New encounter</div>
                <label className="form-group">
                  <span className="form-label">Title</span>
                  <input name="title" placeholder="Troll at the bridge" required />
                </label>
                <label className="form-group">
                  <span className="form-label">Summary</span>
                  <textarea name="summary" placeholder="What this fight is about at the table." rows={3} />
                </label>
                <label className="form-group">
                  <span className="form-label">Prep notes</span>
                  <textarea name="prepNotes" placeholder="Terrain, triggers, win/loss stakes." rows={5} />
                </label>
                <input name="status" type="hidden" value="draft" />
                <button className="btn primary" type="submit">
                  <Plus size={13} /> Create encounter
                </button>
              </form>

              <section className="panel encounter-side-note">
                <BookOpenCheck size={14} />
                <div>
                  <div className="eyebrow">How this works</div>
                  <p>Saved encounters are reusable. Opening one from a scene creates a run with copied combatant state, so HP and conditions do not mutate the library.</p>
                </div>
              </section>
            </aside>
          </div>
        </div>
      </AppShell>
    </div>
  );
}

function formatStatus(status: string) {
  return status
    .split("-")
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(" ");
}
