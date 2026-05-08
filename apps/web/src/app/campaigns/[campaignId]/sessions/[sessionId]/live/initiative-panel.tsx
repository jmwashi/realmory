"use client";

import type { CampaignSessionDetail, EntitySummary } from "@realmory/db";
import { D5E_CONDITIONS } from "@realmory/domain";
import { ChevronLeft, ChevronRight, Dices, Plus, Skull, X } from "lucide-react";
import { useState } from "react";

import { getEntityFieldValue } from "@/lib/combat-ready";

import {
  addRosterEntryAction,
  advanceTurnAction,
  importSceneToRosterAction,
  removeRosterEntryAction,
  rollAllInitiativeAction,
  rollSingleInitiativeAction,
  setActiveRosterAction,
  toggleConditionAction,
  updateRosterEntryAction,
  updateRoundAction,
} from "./actions";

type InitiativePanelProps = {
  campaignId: string;
  entities: EntitySummary[];
  session: CampaignSessionDetail;
};

function getEffectiveHp(entry: { entity: EntitySummary | null; hp: number | null; maxHp: number | null }) {
  if (entry.entity) {
    const hp = Number.parseInt(getEntityFieldValue(entry.entity, "currentHp"), 10);
    const maxHp = Number.parseInt(getEntityFieldValue(entry.entity, "maxHp"), 10);
    return {
      hp: Number.isFinite(hp) ? hp : null,
      maxHp: Number.isFinite(maxHp) ? maxHp : null,
    };
  }
  return { hp: entry.hp, maxHp: entry.maxHp };
}

function getEffectiveAc(entry: { armorClass: number | null; entity: EntitySummary | null }) {
  if (entry.entity) {
    const ac = getEntityFieldValue(entry.entity, "armorClass");
    return ac || null;
  }
  return entry.armorClass != null ? String(entry.armorClass) : null;
}

