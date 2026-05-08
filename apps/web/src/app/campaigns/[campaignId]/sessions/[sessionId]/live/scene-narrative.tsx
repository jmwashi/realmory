import type { CampaignSessionDetail, SessionSceneSummary } from "@realmory/db";
import Link from "next/link";

import { MarkdownText } from "@/components/markdown-text";
import { SessionScratchpadEditor } from "@/components/session-scratchpad-editor";

type SceneNarrativeProps = {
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

export function SceneNarrative({ campaignId, scene, session }: SceneNarrativeProps) {
  const boxedText = getSectionContent(scene, "boxedText");
  const dramaticQuestion = getSectionContent(scene, "dramaticQuestion");
  const npcDialogue = getSectionContent(scene, "npcDialogue");
  const decisionPoints = getSectionContent(scene, "decisionPoints");
  const gmNotes = getSectionContent(scene, "gmNotes");
  const otherSections = scene.sections.filter(
    (s) => s.key !== "boxedText" && s.key !== "gmNotes" && s.key !== "dramaticQuestion" && s.key !== "npcDialogue" && s.key !== "decisionPoints" && s.content,
  );

  return (
    <div className="scene-content">
      {boxedText && (
        <div className="scene-boxed-text">
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Read aloud
          </div>
          <MarkdownText campaignId={campaignId} className="drop-cap" text={boxedText} />
        </div>
      )}

      {dramaticQuestion && (
        <div className="panel" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Dramatic question
          </div>
          <MarkdownText campaignId={campaignId} text={dramaticQuestion} />
        </div>
      )}

      {npcDialogue && (
        <div className="panel" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            NPC dialogue notes
          </div>
          <MarkdownText campaignId={campaignId} text={npcDialogue} />
        </div>
      )}

      {decisionPoints && (
        <div className="panel" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Decision points
          </div>
          <MarkdownText campaignId={campaignId} text={decisionPoints} />
        </div>
      )}

      {gmNotes && (
        <div className="panel" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            GM notes
          </div>
          <MarkdownText campaignId={campaignId} text={gmNotes} />
        </div>
      )}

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
          <div className="eyebrow" style={{ marginBottom: 8 }}>
            References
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
