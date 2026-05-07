import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getCampaignForUser,
  getCampaignSessionForUser,
  listCampaignsForUser,
} from "@realmory/db";

import { requireCurrentSession } from "@/lib/auth";
import { FlairFleuron } from "@/components/flair";

import { AppShell } from "../../../../../app/app-shell";

type RecapPageProps = {
  params: Promise<{
    campaignId: string;
    sessionId: string;
  }>;
};

export const dynamic = "force-dynamic";

const SCENE_TYPE_TONES: Record<string, string> = {
  combat: "rust",
  narrative: "brass",
  freeform: "muted",
};

export default async function RecapPage({ params }: RecapPageProps) {
  const { campaignId, sessionId } = await params;
  const authSession = await requireCurrentSession();
  const [campaign, session, allCampaigns] = await Promise.all([
    getCampaignForUser({ campaignId, userId: authSession.user.id }),
    getCampaignSessionForUser({ campaignId, sessionId, userId: authSession.user.id }),
    listCampaignsForUser(authSession.user.id),
  ]);

  if (!campaign || !session) {
    notFound();
  }

  return (
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        userEmail={authSession.user.email}
        userName={authSession.user.name}
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        campaigns={allCampaigns.map((c) => ({ id: c.campaignId, name: c.campaignName }))}
        crumbs={[
          { label: "Sessions", href: `/campaigns/${campaignId}/sessions` },
          { label: session.title, href: `/campaigns/${campaignId}/sessions/${sessionId}` },
          "Recap",
        ]}
      >
        <div style={{ padding: "24px 32px 48px", maxWidth: 800, margin: "0 auto" }}>
          {/* Header */}
          <div style={{ marginBottom: 24 }}>
            <h1 className="display" style={{ margin: 0, fontSize: 36, lineHeight: 1.05 }}>
              {session.title}
            </h1>
            <div style={{ margin: "8px 0 4px", color: "var(--brass)" }}>
              <FlairFleuron width={120} />
            </div>
            <p style={{ margin: "4px 0 0", color: "var(--ink-2)", fontSize: 13.5 }}>
              {session.scenes.length} scene{session.scenes.length !== 1 ? "s" : ""} · {session.diceRollCount} roll{session.diceRollCount !== 1 ? "s" : ""} · {session.encounterRoster.length} combatant{session.encounterRoster.length !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Scenes */}
          {session.scenes.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <div className="eyebrow" style={{ marginBottom: 12 }}>Scenes</div>
              <div style={{ display: "grid", gap: 16 }}>
                {session.scenes.map((scene, idx) => (
                  <div key={scene.id} className="panel" style={{ padding: 18 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span className="mono" style={{ fontSize: 11, color: "var(--ink-4)" }}>
                        {idx + 1}.
                      </span>
                      <span className={`pill ${SCENE_TYPE_TONES[scene.sceneType] ?? "muted"}`} style={{ fontSize: 9 }}>
                        {scene.sceneType}
                      </span>
                      <span style={{ fontSize: 15, fontWeight: 600 }}>{scene.title}</span>
                      <span className={`pill ${scene.status === "resolved" ? "brass" : "muted"}`} style={{ fontSize: 9, marginLeft: "auto" }}>
                        {scene.status}
                      </span>
                    </div>

                    {scene.boxedText && (
                      <div className="scene-boxed-text" style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 13, lineHeight: 1.7, color: "var(--ink-2)" }}>
                          {scene.boxedText}
                        </div>
                      </div>
                    )}

                    {scene.gmNotes && (
                      <div style={{ fontSize: 12.5, lineHeight: 1.6, color: "var(--ink-2)", marginBottom: 8 }}>
                        {scene.gmNotes}
                      </div>
                    )}

                    {scene.references.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {scene.references.map((ref) => (
                          <Link
                            key={ref.id}
                            href={`/campaigns/${campaignId}/entities/${ref.entity.id}`}
                            className="chip"
                            style={{ textDecoration: "none", color: "inherit", fontSize: 10.5 }}
                          >
                            {ref.entity.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dice roll history */}
          {session.diceRolls.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <div className="eyebrow" style={{ marginBottom: 12 }}>Dice rolls</div>
              <div className="panel" style={{ padding: 12 }}>
                <div style={{ display: "grid", gap: 4 }}>
                  {session.diceRolls.map((roll) => (
                    <div key={roll.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderBottom: "1px solid var(--line)" }}>
                      <span className="mono" style={{ fontSize: 14, fontWeight: 700, color: "var(--accent)", width: 36 }}>
                        {roll.total}
                      </span>
                      <span className="mono" style={{ fontSize: 12, color: "var(--ink-2)" }}>
                        {roll.notation}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
                        {roll.breakdown}
                      </span>
                      {roll.label && (
                        <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--ink-3)", fontStyle: "italic" }}>
                          {roll.label}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Scratchpad notes */}
          {session.scratchpad && (
            <div style={{ marginBottom: 32 }}>
              <div className="eyebrow" style={{ marginBottom: 12 }}>Scratchpad notes</div>
              <div className="panel" style={{ padding: 16, fontSize: 13, lineHeight: 1.7, color: "var(--ink-2)", whiteSpace: "pre-wrap" }}>
                {session.scratchpad}
              </div>
            </div>
          )}

          {/* AI summary placeholder */}
          <div className="panel" style={{ padding: 24, textAlign: "center", background: "var(--accent-tint)", borderColor: "var(--accent)" }}>
            <div className="eyebrow" style={{ marginBottom: 8, color: "var(--accent)" }}>Coming soon</div>
            <p style={{ margin: 0, color: "var(--ink-2)", fontSize: 13.5 }}>
              AI-generated session summaries will appear here.
            </p>
          </div>
        </div>
      </AppShell>
    </div>
  );
}
