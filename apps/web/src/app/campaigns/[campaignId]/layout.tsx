import { notFound } from "next/navigation";

import {
  getActiveSessionContextForUser,
  getCampaignForUser,
  listCampaignDiceRollsForUser,
} from "@realmory/db";

import { requireCurrentSession } from "@/lib/auth";
import { DiceRollerProvider } from "@/components/dice-roller-provider";
import { DiceRoller } from "@/components/dice-roller";
import { SessionPanelProvider } from "@/components/session-panel-provider";
import { SessionPanel } from "@/components/session-panel";

export const dynamic = "force-dynamic";

type CampaignLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ campaignId: string }>;
};

export default async function CampaignLayout({ children, params }: CampaignLayoutProps) {
  const { campaignId } = await params;
  const authSession = await requireCurrentSession();

  const [campaign, sessionContext, recentRolls] = await Promise.all([
    getCampaignForUser({ campaignId, userId: authSession.user.id }),
    getActiveSessionContextForUser({ campaignId, userId: authSession.user.id }),
    listCampaignDiceRollsForUser({ campaignId, userId: authSession.user.id, limit: 20 }),
  ]);

  if (!campaign) {
    notFound();
  }

  return (
    <SessionPanelProvider activeSession={sessionContext} campaignId={campaignId}>
      <DiceRollerProvider
        campaignId={campaignId}
        initialRolls={recentRolls}
        sessionId={sessionContext?.id ?? null}
      >
        {children}
        <SessionPanel />
        <DiceRoller />
      </DiceRollerProvider>
    </SessionPanelProvider>
  );
}
