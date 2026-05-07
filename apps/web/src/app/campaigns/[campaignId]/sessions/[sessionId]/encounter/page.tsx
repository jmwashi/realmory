import {
  getCampaignForUser,
  getCampaignSessionForUser,
  listCampaignsForUser,
  listEntitiesForUser,
  type EncounterRosterEntrySummary,
} from "@realmory/db";
import { notFound } from "next/navigation";
import Link from "next/link";

import { DiceRollerSurface } from "@/components/dice-roller";
import { MarkdownText } from "@/components/markdown-text";
import { requireCurrentSession } from "@/lib/auth";
import { getEntityFieldValue, listCombatReadyCharacters } from "@/lib/combat-ready";

import { AppShell } from "../../../../../app/app-shell";
import { InitiativePanel } from "../live/initiative-panel";
import { updateCockpitEntityFieldAction } from "../live/actions";

type EncounterRunnerPageProps = {
  params: Promise<{
    campaignId: string;
    sessionId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function EncounterRunnerPage({ params }: EncounterRunnerPageProps) {
  const { campaignId, sessionId } = await params;
  const authSession = await requireCurrentSession();
  const [campaign, session, entities, allCampaigns] = await Promise.all([
    getCampaignForUser({ campaignId, userId: authSession.user.id }),
    getCampaignSessionForUser({ campaignId, sessionId, userId: authSession.user.id }),
    listEntitiesForUser({ campaignId, userId: authSession.user.id }),
    listCampaignsForUser(authSession.user.id),
  ]);

  if (!campaign || !session) {
    notFound();
  }

  const combatReadyEntities = listCombatReadyCharacters(entities);
  const activeEntry = session.encounterRoster.find((entry) => entry.id === session.activeRosterEntryId) ?? null;

  return (
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        campaigns={allCampaigns.map((item) => ({ id: item.campaignId, name: item.campaignName }))}
        crumbs={[
          { label: "Sessions", href: `/campaigns/${campaignId}/sessions` },
          { label: session.title, href: `/campaigns/${campaignId}/sessions/${sessionId}` },
          "Encounter",
        ]}
        userEmail={authSession.user.email}
        userName={authSession.user.name}
      >
        <div className="encounter-runner">
          <InitiativePanel campaignId={campaignId} entities={combatReadyEntities} session={session} />
          <main className="encounter-main">
            <div className="encounter-header">
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>
                  Encounter
                </div>
                <h1 className="display" style={{ fontSize: 34, lineHeight: 1.05, margin: 0 }}>
                  {session.title}
                </h1>
              </div>
              <Link className="btn sm" href={`/campaigns/${campaignId}/sessions/${sessionId}`} style={{ textDecoration: "none" }}>
                Prep view
              </Link>
              <Link className="btn primary sm" href={`/campaigns/${campaignId}/sessions/${sessionId}/live`} style={{ textDecoration: "none" }}>
                Live cockpit
              </Link>
            </div>

            <div className="encounter-body-grid">
              <EncounterActiveSheet campaignId={campaignId} entry={activeEntry} sessionId={sessionId} />
              <section className="panel" style={{ padding: 16 }}>
                <div className="eyebrow" style={{ marginBottom: 10 }}>
                  Roster notes
                </div>
                <div className="encounter-roster-notes">
                  {session.encounterRoster.map((entry) => (
                    <div className="encounter-note-row" key={entry.id}>
                      <span className="mono">{entry.initiative ?? "--"}</span>
                      <strong>{entry.label}</strong>
                      {entry.notes && <MarkdownText text={entry.notes} />}
                    </div>
                  ))}
                  {session.encounterRoster.length === 0 && (
                    <p style={{ color: "var(--ink-3)", fontSize: 12.5, margin: 0 }}>No combatants in the roster.</p>
                  )}
                </div>
              </section>
            </div>
          </main>
          <aside className="encounter-rail">
            <DiceRollerSurface sessionIdOverride={sessionId} variant="rail" />
            <section className="run-rail-section">
              <div className="eyebrow" style={{ marginBottom: 8 }}>
                Combat-ready library
              </div>
              <div className="run-ref-list">
                {combatReadyEntities.map((entity) => (
                  <Link
                    className="run-ref-card"
                    href={`/campaigns/${campaignId}/entities/${entity.id}`}
                    key={entity.id}
                  >
                    <span className="ref-title">{entity.title}</span>
                    <span className="ref-type">
                      AC {getEntityFieldValue(entity, "armorClass") || "--"} / HP {getEntityFieldValue(entity, "currentHp") || "--"}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </AppShell>
    </div>
  );
}

function EncounterActiveSheet({
  campaignId,
  entry,
  sessionId,
}: {
  campaignId: string;
  entry: EncounterRosterEntrySummary | null;
  sessionId: string;
}) {
  if (!entry) {
    return (
      <section className="panel encounter-active-sheet">
        <div className="eyebrow">Active combatant</div>
        <p style={{ color: "var(--ink-3)", fontSize: 12.5, margin: "8px 0 0" }}>No active combatant selected.</p>
      </section>
    );
  }

  const entity = entry.entity;

  if (!entity) {
    return (
      <section className="panel encounter-active-sheet">
        <div className="eyebrow" style={{ marginBottom: 8 }}>
          Active combatant
        </div>
        <h2 style={{ fontSize: 24, margin: 0 }}>{entry.label}</h2>
        {entry.notes && <MarkdownText text={entry.notes} />}
      </section>
    );
  }

  const abilityKeys = ["str", "dex", "con", "int", "wis", "cha"];
  const hp = getEntityFieldValue(entity, "currentHp");
  const maxHp = getEntityFieldValue(entity, "maxHp");
  const tempHp = getEntityFieldValue(entity, "tempHp");
  const ac = getEntityFieldValue(entity, "armorClass");
  const conditions = getEntityFieldValue(entity, "conditions");
  const saves = getEntityFieldValue(entity, "savingThrows");
  const skills = getEntityFieldValue(entity, "skills");
  const senses = getEntityFieldValue(entity, "senses");
  const resources = getEntityFieldValue(entity, "resources");
  const spellcasting = getEntityFieldValue(entity, "spellcasting");
  const tactics = getEntityFieldValue(entity, "tactics");

  return (
    <section className="panel encounter-active-sheet">
      <div className="encounter-active-top">
        <div>
          <div className="eyebrow" style={{ marginBottom: 8 }}>
            Active combatant
          </div>
          <Link href={`/campaigns/${campaignId}/entities/${entity.id}`} style={{ color: "inherit", textDecoration: "none" }}>
            <h2 style={{ fontSize: 26, margin: 0 }}>{entity.title}</h2>
          </Link>
        </div>
        <div className="combat-stat-strip">
          <span><strong>HP</strong> {hp || "--"}/{maxHp || "--"}</span>
          <span><strong>Temp</strong> {tempHp || "0"}</span>
          <span><strong>AC</strong> {ac || "--"}</span>
        </div>
      </div>

      {hp && (
        <div className="combat-hp-actions">
          {[-10, -5, -1, 1, 5, 10].map((delta) => (
            <form action={updateCockpitEntityFieldAction} key={delta}>
              <input name="campaignId" type="hidden" value={campaignId} />
              <input name="sessionId" type="hidden" value={sessionId} />
              <input name="entityId" type="hidden" value={entity.id} />
              <input name="fieldKey" type="hidden" value="currentHp" />
              <button className={`btn sm ${delta > 0 ? "" : "ghost"}`} name="delta" type="submit" value={String(delta)}>
                {delta > 0 ? `+${delta}` : delta}
              </button>
            </form>
          ))}
        </div>
      )}

      <div className="ability-grid">
        {abilityKeys.map((key) => {
          const value = getEntityFieldValue(entity, key);
          const score = Number.parseInt(value, 10);
          const mod = Number.isFinite(score) ? Math.floor((score - 10) / 2) : null;

          return (
            <div className="ability-cell" key={key}>
              <span>{key.toUpperCase()}</span>
              <strong>{value || "--"}</strong>
              <small>{mod === null ? "--" : mod >= 0 ? `+${mod}` : mod}</small>
            </div>
          );
        })}
      </div>

      <div className="combat-info-grid">
        <InfoBlock label="Conditions" value={conditions.replace(/\n/g, ", ")} />
        <InfoBlock label="Saves" value={saves} />
        <InfoBlock label="Skills" value={skills} />
        <InfoBlock label="Senses" value={senses} />
        <InfoBlock label="Resources" value={resources} />
        <InfoBlock label="Spellcasting" value={spellcasting} />
        <InfoBlock label="Tactics" value={tactics} />
      </div>
    </section>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  if (!value) return null;

  return (
    <div className="combat-info-block">
      <div className="eyebrow">{label}</div>
      <MarkdownText text={value} />
    </div>
  );
}
