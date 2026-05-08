import { Dices, Play, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getCampaignForUser,
  getEncounterForUser,
  listCampaignsForUser,
  listEntitiesForUser,
  type EncounterCombatantTemplateSummary,
  type EncounterRunSummary,
} from "@realmory/db";

import { MarkdownText } from "@/components/markdown-text";
import { requireCurrentSession } from "@/lib/auth";
import { isCombatReadyCharacter } from "@/lib/combat-ready";

import { AppShell } from "../../../../app/app-shell";
import {
  addEncounterCombatantAction,
  createEncounterRunAction,
  deleteEncounterAction,
  updateEncounterAction,
} from "../actions";

type EncounterDetailPageProps = {
  params: Promise<{
    campaignId: string;
    encounterId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function EncounterDetailPage({ params }: EncounterDetailPageProps) {
  const { campaignId, encounterId } = await params;
  const authSession = await requireCurrentSession();
  const [campaign, encounter, entities, allCampaigns] = await Promise.all([
    getCampaignForUser({ campaignId, userId: authSession.user.id }),
    getEncounterForUser({ campaignId, encounterId, userId: authSession.user.id }),
    listEntitiesForUser({ campaignId, userId: authSession.user.id }),
    listCampaignsForUser(authSession.user.id),
  ]);

  if (!campaign || !encounter) {
    notFound();
  }

  const sortedEntities = entities.toSorted((a, b) => {
    const aReady = isCombatReadyCharacter(a) ? 0 : 1;
    const bReady = isCombatReadyCharacter(b) ? 0 : 1;

    if (aReady !== bReady) return aReady - bReady;
    return a.title.localeCompare(b.title);
  });

  return (
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        campaigns={allCampaigns.map((item) => ({ id: item.campaignId, name: item.campaignName }))}
        crumbs={[
          { label: "Encounters", href: `/campaigns/${campaignId}/encounters` },
          encounter.title,
        ]}
        userEmail={authSession.user.email}
        userName={authSession.user.name}
      >
        <div className="encounter-detail-page">
          <main className="encounter-detail-main">
            <form action={updateEncounterAction} className="panel encounter-brief-form">
              <input name="campaignId" type="hidden" value={campaignId} />
              <input name="encounterId" type="hidden" value={encounter.id} />
              <div className="encounter-detail-titlebar">
                <div>
                  <div className="eyebrow">Saved encounter</div>
                  <input className="encounter-title-input" defaultValue={encounter.title} name="title" required />
                </div>
                <select defaultValue={encounter.status} name="status">
                  <option value="draft">Draft</option>
                  <option value="ready">Ready</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
                <button className="btn sm" type="submit">
                  <Save size={11} /> Save
                </button>
              </div>
              <div className="encounter-brief-grid">
                <label className="form-group">
                  <span className="form-label">Summary</span>
                  <textarea defaultValue={encounter.summary} name="summary" rows={3} />
                </label>
                <label className="form-group">
                  <span className="form-label">Prep notes</span>
                  <textarea defaultValue={encounter.prepNotes} name="prepNotes" rows={3} />
                </label>
              </div>
            </form>

            <section className="panel encounter-template-section">
              <div className="encounter-section-heading">
                <div>
                  <div className="eyebrow">Reusable combatants</div>
                  <p>These are copied when a scene starts a new run.</p>
                </div>
              </div>
              <div className="encounter-template-list">
                {encounter.templates.map((combatant) => (
                  <TemplateRow combatant={combatant} key={combatant.id} />
                ))}
                {encounter.templates.length === 0 && (
                  <p className="encounter-muted">No saved combatants. New scene runs start empty until you add participants.</p>
                )}
              </div>
              <form action={addEncounterCombatantAction} className="encounter-add-line">
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="encounterId" type="hidden" value={encounter.id} />
                <select name="entityId" required>
                  <option value="">Add from library</option>
                  {sortedEntities.map((entity) => (
                    <option key={entity.id} value={entity.id}>
                      {entity.title} ({isCombatReadyCharacter(entity) ? "combat-ready" : entity.type.name})
                    </option>
                  ))}
                </select>
                <input name="label" placeholder="Optional label" />
                <select name="faction">
                  <option value="hostile">Hostile</option>
                  <option value="friendly">Friendly</option>
                  <option value="neutral">Neutral</option>
                </select>
                <label className="encounter-check-line">
                  <input name="makeCombatReady" type="checkbox" />
                  <span>Flip on combat-ready if needed</span>
                </label>
                <div className="encounter-add-fields encounter-add-fields--four">
                  <input name="hp" placeholder="HP" type="number" />
                  <input name="maxHp" placeholder="Max" type="number" />
                  <input name="armorClass" placeholder="AC" type="number" />
                  <input name="initiativeModifier" placeholder="Init mod" type="number" />
                </div>
                <textarea name="notes" placeholder="Template notes, actions, tactics." rows={2} />
                <button className="btn sm" type="submit">
                  <Plus size={11} /> Add saved
                </button>
              </form>
            </section>

            <section className="panel encounter-runs-section">
              <div className="encounter-section-heading">
                <div>
                  <div className="eyebrow">Runs</div>
                  <p>Runs are the active notepad copies used during a session or scene.</p>
                </div>
                <form action={createEncounterRunAction}>
                  <input name="campaignId" type="hidden" value={campaignId} />
                  <input name="encounterId" type="hidden" value={encounter.id} />
                  <button className="btn sm primary" type="submit">
                    <Play size={11} /> Start scratch run
                  </button>
                </form>
              </div>
              <div className="encounter-run-list">
                {encounter.runs.map((run) => (
                  <RunRow campaignId={campaignId} encounterId={encounter.id} key={run.id} run={run} />
                ))}
                {encounter.runs.length === 0 && (
                  <p className="encounter-muted">No runs yet. Attach this encounter to a combat scene, or start a scratch run.</p>
                )}
              </div>
            </section>
          </main>

          <aside className="encounter-detail-side">
            <section className="panel encounter-detail-stat">
              <Dices size={15} />
              <div>
                <div className="eyebrow">Encounter state</div>
                <p>{encounter.combatantCount} saved combatant{encounter.combatantCount !== 1 ? "s" : ""} / {encounter.runCount} run{encounter.runCount !== 1 ? "s" : ""}</p>
              </div>
            </section>
            <form action={deleteEncounterAction} className="panel encounter-danger-form">
              <input name="campaignId" type="hidden" value={campaignId} />
              <input name="encounterId" type="hidden" value={encounter.id} />
              <button className="btn ghost" type="submit">
                <Trash2 size={12} /> Delete encounter
              </button>
            </form>
          </aside>
        </div>
      </AppShell>
    </div>
  );
}

function TemplateRow({ combatant }: { combatant: EncounterCombatantTemplateSummary }) {
  return (
    <div className="encounter-template-row">
      <span className={`encounter-faction-dot encounter-faction-dot--${combatant.faction}`} />
      <strong>{combatant.label}</strong>
      <span className="mono">HP {combatant.hp ?? "--"} / {combatant.maxHp ?? "--"}</span>
      <span className="mono">AC {combatant.armorClass ?? "--"}</span>
      {combatant.notes && <MarkdownText text={combatant.notes} />}
    </div>
  );
}

function RunRow({
  campaignId,
  encounterId,
  run,
}: {
  campaignId: string;
  encounterId: string;
  run: EncounterRunSummary;
}) {
  return (
    <Link className="encounter-run-row" href={`/campaigns/${campaignId}/encounters/${encounterId}/runs/${run.id}`}>
      <span className={`pill ${run.status === "completed" ? "brass" : run.status === "live" ? "" : "muted"}`}>
        {formatStatus(run.status)}
      </span>
      <strong>{run.sceneTitle ?? run.sessionTitle ?? "Scratch run"}</strong>
      <span className="mono">Round {run.currentRound}</span>
      <span className="mono">{run.combatantCount} combatants</span>
    </Link>
  );
}

function formatStatus(status: string) {
  return status
    .split("-")
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(" ");
}
