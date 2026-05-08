import { ChevronLeft, ChevronRight, Dices, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getCampaignForUser,
  getEncounterRunForUser,
  listCampaignsForUser,
  listEntitiesForUser,
  type EncounterCombatantSummary,
} from "@realmory/db";
import { D5E_CONDITIONS } from "@realmory/domain";

import { DiceRollerSurface } from "@/components/dice-roller";
import { MarkdownText } from "@/components/markdown-text";
import { SessionScratchpadEditor } from "@/components/session-scratchpad-editor";
import { getEntityFieldValue, isCombatReadyCharacter } from "@/lib/combat-ready";
import { requireCurrentSession } from "@/lib/auth";

import { AppShell } from "../../../../../../app/app-shell";
import {
  addEncounterCombatantAction,
  advanceEncounterTurnAction,
  applyEncounterHpDeltaAction,
  quickCreateEncounterCombatantAction,
  removeEncounterCombatantAction,
  rollEncounterCombatantInitiativeAction,
  rollEncounterInitiativeAction,
  saveEncounterTemplateAction,
  setActiveEncounterCombatantAction,
  toggleEncounterConditionAction,
  updateEncounterCombatantAction,
  updateEncounterRoundAction,
  updateEncounterRunAction,
} from "../../../actions";

type EncounterRunPageProps = {
  params: Promise<{
    campaignId: string;
    encounterId: string;
    runId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function EncounterRunPage({ params }: EncounterRunPageProps) {
  const { campaignId, encounterId, runId } = await params;
  const authSession = await requireCurrentSession();
  const [campaign, run, entities, allCampaigns] = await Promise.all([
    getCampaignForUser({ campaignId, userId: authSession.user.id }),
    getEncounterRunForUser({ campaignId, runId, userId: authSession.user.id }),
    listEntitiesForUser({ campaignId, userId: authSession.user.id }),
    listCampaignsForUser(authSession.user.id),
  ]);

  if (!campaign || !run || run.encounterId !== encounterId) {
    notFound();
  }

  const activeCombatant = run.combatants.find((combatant) => combatant.id === run.activeCombatantId) ?? null;
  const activeIndex = run.combatants.findIndex((combatant) => combatant.id === run.activeCombatantId);
  const nextCombatant = activeIndex >= 0 ? run.combatants[(activeIndex + 1) % run.combatants.length] : null;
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
          { label: run.encounter.title, href: `/campaigns/${campaignId}/encounters/${encounterId}` },
          run.scene?.title ?? "Run",
        ]}
        userEmail={authSession.user.email}
        userName={authSession.user.name}
      >
        <div className="encounter-notepad">
          <main className="encounter-notepad-main">
            <header className="encounter-notepad-header">
              <div>
                <div className="eyebrow">Encounter run</div>
                <h1>{run.encounter.title}</h1>
                <p>{run.scene?.title ?? run.session?.title ?? "Scratch run"}</p>
              </div>
              <form action={updateEncounterRunAction}>
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="encounterId" type="hidden" value={encounterId} />
                <input name="runId" type="hidden" value={run.id} />
                <select defaultValue={run.status} name="status">
                  <option value="setup">Setup</option>
                  <option value="live">Live</option>
                  <option value="completed">Completed</option>
                </select>
                <button className="btn sm" type="submit">
                  <Save size={11} /> Save state
                </button>
              </form>
            </header>

            <section className="encounter-turn-strip">
              <div className="panel encounter-turn-card encounter-turn-card--active">
                <div className="eyebrow">Now acting</div>
                <strong>{activeCombatant?.label ?? "No active combatant"}</strong>
                <span>{activeCombatant ? formatCombatantLine(activeCombatant) : "Add combatants or select one below."}</span>
              </div>
              <div className="panel encounter-turn-card">
                <div className="eyebrow">Up next</div>
                <strong>{nextCombatant?.label ?? "--"}</strong>
                <span>{nextCombatant ? formatCombatantLine(nextCombatant) : "No next turn yet."}</span>
              </div>
              <div className="panel encounter-round-card">
                <div>
                  <div className="eyebrow">Round</div>
                  <strong className="mono">{run.currentRound}</strong>
                </div>
                <form action={updateEncounterRoundAction}>
                  <input name="campaignId" type="hidden" value={campaignId} />
                  <input name="encounterId" type="hidden" value={encounterId} />
                  <input name="runId" type="hidden" value={run.id} />
                  <button className="btn ghost sm" name="delta" type="submit" value="-1">
                    <ChevronLeft size={11} />
                  </button>
                  <button className="btn ghost sm" name="delta" type="submit" value="1">
                    <ChevronRight size={11} />
                  </button>
                </form>
              </div>
            </section>

            <section className="panel encounter-combatants-panel">
              <div className="encounter-toolbar">
                <div>
                  <div className="eyebrow">Combatants</div>
                  <p>{run.combatants.length} participant{run.combatants.length !== 1 ? "s" : ""}; HP and conditions are encounter-run copies.</p>
                </div>
                <form action={rollEncounterInitiativeAction}>
                  <input name="campaignId" type="hidden" value={campaignId} />
                  <input name="encounterId" type="hidden" value={encounterId} />
                  <input name="runId" type="hidden" value={run.id} />
                  <button className="btn sm" type="submit">
                    <Dices size={12} /> Roll initiative
                  </button>
                </form>
                <form action={advanceEncounterTurnAction}>
                  <input name="campaignId" type="hidden" value={campaignId} />
                  <input name="encounterId" type="hidden" value={encounterId} />
                  <input name="runId" type="hidden" value={run.id} />
                  <button className="btn sm" name="direction" type="submit" value="previous">
                    <ChevronLeft size={12} /> Prev
                  </button>
                </form>
                <form action={advanceEncounterTurnAction}>
                  <input name="campaignId" type="hidden" value={campaignId} />
                  <input name="encounterId" type="hidden" value={encounterId} />
                  <input name="runId" type="hidden" value={run.id} />
                  <button className="btn primary sm" name="direction" type="submit" value="next">
                    End turn <ChevronRight size={12} />
                  </button>
                </form>
              </div>

              <div className="encounter-combatant-table">
                <div className="encounter-table-head">
                  <span>Init</span>
                  <span>Name</span>
                  <span>HP</span>
                  <span>AC</span>
                  <span>State</span>
                  <span />
                </div>
                {run.combatants.map((combatant) => (
                  <CombatantRow
                    combatant={combatant}
                    encounterId={encounterId}
                    isActive={combatant.id === run.activeCombatantId}
                    key={combatant.id}
                    campaignId={campaignId}
                    runId={run.id}
                  />
                ))}
                {run.combatants.length === 0 && (
                  <p className="encounter-muted">No combatants yet. Add from the library or quick-create a draft below.</p>
                )}
              </div>
            </section>

            <section className="encounter-add-grid">
              <form action={addEncounterCombatantAction} className="panel encounter-add-card">
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="encounterId" type="hidden" value={encounterId} />
                <input name="runId" type="hidden" value={run.id} />
                <div className="eyebrow">Add from library</div>
                <select name="entityId" required>
                  <option value="">Choose character or monster</option>
                  {sortedEntities.map((entity) => (
                    <option key={entity.id} value={entity.id}>
                      {entity.title} ({isCombatReadyCharacter(entity) ? "combat-ready" : entity.type.name})
                    </option>
                  ))}
                </select>
                <div className="encounter-add-fields">
                  <input name="label" placeholder="Display label" />
                  <select name="faction">
                    <option value="hostile">Hostile</option>
                    <option value="friendly">Friendly</option>
                    <option value="neutral">Neutral</option>
                  </select>
                </div>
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
                <button className="btn sm" type="submit">
                  <Plus size={11} /> Add combatant
                </button>
              </form>

              <form action={quickCreateEncounterCombatantAction} className="panel encounter-add-card">
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="encounterId" type="hidden" value={encounterId} />
                <input name="runId" type="hidden" value={run.id} />
                <div className="eyebrow">Quick-create draft</div>
                <input name="title" placeholder="Wolf, troll, bandit captain..." required />
                <div className="encounter-add-fields">
                  <select name="role">
                    <option value="monster">Monster</option>
                    <option value="npc">NPC</option>
                    <option value="ally">Ally</option>
                    <option value="villain">Villain</option>
                    <option value="player-character">Player character</option>
                  </select>
                  <select name="faction">
                    <option value="hostile">Hostile</option>
                    <option value="friendly">Friendly</option>
                    <option value="neutral">Neutral</option>
                  </select>
                </div>
                <div className="encounter-add-fields encounter-add-fields--four">
                  <input name="hp" placeholder="HP" type="number" />
                  <input name="maxHp" placeholder="Max" type="number" />
                  <input name="armorClass" placeholder="AC" type="number" />
                  <input name="initiativeModifier" placeholder="Init mod" type="number" />
                </div>
                <textarea name="notes" placeholder="Actions, tactics, traits, reminders." rows={3} />
                <button className="btn sm" type="submit">
                  <Plus size={11} /> Create draft
                </button>
              </form>
            </section>

            {activeCombatant && <ActiveReference combatant={activeCombatant} />}
          </main>

          <aside className="encounter-run-rail">
            <DiceRollerSurface sessionIdOverride={run.session?.id ?? null} variant="rail" />
            {run.session && (
              <section className="run-rail-section">
                <div className="eyebrow">Session scratchpad</div>
                <SessionScratchpadEditor
                  campaignId={campaignId}
                  initialValue={run.session.scratchpad}
                  rows={7}
                  sessionId={run.session.id}
                />
              </section>
            )}
            <section className="run-rail-section">
              <div className="eyebrow">Template</div>
              <p className="run-empty">Save the current combatants back to the reusable encounter after you tune the fight.</p>
              <form action={saveEncounterTemplateAction}>
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="encounterId" type="hidden" value={encounterId} />
                <input name="runId" type="hidden" value={run.id} />
                <button className="btn sm" style={{ width: "100%" }} type="submit">
                  <Save size={11} /> Save as reusable
                </button>
              </form>
            </section>
            {run.scene && run.session && (
              <section className="run-rail-section">
                <div className="eyebrow">Scene</div>
                <Link className="run-ref-card" href={`/campaigns/${campaignId}/sessions/${run.session.id}`}>
                  <span className="ref-title">{run.scene.title}</span>
                  <span className="ref-type">{run.scene.sceneType} / {run.scene.status}</span>
                </Link>
              </section>
            )}
          </aside>
        </div>
      </AppShell>
    </div>
  );
}

