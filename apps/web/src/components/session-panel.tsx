"use client";

import { Anchor, FileText, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { SessionScratchpadEditor } from "./session-scratchpad-editor";
import { useSessionPanel } from "./session-panel-provider";

export function SessionPanel() {
  const { activeSession, campaignId, isPanelOpen, togglePanel } = useSessionPanel();
  const [activeTab, setActiveTab] = useState<"scratchpad" | "references">("scratchpad");
  const pinnedReferences = activeSession?.references.filter((reference) => !reference.sceneId) ?? [];

  if (!isPanelOpen) return null;

  return (
    <>
      <button aria-label="Close session panel" className="session-panel-backdrop" onClick={togglePanel} type="button" />
      <aside className="session-panel">
        <div className="session-panel-header">
          <div style={{ flex: 1, minWidth: 0 }}>
            {activeSession ? (
              <>
                <div className="eyebrow" style={{ marginBottom: 2 }}>
                  Session
                </div>
                <div className="session-panel-title">{activeSession.title}</div>
                <span className={`pill ${activeSession.status === "live" ? "" : "muted"}`} style={{ marginTop: 4 }}>
                  {activeSession.status}
                </span>
              </>
            ) : (
              <div className="eyebrow">No active session</div>
            )}
          </div>
          <div style={{ alignItems: "center", display: "flex", gap: 4 }}>
            <span className="mono" style={{ color: "var(--ink-4)", fontSize: 10 }}>
              Ctrl+J
            </span>
            <button className="btn ghost sm" onClick={togglePanel} type="button">
              <X size={12} />
            </button>
          </div>
        </div>

        {activeSession ? (
          <>
            <div className="session-panel-tabs">
              <button
                className={`session-panel-tab ${activeTab === "scratchpad" ? "session-panel-tab--active" : ""}`}
                onClick={() => setActiveTab("scratchpad")}
                type="button"
              >
                <FileText size={12} /> Scratchpad
              </button>
              <button
                className={`session-panel-tab ${activeTab === "references" ? "session-panel-tab--active" : ""}`}
                onClick={() => setActiveTab("references")}
                type="button"
              >
                <Anchor size={12} /> References
              </button>
            </div>

            <div className="session-panel-content">
              {activeTab === "scratchpad" && (
                <SessionScratchpadEditor
                  campaignId={campaignId}
                  initialValue={activeSession.scratchpad}
                  rows={14}
                  sessionId={activeSession.id}
                />
              )}

              {activeTab === "references" && (
                <div style={{ display: "grid", gap: 6 }}>
                  {pinnedReferences.length > 0 ? (
                    pinnedReferences.map((reference) => (
                      <Link
                        className="session-panel-ref-card"
                        href={`/campaigns/${campaignId}/entities/${reference.entity.id}`}
                        key={reference.id}
                      >
                        <span className="pill muted" style={{ fontSize: 9 }}>
                          {reference.entity.type.name}
                        </span>
                        <strong>{reference.entity.title}</strong>
                        {reference.note && (
                          <p style={{ color: "var(--ink-3)", fontSize: 11.5, margin: 0 }}>
                            {reference.note}
                          </p>
                        )}
                      </Link>
                    ))
                  ) : (
                    <div className="session-panel-empty">
                      <p>No pinned references yet.</p>
                      <Link className="btn sm" href={`/campaigns/${campaignId}/sessions/${activeSession.id}`}>
                        Open prep
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="session-panel-empty">
            <p>No active session found.</p>
            <Link className="btn primary sm" href={`/campaigns/${campaignId}/sessions`}>
              View sessions
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
