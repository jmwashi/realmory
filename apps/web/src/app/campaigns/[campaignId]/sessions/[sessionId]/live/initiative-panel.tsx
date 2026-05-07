"use client";

import type { CampaignSessionDetail, EntitySummary } from "@realmory/db";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";

import { getEntityFieldValue, listCombatReadyCharacters } from "@/lib/combat-ready";

import {
  advanceTurnAction,
  addRosterEntryAction,
  removeRosterEntryAction,
  setActiveRosterAction,
  updateRoundAction,
} from "./actions";

type InitiativePanelProps = {
  campaignId: string;
  entities: EntitySummary[];
  session: CampaignSessionDetail;
};

export function InitiativePanel({ campaignId, entities, session }: InitiativePanelProps) {
  const sessionId = session.id;
  const combatReadyEntities = listCombatReadyCharacters(entities);

  return (
    <div className="initiative">
      <div className="initiative-header">
        <div>
          <div className="eyebrow" style={{ marginBottom: 2 }}>
            Initiative
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>
            Round <span className="mono" style={{ color: "var(--accent)" }}>{session.currentRound}</span>
            <span className="muted-dot">/</span>
            {session.encounterRoster.length} combatants
          </div>
        </div>
        <span style={{ flex: 1 }} />
        <form action={updateRoundAction}>
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="sessionId" type="hidden" value={sessionId} />
          <button className="btn ghost sm" name="delta" type="submit" value="1">
            <Plus size={11} />
          </button>
        </form>
      </div>

      <div className="initiative-list">
        {session.encounterRoster.map((entry) => {
          const active = entry.id === session.activeRosterEntryId;
          const hp = getEntityFieldValue(entry.entity, "currentHp");
          const maxHp = getEntityFieldValue(entry.entity, "maxHp");
          const ac = getEntityFieldValue(entry.entity, "armorClass");
          const hpNumber = Number.parseInt(hp, 10);
          const maxHpNumber = Number.parseInt(maxHp, 10);
          const pct = Number.isFinite(hpNumber) && Number.isFinite(maxHpNumber) && maxHpNumber > 0
            ? Math.max(0, Math.min(100, (hpNumber / maxHpNumber) * 100))
            : 100;
          const tone = pct < 25 ? "critical" : pct < 50 ? "wounded" : "healthy";

          return (
            <div
              className={`initiative-entry ${active ? "initiative-entry--active" : ""}`}
              key={entry.id}
            >
              {active && <div className="initiative-active-bar" />}
              <form action={setActiveRosterAction}>
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="sessionId" type="hidden" value={sessionId} />
                <input name="rosterEntryId" type="hidden" value={entry.id} />
                <button
                  className="initiative-entry-main"
                  type="submit"
                >
                  <div className="initiative-entry-line">
                    <span
                      className="mono"
                      style={{
                        color: active ? "var(--accent)" : "var(--ink-2)",
                        fontSize: 14,
                        fontWeight: 700,
                        width: 24,
                      }}
                    >
                      {entry.initiative ?? "--"}
                    </span>
                    <span className="initiative-entry-name">
                      {entry.label}
                      {entry.isDefeated && (
                        <span className="pill rust" style={{ marginLeft: 6, fontSize: 9 }}>
                          Defeated
                        </span>
                      )}
                    </span>
                    {ac && (
                      <span className="mono" style={{ color: "var(--ink-3)", fontSize: 10.5 }}>
                        AC {ac}
                      </span>
                    )}
                  </div>
                  {hp && maxHp && (
                    <div className="initiative-hp">
                      <span
                        className="mono"
                        style={{
                          color: `var(--${tone === "healthy" ? "accent" : tone === "wounded" ? "brass" : "rust"})`,
                          fontSize: 11.5,
                          fontWeight: 600,
                          minWidth: 56,
                        }}
                      >
                        {hp}
                        <span style={{ color: "var(--ink-4)" }}>/{maxHp}</span>
                      </span>
                      <div className="initiative-hp-bar">
                        <div
                          className={`initiative-hp-bar--${tone}`}
                          style={{ height: "100%", width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </button>
              </form>

              <form action={removeRosterEntryAction} className="initiative-entry-remove">
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="sessionId" type="hidden" value={sessionId} />
                <input name="rosterEntryId" type="hidden" value={entry.id} />
                <button
                  className="btn ghost sm"
                  style={{ color: "var(--ink-4)", height: 20, padding: 0, width: 20 }}
                  title="Remove"
                  type="submit"
                >
                  <X size={10} />
                </button>
              </form>
            </div>
          );
        })}
      </div>

      <div className="initiative-controls">
        <form action={advanceTurnAction} style={{ flex: 1 }}>
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="sessionId" type="hidden" value={sessionId} />
          <button className="btn sm" name="direction" style={{ width: "100%" }} type="submit" value="previous">
            <ChevronLeft size={12} /> Prev
          </button>
        </form>
        <form action={advanceTurnAction} style={{ flex: 2 }}>
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="sessionId" type="hidden" value={sessionId} />
          <button className="btn primary sm" name="direction" style={{ width: "100%" }} type="submit" value="next">
            End turn <ChevronRight size={12} />
          </button>
        </form>
      </div>

      <div style={{ borderTop: "1px solid var(--line)", padding: "10px 12px" }}>
        <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 6 }}>
          Add combatant
        </div>
        <form action={addRosterEntryAction} style={{ display: "grid", gap: 4 }}>
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="sessionId" type="hidden" value={sessionId} />
          <select name="entityId" required style={{ fontSize: 11.5, height: 28 }}>
            <option value="">
              {combatReadyEntities.length > 0 ? "Choose combat-ready character" : "No combat-ready characters"}
            </option>
            {combatReadyEntities.map((entity) => (
              <option key={entity.id} value={entity.id}>
                {entity.title}
              </option>
            ))}
          </select>
          <div style={{ display: "flex", gap: 4 }}>
            <input name="label" placeholder="Display label" style={{ flex: 1, fontSize: 11.5, height: 28 }} />
            <input name="initiative" placeholder="Init" type="number" style={{ fontSize: 11.5, height: 28, width: 50 }} />
          </div>
          <button className="btn sm" disabled={combatReadyEntities.length === 0} style={{ fontSize: 11 }} type="submit">
            <Plus size={10} /> Add
          </button>
        </form>
      </div>
    </div>
  );
}
