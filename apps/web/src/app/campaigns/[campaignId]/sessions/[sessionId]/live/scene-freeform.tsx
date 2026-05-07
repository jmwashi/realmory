import type { CampaignSessionDetail, SessionSceneSummary } from "@realmory/db";

import { MarkdownText } from "@/components/markdown-text";
import { SessionScratchpadEditor } from "@/components/session-scratchpad-editor";

type SceneFreeformProps = {
  campaignId: string;
  scene: SessionSceneSummary;
  session: CampaignSessionDetail;
};

export function SceneFreeform({ campaignId, scene, session }: SceneFreeformProps) {
  return (
    <div className="scene-content">
      {scene.boxedText && (
        <div className="scene-boxed-text">
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Read aloud
          </div>
          <MarkdownText campaignId={campaignId} text={scene.boxedText} />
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

      <div className="panel" style={{ padding: 14 }}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>
          Scratchpad
        </div>
        <SessionScratchpadEditor
          campaignId={campaignId}
          initialValue={session.scratchpad}
          rows={7}
          sessionId={session.id}
        />
      </div>
    </div>
  );
}
