import { Swords, Zap } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getCampaignForUser,
  getCampaignSessionForUser,
  listCampaignsForUser,
  listEntitiesForUser,
  setActiveCampaignSessionForUser,
} from "@realmory/db";

import { requireCurrentSession } from "@/lib/auth";
import { listCombatReadyCharacters } from "@/lib/combat-ready";

import { AppShell } from "../../../../../app/app-shell";
import { InitiativePanel } from "./initiative-panel";
import { SceneCombat } from "./scene-combat";
import { SceneFreeform } from "./scene-freeform";
import { SceneNarrative } from "./scene-narrative";
import { SceneSelector } from "./scene-selector";
import { SessionRunRail } from "./session-run-rail";

type LiveCockpitPageProps = {
  params: Promise<{
    campaignId: string;
    sessionId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function LiveCockpitPage({ params }: LiveCockpitPageProps) {
  const { campaignId, sessionId } = await params;
  const authSession = await requireCurrentSession();
  const [campaign, session, entities, allCampaigns] = await Promise.all([
    getCampaignForUser({ campaignId, userId: authSession.user.id }),
    getCampaignSessionForUser({ campaignId, sessionId, userId: authSession.user.id }),
    listEntitiesForUser({ campaignId, userId: authSession.user.id }),
    listCampaignsForUser(authSession.user.id),
  ]);

  if (!campaign || !session) {
    notFound();
  }

  // Set this as the active campaign session
  await setActiveCampaignSessionForUser({
    campaignId,
    sessionId,
    userId: authSession.user.id,
  });

  const activeScene = session.scenes.find((s) => s.isActive) ?? session.scenes[0] ?? null;
  const isCombat = activeScene?.sceneType === "combat";
  const combatReadyEntities = listCombatReadyCharacters(entities);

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
          "Live",
        ]}
      >
        <div className={`cockpit ${isCombat ? "cockpit--combat" : "cockpit--narrative"}`}>
          {/* Initiative panel, only for combat scenes */}
          {isCombat && (
            <InitiativePanel
              campaignId={campaignId}
              entities={combatReadyEntities}
              session={session}
            />
          )}

          {/* Scene area */}
          <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
            {/* Scene header */}
            <div className="scene-header">
              <span className="pill">
                <Zap size={10} /> LIVE
              </span>
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                {session.title}
              </span>
              <span style={{ flex: 1 }} />
              <Link
                href={`/campaigns/${campaignId}/sessions/${sessionId}`}
                className="btn ghost sm"
                style={{ textDecoration: "none" }}
              >
                Prep view
              </Link>
              <Link
                href={`/campaigns/${campaignId}/sessions/${sessionId}/encounter`}
                className="btn sm"
                style={{ textDecoration: "none" }}
              >
                <Swords size={12} /> Encounter
              </Link>
            </div>

            {/* Scene tabs */}
            <SceneSelector
              campaignId={campaignId}
              scenes={session.scenes}
              sessionId={sessionId}
            />

            {/* Scene content, layout depends on type */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px 48px" }}>
              {activeScene ? (
                activeScene.sceneType === "combat" ? (
                  <SceneCombat campaignId={campaignId} scene={activeScene} session={session} />
                ) : activeScene.sceneType === "narrative" ? (
                  <SceneNarrative campaignId={campaignId} scene={activeScene} session={session} />
                ) : (
                  <SceneFreeform campaignId={campaignId} scene={activeScene} session={session} />
                )
              ) : (
                <div className="panel" style={{ padding: 32, textAlign: "center" }}>
                  <div className="eyebrow" style={{ marginBottom: 8 }}>No scenes</div>
                  <p style={{ margin: 0, color: "var(--ink-2)", fontSize: 13.5 }}>
                    Add scenes in the{" "}
                    <Link href={`/campaigns/${campaignId}/sessions/${sessionId}`} style={{ color: "var(--accent)" }}>
                      prep view
                    </Link>
                    {" "}to start running this session.
                  </p>
                </div>
              )}
            </div>
          </div>
          <SessionRunRail campaignId={campaignId} scene={activeScene} session={session} />
        </div>
      </AppShell>
    </div>
  );
}
