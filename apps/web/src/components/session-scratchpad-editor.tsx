"use client";

import { Save } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import { updateSessionScratchpadAction } from "@/app/campaigns/[campaignId]/sessions/actions";
import { WikiTextarea } from "@/app/campaigns/[campaignId]/entities/wiki-textarea";

import { useSessionPanelSafe } from "./session-panel-provider";

type SessionScratchpadEditorProps = {
  campaignId: string;
  initialValue: string;
  rows?: number;
  sessionId: string;
};

export function SessionScratchpadEditor({
  campaignId,
  initialValue,
  rows = 5,
  sessionId,
}: SessionScratchpadEditorProps) {
  const sessionPanel = useSessionPanelSafe();
  const usesSharedScratchpad = sessionPanel?.activeSession?.id === sessionId;
  const [localScratchpad, setLocalScratchpad] = useState(initialValue);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!usesSharedScratchpad) {
      setLocalScratchpad(initialValue);
    }
  }, [initialValue, usesSharedScratchpad]);

  const scratchpad = usesSharedScratchpad ? sessionPanel.scratchpad : localScratchpad;
  const setScratchpad = usesSharedScratchpad ? sessionPanel.setScratchpad : setLocalScratchpad;

  function handleSaveScratchpad() {
    const formData = new FormData();
    formData.set("campaignId", campaignId);
    formData.set("sessionId", sessionId);
    formData.set("scratchpad", scratchpad);

    startTransition(() => {
      void updateSessionScratchpadAction(formData);
    });
  }

  return (
    <div className="scratchpad-editor">
      <WikiTextarea
        campaignId={campaignId}
        name="scratchpad"
        onValueChange={setScratchpad}
        placeholder="Running notes, rulings, reminders..."
        rows={rows}
        value={scratchpad}
      />
      <button
        className="btn sm"
        disabled={isPending}
        onClick={handleSaveScratchpad}
        type="button"
      >
        <Save size={11} /> {isPending ? "Saving..." : "Save"}
      </button>
    </div>
  );
}
