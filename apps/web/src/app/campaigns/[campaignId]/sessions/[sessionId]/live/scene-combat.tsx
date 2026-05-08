import type { CampaignSessionDetail, SessionSceneSummary } from "@realmory/db";
import Link from "next/link";

import { MarkdownText } from "@/components/markdown-text";
import { SessionScratchpadEditor } from "@/components/session-scratchpad-editor";

type SceneCombatProps = {
  campaignId: string;
  scene: SessionSceneSummary;
  session: CampaignSessionDetail;
};

function getSectionContent(scene: SessionSceneSummary, key: string): string {
  const section = scene.sections.find((s) => s.key === key);
  if (section?.content) return section.content;
  if (key === "boxedText") return scene.boxedText;
  if (key === "gmNotes") return scene.gmNotes;
  return "";
}

export function SceneCombat({ campaignId, scene, session }: SceneCombatProps) {
  const boxedText = getSectionContent(scene, "boxedText");
  const tactics = getSectionContent(scene, "tactics") || getSectionContent(scene, "gmNotes");
  const otherSections = scene.sections.filter(
    (s) => s.key !== "boxedText" && s.key !== "gmNotes" && s.key !== "tactics" && s.content,
  );
  const encounterRun = scene.encounterRun;

  return (
    <div className="scene-content scene-content--combat">
      <div className="now-next-grid">
        <div className="panel now-panel" style={{ borderColor: "var(--accent)", padding: 14 }}>
          <div className="eyebrow" style={{ color: "var(--accent)", marginBottom: 6 }}>
            Encounter
          </div>
          <div style={{ fontSize: 17, fontWeight: 600 }}>{encounterRun?.encounterTitle ?? "No encounter attached"}</div>
          <div style={{ color: "var(--ink-2)", fontSize: 12, marginTop: 4 }}>
            {encounterRun ? `${encounterRun.status} / round ${encounterRun.currentRound} / ${encounterRun.combatantCount} combatants` : "Attach one in scene prep."}
          </div>
        </div>
        <div className="panel next-panel" style={{ padding: 14 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Table notepad
          </div>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{encounterRun ? "Open encounter run" : "Scene planning only"}</div>
          <div style={{ color: "var(--ink-3)", fontSize: 12, marginTop: 4 }}>
            {encounterRun ? "Initiative, HP, and conditions live in the encounter screen." : "Create or attach an encounter from prep."}
          </div>
        </div>
      </div>

      {encounterRun && (
        <Link
          className="panel scene-encounter-live-link"
          href={`/campaigns/${campaignId}/encounters/${encounterRun.encounterId}/runs/${encounterRun.id}`}
        >
          <span>
            <strong>{encounterRun.encounterTitle}</strong>
            <small>Open the DM combat notepad for initiative, HP, conditions, and active turn.</small>
          </span>
          <span className="btn sm primary">Open encounter</span>
        </Link>
      )}

      {boxedText && (
        <div className="scene-boxed-text">
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Read aloud
          </div>
          <MarkdownText campaignId={campaignId} className="drop-cap" text={boxedText} />
        </div>
      )}

      <div className="panel" style={{ padding: 16 }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>
          Scene tactics
        </div>
        {tactics ? (
          <MarkdownText campaignId={campaignId} text={tactics} />
        ) : (
          <p style={{ color: "var(--ink-3)", fontSize: 12.5, margin: 0 }}>No tactics logged for this scene.</p>
        )}
      </div>

      {otherSections.length > 0 && (
        <div style={{ display: "grid", gap: 12 }}>
          {otherSections.map((section) => (
            <div className="panel" key={section.id} style={{ padding: 14 }}>
              <div className="eyebrow" style={{ marginBottom: 8 }}>{section.title}</div>
              <MarkdownText campaignId={campaignId} text={section.content} />
            </div>
          ))}
        </div>
      )}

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