function CombatantRow({
  campaignId,
  combatant,
  encounterId,
  isActive,
  runId,
}: {
  campaignId: string;
  combatant: EncounterCombatantSummary;
  encounterId: string;
  isActive: boolean;
  runId: string;
}) {
  const conditions = readConditions(combatant.conditions);

  return (
    <div className={`encounter-combatant-row ${isActive ? "encounter-combatant-row--active" : ""}`}>
      <form action={updateEncounterCombatantAction} className="encounter-combatant-edit">
        <input name="campaignId" type="hidden" value={campaignId} />
        <input name="encounterId" type="hidden" value={encounterId} />
        <input name="runId" type="hidden" value={runId} />
        <input name="combatantId" type="hidden" value={combatant.id} />
        <input className="mono" defaultValue={combatant.initiative ?? ""} name="initiative" placeholder="--" type="number" />
        <input defaultValue={combatant.label} name="label" required />
        <div className="encounter-hp-edit">
          <input defaultValue={combatant.hp ?? ""} name="hp" placeholder="HP" type="number" />
          <span>/</span>
          <input defaultValue={combatant.maxHp ?? ""} name="maxHp" placeholder="Max" type="number" />
        </div>
        <input className="mono" defaultValue={combatant.armorClass ?? ""} name="armorClass" placeholder="AC" type="number" />
        <div className="encounter-state-edit">
          <select defaultValue={combatant.faction} name="faction">
            <option value="hostile">Hostile</option>
            <option value="friendly">Friendly</option>
            <option value="neutral">Neutral</option>
          </select>
          <label>
            <input defaultChecked={combatant.isDefeated} name="isDefeated" type="checkbox" /> Defeated
          </label>
          <label>
            <input defaultChecked={combatant.isDead} name="isDead" type="checkbox" /> Dead
          </label>
        </div>
        <input name="conditions" type="hidden" value={combatant.conditions} />
        <input name="initiativeModifier" type="hidden" value={combatant.initiativeModifier ?? ""} />
        <button className="btn ghost sm" title="Save combatant" type="submit">
          <Save size={11} />
        </button>
        <textarea
          className="encounter-row-note-input"
          defaultValue={combatant.notes}
          name="notes"
          placeholder="Combatant notes, actions, reminders."
          rows={2}
        />
      </form>

      <div className="encounter-row-actions">
        <form action={setActiveEncounterCombatantAction}>
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="encounterId" type="hidden" value={encounterId} />
          <input name="runId" type="hidden" value={runId} />
          <input name="combatantId" type="hidden" value={combatant.id} />
          <button className="btn ghost sm" type="submit">{isActive ? "Acting" : "Set active"}</button>
        </form>
        <form action={rollEncounterCombatantInitiativeAction}>
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="encounterId" type="hidden" value={encounterId} />
          <input name="runId" type="hidden" value={runId} />
          <input name="combatantId" type="hidden" value={combatant.id} />
          <button className="btn ghost sm" title="Roll initiative" type="submit">
            <Dices size={11} />
          </button>
        </form>
        <form action={removeEncounterCombatantAction}>
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="encounterId" type="hidden" value={encounterId} />
          <input name="runId" type="hidden" value={runId} />
          <input name="combatantId" type="hidden" value={combatant.id} />
          <button className="btn ghost sm" style={{ color: "var(--rust)" }} title="Remove" type="submit">
            <Trash2 size={11} />
          </button>
        </form>
      </div>

      <div className="encounter-row-details">
        <form action={applyEncounterHpDeltaAction} className="encounter-hp-delta-form">
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="encounterId" type="hidden" value={encounterId} />
          <input name="runId" type="hidden" value={runId} />
          <input name="combatantId" type="hidden" value={combatant.id} />
          <input name="delta" placeholder="HP change" type="number" />
          <button className="btn sm" type="submit">Apply</button>
        </form>
        <div className="encounter-condition-line">
          {conditions.map((condition) => (
            <form action={toggleEncounterConditionAction} key={condition}>
              <input name="campaignId" type="hidden" value={campaignId} />
              <input name="encounterId" type="hidden" value={encounterId} />
              <input name="runId" type="hidden" value={runId} />
              <input name="combatantId" type="hidden" value={combatant.id} />
              <input name="condition" type="hidden" value={condition} />
              <button className="condition-chip" title={`Remove ${condition}`} type="submit">
                {condition}
              </button>
            </form>
          ))}
          <form action={toggleEncounterConditionAction}>
            <input name="campaignId" type="hidden" value={campaignId} />
            <input name="encounterId" type="hidden" value={encounterId} />
            <input name="runId" type="hidden" value={runId} />
            <input name="combatantId" type="hidden" value={combatant.id} />
            <select name="condition">
              {D5E_CONDITIONS.filter((condition) => !conditions.includes(condition)).map((condition) => (
                <option key={condition} value={condition}>{condition}</option>
              ))}
            </select>
            <button className="btn ghost sm" type="submit">
              <Plus size={10} /> Condition
            </button>
          </form>
        </div>
        {combatant.notes && <MarkdownText text={combatant.notes} />}
      </div>
    </div>
  );
}

