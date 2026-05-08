import type { CampaignSessionDetail, SessionSceneSummary } from "@realmory/db";
import Link from "next/link";

import { MarkdownText } from "@/components/markdown-text";
import { SessionScratchpadEditor } from "@/components/session-scratchpad-editor";

type SceneFreeformProps = {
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

export function SceneFreeform({ campaignId, scene, session }: SceneFreeformProps) {
  const boxedText = getSectionContent(scene, "boxedText");
  const explorationNotes = getSectionContent(scene, "explorationNotes");
  const discoveries = getSectionContent(scene, "discoveries");
  const ambientDescriptions = getSectionContent(scene, "ambientDescriptions");
  const gmNotes = getSectionContent(scene, "gmNotes");
  const otherSections = scene.sections.filter(
    (s) => s.key !== "boxedText" && s.key !== "gmNotes" && s.key !== "explorationNotes" && s.key !== "discoveries" && s.key !== "ambientDescriptions" && s.content,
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

      {explorationNotes && (
        <div className="panel" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Exploration notes
          </div>
          <MarkdownText campaignId={campaignId} text={explorationNotes} />
        </div>
      )}

      {discoveries && (
        <div className="panel" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Discoveries
          </div>
          <MarkdownText campaignId={campaignId} text={discoveries} />
        </div>
      )}

      {ambientDescriptions && (
        <div className="panel" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Ambient descriptions
          </div>
          <MarkdownText campaignId={campaignId} text={ambientDescriptions} />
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
          rows={7}
          sessionId={session.id}
        />
      </div>
    </div>
  );
}
