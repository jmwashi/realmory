"use client";

import { createContext, useContext, useCallback, useState, useEffect, type ReactNode } from "react";
import type { DiceRollSummary } from "@realmory/db";

type DiceRollerContextValue = {
  campaignId: string;
  isOpen: boolean;
  recentRolls: DiceRollSummary[];
  sessionId: string | null;
  toggleRoller: () => void;
  addRoll: (roll: DiceRollSummary) => void;
};

const DiceRollerContext = createContext<DiceRollerContextValue | null>(null);

export function useDiceRoller() {
  const ctx = useContext(DiceRollerContext);
  if (!ctx) throw new Error("useDiceRoller must be used within DiceRollerProvider");
  return ctx;
}

/** Returns null when outside a DiceRollerProvider (safe for topbar use). */
export function useDiceRollerSafe() {
  return useContext(DiceRollerContext);
}

export function DiceRollerProvider({
  campaignId,
  children,
  initialRolls,
  sessionId,
}: {
  campaignId: string;
  children: ReactNode;
  initialRolls: DiceRollSummary[];
  sessionId: string | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [recentRolls, setRecentRolls] = useState<DiceRollSummary[]>(initialRolls);

  const toggleRoller = useCallback(() => setIsOpen((v) => !v), []);

  const addRoll = useCallback((roll: DiceRollSummary) => {
    setRecentRolls((prev) => [roll, ...prev].slice(0, 20));
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "d") {
        e.preventDefault();
        setIsOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    setRecentRolls(initialRolls);
  }, [initialRolls]);

  return (
    <DiceRollerContext.Provider
      value={{ campaignId, isOpen, recentRolls, sessionId, toggleRoller, addRoll }}
    >
      {children}
    </DiceRollerContext.Provider>
  );
}
