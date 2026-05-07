import type { CampaignSessionDetail, SessionSceneSummary } from "@realmory/db";
import Link from "next/link";

import { MarkdownText } from "@/components/markdown-text";
import { SessionScratchpadEditor } from "@/components/session-scratchpad-editor";

type SceneNarrativeProps = {
  campaignId: string;
  scene: SessionSceneSummary;
  session: CampaignSessionDetail;
};

export function SceneNarrative({ campaignId, scene, session }: SceneNarrativeProps) {
  return (
    <div className="scene-content">
      {scene.boxedText && (
        <div className="scene-boxed-text">
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Read aloud
          </div>
          <MarkdownText campaignId={campaignId} className="drop-cap" text={scene.boxedText} />
        </div>
      )}

      {scene.gmNotes && (
        <div className="panel" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            GM notes
          </div>
          <MarkdownText campaignId={campaignId} text={scene.gmNotes} />
        </div>
      )}

      {scene.references.length > 0 && (
        <div>
          <div className="eyebrow" style={{ marginBottom: 8 }}>
            References
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {scene.references.map((reference) => (
              <Link
                className="session-panel-ref-card"
                href={`/campaigns/${campaignId}/entities/${reference.entity.id}`}
                key={reference.id}
                style={{ color: "inherit", textDecoration: "none" }}
              >
                <div>
                  <div className="ref-title">{reference.entity.title}</div>
                  <div className="ref-type">{reference.entity.type.name}</div>
                </div>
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
