import type { CampaignSessionDetail, SessionSceneSummary } from "@realmory/db";
import { Anchor } from "lucide-react";
import Link from "next/link";

import { DiceRollerSurface } from "@/components/dice-roller";

type SessionRunRailProps = {
  campaignId: string;
  scene: SessionSceneSummary | null;
  session: CampaignSessionDetail;
};

export function SessionRunRail({ campaignId, scene, session }: SessionRunRailProps) {
  const pinnedReferences = session.references.filter((reference) => !reference.sceneId);
  const sceneReferences = scene?.references ?? [];

  return (
    <aside className="session-run-rail">
      <DiceRollerSurface sessionIdOverride={session.id} variant="rail" />

      <section className="run-rail-section">
        <div className="run-rail-heading">
          <Anchor size={13} />
          <span className="eyebrow">Pinned</span>
        </div>
        <div className="run-ref-list">
          {pinnedReferences.map((reference) => (
            <Link
              className="run-ref-card"
              href={`/campaigns/${campaignId}/entities/${reference.entity.id}`}
              key={reference.id}
            >
              <span className="ref-title">{reference.entity.title}</span>
              <span className="ref-type">
                {reference.entity.type.name}
                {reference.note ? ` / ${reference.note}` : ""}
              </span>
            </Link>
          ))}
          {pinnedReferences.length === 0 && <p className="run-empty">No pinned references.</p>}
        </div>
      </section>

      {sceneReferences.length > 0 && (
        <section className="run-rail-section">
          <div className="run-rail-heading">
            <Anchor size={13} />
            <span className="eyebrow">Scene refs</span>
          </div>
          <div className="run-ref-list">
            {sceneReferences.map((reference) => (
              <Link
                className="run-ref-card"
                href={`/campaigns/${campaignId}/entities/${reference.entity.id}`}
                key={reference.id}
              >
                <span className="ref-title">{reference.entity.title}</span>
                <span className="ref-type">{reference.entity.type.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}
