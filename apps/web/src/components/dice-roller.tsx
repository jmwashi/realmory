"use client";

import { Dice5, History, RotateCcw, X } from "lucide-react";
import { useMemo, useState, useTransition } from "react";

import { rollDiceGlobalAction } from "../app/campaigns/[campaignId]/actions-dice";
import { useDiceRoller } from "./dice-roller-provider";

const diceButtons = ["d4", "d6", "d8", "d10", "d12", "d20", "d100"] as const;
const quickLabels = [
  { label: "Adv", notation: "2d20kh1" },
  { label: "Dis", notation: "2d20kl1" },
  { label: "Check", notation: "1d20" },
  { label: "Damage", notation: "2d6" },
] as const;

type DiceRollerSurfaceProps = {
  onClose?: () => void;
  sessionIdOverride?: string | null;
  variant?: "floating" | "rail";
};

export function DiceRoller() {
  const { isOpen, toggleRoller } = useDiceRoller();

  if (!isOpen) return null;

  return (
    <div className="dice-popover-shell">
      <DiceRollerSurface onClose={toggleRoller} variant="floating" />
    </div>
  );
}

export function DiceRollerSurface({
  onClose,
  sessionIdOverride,
  variant = "rail",
}: DiceRollerSurfaceProps) {
  const { campaignId, sessionId, recentRolls, addRoll } = useDiceRoller();
  const [baseDie, setBaseDie] = useState("d20");
  const [diceCount, setDiceCount] = useState(1);
  const [modifier, setModifier] = useState(0);
  const [notation, setNotation] = useState("1d20");
  const [label, setLabel] = useState("");
  const [lastResult, setLastResult] = useState<{ breakdown: string; notation: string; total: number } | null>(null);
  const [isPending, startTransition] = useTransition();
  const effectiveSessionId = sessionIdOverride ?? sessionId;

  const composedNotation = useMemo(() => {
    const mod = modifier === 0 ? "" : modifier > 0 ? `+${modifier}` : String(modifier);
    return `${diceCount}${baseDie}${mod}`;
  }, [baseDie, diceCount, modifier]);

  function roll(rollNotation = notation || composedNotation) {
    const formData = new FormData();
    formData.set("campaignId", campaignId);
    formData.set("notation", rollNotation);
    formData.set("label", label);
    if (effectiveSessionId) formData.set("sessionId", effectiveSessionId);

    startTransition(async () => {
      const result = await rollDiceGlobalAction(formData);
      if (result) {
        setNotation(result.notation);
        setLastResult({
          breakdown: result.breakdown,
          notation: result.notation,
          total: result.total,
        });
        addRoll(result);
      }
    });
  }

  function selectDie(die: string) {
    setBaseDie(die);
    const next = `${diceCount}${die}${modifier === 0 ? "" : modifier > 0 ? `+${modifier}` : modifier}`;
    setNotation(next);
  }

  function syncComposedNotation(nextCount = diceCount, nextDie = baseDie, nextModifier = modifier) {
    const mod = nextModifier === 0 ? "" : nextModifier > 0 ? `+${nextModifier}` : String(nextModifier);
    setNotation(`${nextCount}${nextDie}${mod}`);
  }

  return (
    <section className={`dice-roller dice-roller--${variant}`}>
      <div className="dice-roller-header">
        <span style={{ alignItems: "center", display: "inline-flex", gap: 8 }}>
          <Dice5 size={14} />
          <span className="eyebrow">Roller</span>
        </span>
        <span className="mono" style={{ color: "var(--ink-4)", fontSize: 10 }}>
          Ctrl+D
        </span>
        {onClose && (
          <button className="btn ghost sm" onClick={onClose} type="button">
            <X size={12} />
          </button>
        )}
      </div>

      <div className="dice-roller-body">
        <div className="dice-roller-grid">
          {diceButtons.map((die) => (
            <button
              className={`dice-roller-btn ${baseDie === die ? "dice-roller-btn--active" : ""}`}
              disabled={isPending}
              key={die}
              onClick={() => selectDie(die)}
              type="button"
            >
              {die}
            </button>
          ))}
          <button
            className="dice-roller-btn"
            disabled={isPending}
            onClick={() => roll(composedNotation)}
            type="button"
          >
            Roll
          </button>
        </div>

        <div className="dice-controls">
          <label>
            <span>Dice</span>
            <input
              min={1}
              onChange={(event) => {
                const next = Math.max(1, Number(event.target.value) || 1);
                setDiceCount(next);
                syncComposedNotation(next);
              }}
              type="number"
              value={diceCount}
            />
          </label>
          <label>
            <span>Mod</span>
            <input
              onChange={(event) => {
                const next = Number(event.target.value) || 0;
                setModifier(next);
                syncComposedNotation(diceCount, baseDie, next);
              }}
              type="number"
              value={modifier}
            />
          </label>
        </div>

        <div className="dice-quick-row">
          {quickLabels.map((quick) => (
            <button
              className="btn ghost sm"
              disabled={isPending}
              key={quick.label}
              onClick={() => {
                setNotation(quick.notation);
                roll(quick.notation);
              }}
              type="button"
            >
              {quick.label}
            </button>
          ))}
        </div>

        <div className="dice-notation-row">
          <input
            className="dice-roller-input mono"
            onChange={(event) => setNotation(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                roll();
              }
            }}
            placeholder="2d6+4"
            value={notation}
          />
          <button className="btn primary sm" disabled={isPending} onClick={() => roll()} type="button">
            Roll
          </button>
        </div>

        <input
          className="dice-roller-input"
          onChange={(event) => setLabel(event.target.value)}
          placeholder="Label"
          value={label}
        />

        <div className="dice-roller-result">
          {lastResult ? (
            <>
              <div className="eyebrow">Last roll / {lastResult.notation}</div>
              <div className="dice-roller-result-total mono">{lastResult.total}</div>
              <div className="dice-roller-result-breakdown mono">{lastResult.breakdown}</div>
            </>
          ) : (
            <>
              <div className="eyebrow">Ready</div>
              <div className="dice-roller-result-total mono">--</div>
              <div className="dice-roller-result-breakdown mono">{composedNotation}</div>
            </>
          )}
        </div>

        <div className="dice-history-heading">
          <span className="eyebrow">
            <History size={11} /> History
          </span>
          {recentRolls.length > 0 && (
            <button className="btn ghost sm" onClick={() => setLastResult(null)} type="button">
              <RotateCcw size={10} />
            </button>
          )}
        </div>
        <div className="dice-roller-history">
          {recentRolls.slice(0, 8).map((roll) => (
            <div className="dice-roller-history-row" key={roll.id}>
              <span className="hist-total mono">{roll.total}</span>
              <span className="notation mono">{roll.notation}</span>
              {roll.label && <span className="hist-label">{roll.label}</span>}
            </div>
          ))}
          {recentRolls.length === 0 && <p className="dice-empty">No rolls yet.</p>}
        </div>
      </div>
    </section>
  );
}
