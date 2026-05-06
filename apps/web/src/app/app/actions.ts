"use server";

import { createWorkspaceWithCampaign } from "@realmory/db";
import { redirect } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

export async function createFirstCampaignAction(formData: FormData) {
  const session = await requireCurrentSession();
  const workspaceName = readFormValue(formData, "workspaceName");
  const campaignName = readFormValue(formData, "campaignName");
  const description = readFormValue(formData, "description");
  const systemKey = readFormValue(formData, "systemKey") || undefined;

  const { campaign } = await createWorkspaceWithCampaign({
    campaignName,
    ...(description ? { description } : {}),
    ownerUserId: session.user.id,
    ...(systemKey ? { systemKey } : {}),
    workspaceName,
  });

  redirect(`/campaigns/${campaign.id}`);
}

function readFormValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}