function ActiveReference({ combatant }: { combatant: EncounterCombatantSummary }) {
  const entity = combatant.entity;

  if (!entity) {
    return null;
  }

  const abilityKeys = ["str", "dex", "con", "int", "wis", "cha"];

  return (
    <details className="panel encounter-stat-reference">
      <summary>Stat reference for {entity.title}</summary>
      <div className="encounter-stat-grid">
        {abilityKeys.map((key) => (
          <span key={key}>
            <strong>{key.toUpperCase()}</strong>
            {getEntityFieldValue(entity, key) || "--"}
          </span>
        ))}
      </div>
      <div className="encounter-stat-notes">
        <InfoBlock label="Saves" value={getEntityFieldValue(entity, "savingThrows")} />
        <InfoBlock label="Skills" value={getEntityFieldValue(entity, "skills")} />
        <InfoBlock label="Senses" value={getEntityFieldValue(entity, "senses")} />
        <InfoBlock label="Resources" value={getEntityFieldValue(entity, "resources")} />
        <InfoBlock label="Spellcasting" value={getEntityFieldValue(entity, "spellcasting")} />
        <InfoBlock label="Tactics" value={getEntityFieldValue(entity, "tactics")} />
      </div>
    </details>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  if (!value) return null;

  return (
    <div>
      <div className="eyebrow">{label}</div>
      <MarkdownText text={value} />
    </div>
  );
}

function formatCombatantLine(combatant: EncounterCombatantSummary) {
  const flags = [
    combatant.faction,
    combatant.armorClass != null ? `AC ${combatant.armorClass}` : null,
    combatant.hp != null || combatant.maxHp != null ? `HP ${combatant.hp ?? "--"} / ${combatant.maxHp ?? "--"}` : null,
    combatant.isDead ? "dead" : combatant.isDefeated ? "defeated" : null,
  ].filter(Boolean);

  return flags.join(" / ");
}

function readConditions(value: string) {
  return value
    .split(",")
    .map((condition) => condition.trim())
    .filter(Boolean);
}
