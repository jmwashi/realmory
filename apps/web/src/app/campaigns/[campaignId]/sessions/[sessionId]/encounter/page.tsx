import { getCampaignSessionForUser } from "@realmory/db";
import { notFound, redirect } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

type LegacyEncounterPageProps = {
  params: Promise<{
    campaignId: string;
    sessionId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function LegacyEncounterPage({ params }: LegacyEncounterPageProps) {
  const { campaignId, sessionId } = await params;
  const authSession = await requireCurrentSession();
  const session = await getCampaignSessionForUser({
    campaignId,
    sessionId,
    userId: authSession.user.id,
  });

  if (!session) {
    notFound();
  }

  const attachedScene =
    session.scenes.find((scene) => scene.isActive && scene.encounterRun) ??
    session.scenes.find((scene) => scene.encounterRun);

  if (attachedScene?.encounterRun) {
    redirect(
      `/campaigns/${campaignId}/encounters/${attachedScene.encounterRun.encounterId}/runs/${attachedScene.encounterRun.id}`,
    );
  }

  redirect(`/campaigns/${campaignId}/sessions/${sessionId}`);
}
