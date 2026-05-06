"use server";

import { createWorkspaceWithCampaign } from "@realmory/db";
import { redirect } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

export async function createFirstCampaignAction(formData: FormData) {
  const session = await requireCurrentSession();
  const workspaceName = readFormValue(formData, "workspaceName");
  const campaignName = readFormValue(formData, "campaignName");

  const { campaign } = await createWorkspaceWithCampaign({
    campaignName,
    ownerUserId: session.user.id,
    workspaceName,
  });

  redirect(`/campaigns/${campaign.id}`);
}

function readFormValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}
