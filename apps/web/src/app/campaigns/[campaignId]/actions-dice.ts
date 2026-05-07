"use server";

import { DiceRoll } from "@dice-roller/rpg-dice-roller";
import { createDiceRollLogForUser, type DiceRollSummary } from "@realmory/db";
import { diceNotationSchema } from "@realmory/domain";
import { revalidatePath } from "next/cache";

import { requireCurrentSession } from "@/lib/auth";

export async function rollDiceGlobalAction(formData: FormData): Promise<DiceRollSummary | null> {
  const session = await requireCurrentSession();
  const campaignId = formData.get("campaignId") as string;
  const sessionId = (formData.get("sessionId") as string) || undefined;
  const label = (formData.get("label") as string) || "";

  const notationRaw = (formData.get("notation") as string) || "1d20";
  const notation = diceNotationSchema.parse(notationRaw);
  const roll = new DiceRoll(notation);

  const result = await createDiceRollLogForUser({
    breakdown: roll.output,
    campaignId,
    label,
    notation: roll.notation,
    sessionId,
    total: roll.total,
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}`);
  if (sessionId) {
    revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}`);
    revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}/live`);
    revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}/encounter`);
  }

  return result;
}