export function InitiativePanel({ campaignId, entities, session }: InitiativePanelProps) {
  const [addMode, setAddMode] = useState<"library" | "adhoc">("library");
  const [conditionEntryId, setConditionEntryId] = useState<string | null>(null);
  const sessionId = session.id;
  const combatScenes = session.scenes.filter((s) => s.sceneType === "combat");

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
        <form action={rollAllInitiativeAction}>
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="sessionId" type="hidden" value={sessionId} />
          <button className="btn ghost sm" title="Roll all initiative" type="submit">
            <Dices size={13} />
          </button>
        </form>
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
          const { hp, maxHp } = getEffectiveHp(entry);
          const ac = getEffectiveAc(entry);
          const pct = hp != null && maxHp != null && maxHp > 0
            ? Math.max(0, Math.min(100, (hp / maxHp) * 100))
            : 100;
          const tone = pct < 25 ? "critical" : pct < 50 ? "wounded" : "healthy";
          const isOut = entry.isDead || entry.isDefeated;
          const conditions = entry.conditions.split(",").map((c) => c.trim()).filter(Boolean);
          const factionClass = `initiative-entry--${entry.faction}`;

          return (
            <div
              className={`initiative-entry ${active ? "initiative-entry--active" : ""} ${isOut ? "initiative-entry--out" : ""} ${factionClass}`}
              key={entry.id}
            >
              {active && <div className="initiative-active-bar" />}
              <form action={setActiveRosterAction}>
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="sessionId" type="hidden" value={sessionId} />
                <input name="rosterEntryId" type="hidden" value={entry.id} />
                <button className="initiative-entry-main" type="submit">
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
                      {entry.isDead && (
                        <span className="pill rust" style={{ marginLeft: 6, fontSize: 9 }}>
                          <Skull size={8} /> Dead
                        </span>
                      )}
                      {entry.isDefeated && !entry.isDead && (
                        <span className="pill brass" style={{ marginLeft: 6, fontSize: 9 }}>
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
                  {hp != null && maxHp != null && (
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

              {conditions.length > 0 && (
                <div className="initiative-conditions">
                  {conditions.map((condition) => (
                    <form action={toggleConditionAction} key={condition}>
                      <input name="campaignId" type="hidden" value={campaignId} />
                      <input name="sessionId" type="hidden" value={sessionId} />
                      <input name="rosterEntryId" type="hidden" value={entry.id} />
                      <input name="condition" type="hidden" value={condition} />
                      <button className="condition-chip" title={`Remove ${condition}`} type="submit">
                        {condition} <X size={8} />
                      </button>
                    </form>
                  ))}
                </div>
              )}

              <div className="initiative-entry-actions">
                <form action={rollSingleInitiativeAction}>
                  <input name="campaignId" type="hidden" value={campaignId} />
                  <input name="sessionId" type="hidden" value={sessionId} />
                  <input name="rosterEntryId" type="hidden" value={entry.id} />
                  <button className="btn ghost sm" style={{ height: 20, padding: 0, width: 20 }} title="Roll initiative" type="submit">
                    <Dices size={10} />
                  </button>
                </form>
                <button
                  className="btn ghost sm"
                  onClick={() => setConditionEntryId(conditionEntryId === entry.id ? null : entry.id)}
                  style={{ color: "var(--ink-4)", height: 20, padding: 0, width: 20 }}
                  title="Add condition"
                  type="button"
                >
                  +C
                </button>
                {!entry.isDead && (
                  <form action={updateRosterEntryAction}>
                    <input name="campaignId" type="hidden" value={campaignId} />
                    <input name="sessionId" type="hidden" value={sessionId} />
                    <input name="rosterEntryId" type="hidden" value={entry.id} />
                    <input name="label" type="hidden" value={entry.label} />
                    <input name="conditions" type="hidden" value={entry.conditions} />
                    <input name="faction" type="hidden" value={entry.faction} />
                    <input name="isDead" type="hidden" value="true" />
                    <button className="btn ghost sm" style={{ color: "var(--rust)", height: 20, padding: 0, width: 20 }} title="Mark dead" type="submit">
                      <Skull size={10} />
                    </button>
                  </form>
                )}
                <form action={removeRosterEntryAction} className="initiative-entry-remove">
                  <input name="campaignId" type="hidden" value={campaignId} />
                  <input name="sessionId" type="hidden" value={sessionId} />
                  <input name="rosterEntryId" type="hidden" value={entry.id} />
                  <button className="btn ghost sm" style={{ color: "var(--ink-4)", height: 20, padding: 0, width: 20 }} title="Remove" type="submit">
                    <X size={10} />
                  </button>
                </form>
              </div>

              {conditionEntryId === entry.id && (
                <div className="condition-dropdown">
                  {D5E_CONDITIONS.filter((c) => !conditions.includes(c)).map((condition) => (
                    <form action={toggleConditionAction} key={condition}>
                      <input name="campaignId" type="hidden" value={campaignId} />
                      <input name="sessionId" type="hidden" value={sessionId} />
                      <input name="rosterEntryId" type="hidden" value={entry.id} />
                      <input name="condition" type="hidden" value={condition} />
                      <button className="condition-dropdown-item" type="submit">
                        {condition}
                      </button>
                    </form>
                  ))}
                </div>
              )}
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

      {combatScenes.length > 0 && (
        <div style={{ borderTop: "1px solid var(--line)", padding: "8px 12px" }}>
          <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 6 }}>Import from scene</div>
          {combatScenes.map((scene) => (
            <form action={importSceneToRosterAction} key={scene.id} style={{ marginBottom: 4 }}>
              <input name="campaignId" type="hidden" value={campaignId} />
              <input name="sessionId" type="hidden" value={sessionId} />
              <input name="sceneId" type="hidden" value={scene.id} />
              <button className="btn ghost sm" style={{ fontSize: 11, width: "100%", justifyContent: "flex-start" }} type="submit">
                Import: {scene.title}
              </button>
            </form>
          ))}
        </div>
      )}

      <div style={{ borderTop: "1px solid var(--line)", padding: "10px 12px" }}>
        <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 6 }}>
          Add combatant
        </div>
        <div className="add-combatant-tabs">
          <button
            className={`add-combatant-tab ${addMode === "library" ? "add-combatant-tab--active" : ""}`}
            onClick={() => setAddMode("library")}
            type="button"
          >
            From library
          </button>
          <button
            className={`add-combatant-tab ${addMode === "adhoc" ? "add-combatant-tab--active" : ""}`}
            onClick={() => setAddMode("adhoc")}
            type="button"
          >
            Ad-hoc
          </button>
        </div>

        {addMode === "library" ? (
          <form action={addRosterEntryAction} style={{ display: "grid", gap: 4 }}>
            <input name="campaignId" type="hidden" value={campaignId} />
            <input name="sessionId" type="hidden" value={sessionId} />
            <select name="entityId" required style={{ fontSize: 11.5, height: 28 }}>
              <option value="">
                {entities.length > 0 ? "Choose character" : "No characters"}
              </option>
              {entities.map((entity) => (
                <option key={entity.id} value={entity.id}>
                  {entity.title} ({entity.type.name})
                </option>
              ))}
            </select>
            <div style={{ display: "flex", gap: 4 }}>
              <input name="label" placeholder="Label (optional)" style={{ flex: 1, fontSize: 11.5, height: 28 }} />
              <input name="initiative" placeholder="Init" type="number" style={{ fontSize: 11.5, height: 28, width: 50 }} />
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              <select name="faction" style={{ fontSize: 11.5, height: 28, flex: 1 }}>
                <option value="hostile">Hostile</option>
                <option value="friendly">Friendly</option>
                <option value="neutral">Neutral</option>
              </select>
            </div>
            <button className="btn sm" disabled={entities.length === 0} style={{ fontSize: 11 }} type="submit">
              <Plus size={10} /> Add
            </button>
          </form>
        ) : (
          <form action={addRosterEntryAction} style={{ display: "grid", gap: 4 }}>
            <input name="campaignId" type="hidden" value={campaignId} />
            <input name="sessionId" type="hidden" value={sessionId} />
            <input name="label" placeholder="Name" required style={{ fontSize: 11.5, height: 28 }} />
            <div style={{ display: "flex", gap: 4 }}>
              <input name="hp" placeholder="HP" type="number" style={{ fontSize: 11.5, height: 28, flex: 1 }} />
              <input name="maxHp" placeholder="Max HP" type="number" style={{ fontSize: 11.5, height: 28, flex: 1 }} />
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              <input name="armorClass" placeholder="AC" type="number" style={{ fontSize: 11.5, height: 28, flex: 1 }} />
              <input name="dexMod" placeholder="Dex Mod" type="number" style={{ fontSize: 11.5, height: 28, flex: 1 }} />
              <input name="initiative" placeholder="Init" type="number" style={{ fontSize: 11.5, height: 28, flex: 1 }} />
            </div>
            <select name="faction" style={{ fontSize: 11.5, height: 28 }}>
              <option value="hostile">Hostile</option>
              <option value="friendly">Friendly</option>
              <option value="neutral">Neutral</option>
            </select>
            <button className="btn sm" style={{ fontSize: 11 }} type="submit">
              <Plus size={10} /> Add ad-hoc
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
