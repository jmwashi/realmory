"use client";

import { createContext, useContext, useCallback, useState, useEffect, type ReactNode } from "react";
import type { SessionContextSummary } from "@realmory/db";

type SessionPanelContextValue = {
  activeSession: SessionContextSummary | null;
  campaignId: string;
  isPanelOpen: boolean;
  scratchpad: string;
  setScratchpad: (value: string) => void;
  togglePanel: () => void;
};

const SessionPanelContext = createContext<SessionPanelContextValue | null>(null);

export function useSessionPanel() {
  const ctx = useContext(SessionPanelContext);
  if (!ctx) throw new Error("useSessionPanel must be used within SessionPanelProvider");
  return ctx;
}

/** Returns null when outside a SessionPanelProvider (safe for topbar use). */
export function useSessionPanelSafe() {
  return useContext(SessionPanelContext);
}

export function SessionPanelProvider({
  activeSession,
  campaignId,
  children,
}: {
  activeSession: SessionContextSummary | null;
  campaignId: string;
  children: ReactNode;
}) {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [scratchpad, setScratchpad] = useState(activeSession?.scratchpad ?? "");

  const togglePanel = useCallback(() => setIsPanelOpen((v) => !v), []);

  useEffect(() => {
    setScratchpad(activeSession?.scratchpad ?? "");
  }, [activeSession?.id, activeSession?.scratchpad]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "j") {
        e.preventDefault();
        setIsPanelOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <SessionPanelContext.Provider
      value={{ activeSession, campaignId, isPanelOpen, scratchpad, setScratchpad, togglePanel }}
    >
      {children}
    </SessionPanelContext.Provider>
  );
}
