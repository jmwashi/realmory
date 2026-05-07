import type { CampaignSessionDetail, EncounterRosterEntrySummary, SessionSceneSummary } from "@realmory/db";
import Link from "next/link";

import { MarkdownText } from "@/components/markdown-text";
import { SessionScratchpadEditor } from "@/components/session-scratchpad-editor";
import { getEntityFieldValue } from "@/lib/combat-ready";

import { updateCockpitEntityFieldAction } from "./actions";

type SceneCombatProps = {
  campaignId: string;
  scene: SessionSceneSummary;
  session: CampaignSessionDetail;
};

export function SceneCombat({ campaignId, scene, session }: SceneCombatProps) {
  const activeEntry = session.encounterRoster.find((entry) => entry.id === session.activeRosterEntryId);
  const activeIndex = session.encounterRoster.findIndex((entry) => entry.id === session.activeRosterEntryId);
  const nextEntry = activeIndex >= 0 ? session.encounterRoster[(activeIndex + 1) % session.encounterRoster.length] : null;

  return (
    <div className="scene-content scene-content--combat">
      <div className="now-next-grid">
        <div className="panel now-panel" style={{ borderColor: "var(--accent)", padding: 14 }}>
          <div className="eyebrow" style={{ color: "var(--accent)", marginBottom: 6 }}>
            Now acting
          </div>
          <div style={{ fontSize: 17, fontWeight: 600 }}>{activeEntry?.label ?? "--"}</div>
          <div style={{ color: "var(--ink-2)", fontSize: 12, marginTop: 4 }}>
            {activeEntry?.entity ? "Linked combatant" : "Custom combatant"}
          </div>
        </div>
        <div className="panel next-panel" style={{ padding: 14 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Up next
          </div>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{nextEntry?.label ?? "--"}</div>
          <div style={{ color: "var(--ink-3)", fontSize: 12, marginTop: 4 }}>
            Init {nextEntry?.initiative ?? "--"}
          </div>
        </div>
      </div>

      {scene.boxedText && (
        <div className="scene-boxed-text">
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Read aloud
          </div>
          <MarkdownText campaignId={campaignId} className="drop-cap" text={scene.boxedText} />
        </div>
      )}

      <div className="combat-main-grid">
        <ActiveCombatantCard campaignId={campaignId} entry={activeEntry ?? null} sessionId={session.id} />
        <div className="panel" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            Scene tactics
          </div>
          {scene.gmNotes ? (
            <MarkdownText campaignId={campaignId} text={scene.gmNotes} />
          ) : (
            <p style={{ color: "var(--ink-3)", fontSize: 12.5, margin: 0 }}>No tactics logged for this scene.</p>
          )}
        </div>
      </div>

      {scene.references.length > 0 && (
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Scene references
          </div>
          <div className="scene-reference-chips">
            {scene.references.map((reference) => (
              <Link
                className="chip"
                href={`/campaigns/${campaignId}/entities/${reference.entity.id}`}
                key={reference.id}
                style={{ color: "inherit", textDecoration: "none" }}
              >
                {reference.entity.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="panel" style={{ padding: 14 }}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>
          Scratchpad
        </div>
        <SessionScratchpadEditor
          campaignId={campaignId}
          initialValue={session.scratchpad}
          rows={5}
          sessionId={session.id}
        />
      </div>
    </div>
  );
}

function ActiveCombatantCard({
  campaignId,
  entry,
  sessionId,
}: {
  campaignId: string;
  entry: EncounterRosterEntrySummary | null;
  sessionId: string;
}) {
  const entity = entry?.entity;

  if (!entry) {
    return (
      <div className="panel" style={{ padding: 16 }}>
        <div className="eyebrow">Active combatant</div>
        <p style={{ color: "var(--ink-3)", fontSize: 12.5, margin: "8px 0 0" }}>No active turn selected.</p>
      </div>
    );
  }

  if (!entity) {
    return (
      <div className="panel" style={{ padding: 16 }}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>
          Active combatant
        </div>
        <h2 style={{ fontSize: 18, margin: 0 }}>{entry.label}</h2>
        <p style={{ color: "var(--ink-3)", fontSize: 12.5, lineHeight: 1.5, margin: "8px 0 0" }}>{entry.notes}</p>
      </div>
    );
  }

  const hp = getEntityFieldValue(entity, "currentHp");
  const maxHp = getEntityFieldValue(entity, "maxHp");
  const tempHp = getEntityFieldValue(entity, "tempHp");
  const ac = getEntityFieldValue(entity, "armorClass");
  const speed = getEntityFieldValue(entity, "speed");
  const senses = getEntityFieldValue(entity, "senses");
  const conditions = getEntityFieldValue(entity, "conditions");
  const resources = getEntityFieldValue(entity, "resources");
  const spellcasting = getEntityFieldValue(entity, "spellcasting");
  const tactics = getEntityFieldValue(entity, "tactics");

  return (
    <div className="panel combatant-card">
      <div className="combatant-card-header">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Active combatant
          </div>
          <Link href={`/campaigns/${campaignId}/entities/${entity.id}`} style={{ color: "inherit", textDecoration: "none" }}>
            <h2 style={{ fontSize: 18, margin: 0 }}>{entity.title}</h2>
          </Link>
        </div>
        <span className="pill rust">Combat</span>
      </div>

      <div className="combat-stat-strip">
        <span>
          <strong>HP</strong> {hp || "--"}/{maxHp || "--"}
        </span>
        <span>
          <strong>Temp</strong> {tempHp || "0"}
        </span>
        <span>
          <strong>AC</strong> {ac || "--"}
        </span>
        <span>
          <strong>Speed</strong> {speed || "--"}
        </span>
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

      <div className="combat-info-grid">
        <InfoBlock label="Senses" value={senses} />
        <InfoBlock label="Conditions" value={conditions.replace(/\n/g, ", ")} />
        <InfoBlock label="Resources" value={resources} />
        <InfoBlock label="Spellcasting" value={spellcasting} />
        <InfoBlock label="Tactics" value={tactics} />
      </div>
    </div>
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
