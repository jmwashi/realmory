"use server";

import { DiceRoll } from "@dice-roller/rpg-dice-roller";
import {
  addSessionReferenceForUser,
  advanceEncounterTurnForUser,
  attachEncounterToSceneForUser,
  createCampaignSessionForUser,
  createDiceRollLogForUser,
  createEncounterRosterEntryForUser,
  createSceneSectionForUser,
  createSessionSceneForUser,
  createSessionSectionForUser,
  deleteCampaignSessionForUser,
  deleteSceneSectionForUser,
  deleteSessionSectionForUser,
  detachEncounterFromSceneForUser,
  importCombatSceneToRosterForUser,
  removeEncounterRosterEntryForUser,
  removeSessionReferenceForUser,
  rollAllInitiativeForUser,
  rollSingleInitiativeForUser,
  setActiveCampaignSessionForUser,
  setActiveEncounterRosterEntryForUser,
  setActiveSessionSceneForUser,
  toggleEncounterConditionForUser,
  updateCampaignSessionRoundForUser,
  updateCampaignSessionStatusForUser,
  updateEncounterRosterEntryForUser,
  updateEntityFieldForUser,
  updateSceneSectionForUser,
  updateSessionSceneForUser,
  updateSessionScratchpadForUser,
  updateSessionSectionForUser,
} from "@realmory/db";
import { diceNotationSchema } from "@realmory/domain";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

export async function createCampaignSessionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const created = await createCampaignSessionForUser({
    campaignId,
    summary: readFormValue(formData, "summary"),
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}/sessions`);

  if (!created) {
    redirect(`/campaigns/${campaignId}/sessions`);
  }

  redirect(`/campaigns/${campaignId}/sessions/${created.id}`);
}

export async function updateSessionScratchpadAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await updateSessionScratchpadForUser({
    campaignId,
    scratchpad: readFormValue(formData, "scratchpad"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function createSessionSceneAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await createSessionSceneForUser({
    campaignId,
    sceneType: readFormValue(formData, "sceneType") || "freeform",
    sessionId,
    status: "active",
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function updateSessionSceneAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await updateSessionSceneForUser({
    boxedText: readFormValue(formData, "boxedText"),
    campaignId,
    gmNotes: readFormValue(formData, "gmNotes"),
    isActive: readBooleanValue(formData, "isActive"),
    sceneId: readFormValue(formData, "sceneId"),
    sceneType: readFormValue(formData, "sceneType") || "freeform",
    sessionId,
    status: readFormValue(formData, "status"),
    summary: readFormValue(formData, "summary"),
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function setActiveSceneAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await setActiveSessionSceneForUser({
    campaignId,
    sceneId: readFormValue(formData, "sceneId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function addSessionReferenceAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");
  const sceneId = readOptionalFormValue(formData, "sceneId");

  await addSessionReferenceForUser({
    campaignId,
    entityId: readFormValue(formData, "entityId"),
    note: readFormValue(formData, "note"),
    ...(sceneId ? { sceneId } : {}),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function removeSessionReferenceAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await removeSessionReferenceForUser({
    campaignId,
    referenceId: readFormValue(formData, "referenceId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function attachEncounterToSceneAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");
  const encounterId = readOptionalFormValue(formData, "encounterId");

  await attachEncounterToSceneForUser({
    campaignId,
    ...(encounterId ? { encounterId } : {}),
    sceneId: readFormValue(formData, "sceneId"),
    sessionId,
    title: readOptionalFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
  revalidatePath(`/campaigns/${campaignId}/encounters`);
}

export async function detachEncounterFromSceneAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await detachEncounterFromSceneForUser({
    campaignId,
    sceneId: readFormValue(formData, "sceneId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
  revalidatePath(`/campaigns/${campaignId}/encounters`);
}

export async function createEncounterRosterEntryAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");
  const entityId = readOptionalFormValue(formData, "entityId") ?? null;

  await createEncounterRosterEntryForUser({
    campaignId,
    ...(entityId ? { entityId } : {}),
    armorClass: readNullableInteger(formData, "armorClass"),
    dexMod: readNullableInteger(formData, "dexMod"),
    faction: (readOptionalFormValue(formData, "faction") as "hostile" | "friendly" | "neutral") ?? "hostile",
    hp: readNullableInteger(formData, "hp"),
    initiative: readNullableInteger(formData, "initiative"),
    isHidden: readBooleanValue(formData, "isHidden"),
    label: readFormValue(formData, "label"),
    maxHp: readNullableInteger(formData, "maxHp"),
    notes: readFormValue(formData, "notes"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function updateEncounterRosterEntryAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await updateEncounterRosterEntryForUser({
    campaignId,
    conditions: readFormValue(formData, "conditions"),
    faction: (readOptionalFormValue(formData, "faction") as "hostile" | "friendly" | "neutral") ?? "hostile",
    hp: readNullableInteger(formData, "hp"),
    initiative: readNullableInteger(formData, "initiative"),
    isDead: readBooleanValue(formData, "isDead"),
    isDefeated: readBooleanValue(formData, "isDefeated"),
    isHidden: readBooleanValue(formData, "isHidden"),
    label: readFormValue(formData, "label"),
    maxHp: readNullableInteger(formData, "maxHp"),
    notes: readFormValue(formData, "notes"),
    rosterEntryId: readFormValue(formData, "rosterEntryId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function removeEncounterRosterEntryAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await removeEncounterRosterEntryForUser({
    campaignId,
    rosterEntryId: readFormValue(formData, "rosterEntryId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function setActiveRosterEntryAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await setActiveEncounterRosterEntryForUser({
    campaignId,
    rosterEntryId: readOptionalFormValue(formData, "rosterEntryId") ?? null,
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function advanceEncounterTurnAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");
  const direction = readFormValue(formData, "direction") === "previous" ? "previous" : "next";

  await advanceEncounterTurnForUser({
    campaignId,
    direction,
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function updateCampaignSessionRoundAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await updateCampaignSessionRoundForUser({
    campaignId,
    delta: Number(readFormValue(formData, "delta")),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function updateCockpitEntityFieldAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");
  const entityId = readFormValue(formData, "entityId");
  const deltaValue = readFormValue(formData, "delta");
  const delta = deltaValue ? Number(deltaValue) : undefined;

  await updateEntityFieldForUser({
    campaignId,
    ...(Number.isFinite(delta) ? { delta } : {}),
    entityId,
    fieldKey: readFormValue(formData, "fieldKey"),
    userId: session.user.id,
    value: readJoinedFormValues(formData, "value"),
  });

  revalidateCockpit(campaignId, sessionId);
  revalidatePath(`/campaigns/${campaignId}`);
  revalidatePath(`/campaigns/${campaignId}/entities/${entityId}`);
}

export async function rollDiceAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");
  const notation = diceNotationSchema.parse(readFormValue(formData, "notation"));
  const roll = new DiceRoll(notation);

  await createDiceRollLogForUser({
    breakdown: roll.output,
    campaignId,
    notation: roll.notation,
    sessionId,
    total: roll.total,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function importCombatSceneToRosterAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await importCombatSceneToRosterForUser({
    campaignId,
    sceneId: readFormValue(formData, "sceneId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function rollAllInitiativeAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await rollAllInitiativeForUser({
    campaignId,
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function rollSingleInitiativeAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await rollSingleInitiativeForUser({
    campaignId,
    rosterEntryId: readFormValue(formData, "rosterEntryId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function toggleConditionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await toggleEncounterConditionForUser({
    campaignId,
    condition: readFormValue(formData, "condition"),
    rosterEntryId: readFormValue(formData, "rosterEntryId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function createSessionSectionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await createSessionSectionForUser({
    campaignId,
    content: readFormValue(formData, "content"),
    sessionId,
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function updateSessionSectionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await updateSessionSectionForUser({
    campaignId,
    content: readFormValue(formData, "content"),
    sectionId: readFormValue(formData, "sectionId"),
    sessionId,
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function deleteSessionSectionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await deleteSessionSectionForUser({
    campaignId,
    sectionId: readFormValue(formData, "sectionId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function createSceneSectionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await createSceneSectionForUser({
    campaignId,
    content: readFormValue(formData, "content"),
    sceneId: readFormValue(formData, "sceneId"),
    sessionId,
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function updateSceneSectionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await updateSceneSectionForUser({
    campaignId,
    content: readFormValue(formData, "content"),
    sceneId: readFormValue(formData, "sceneId"),
    sectionId: readFormValue(formData, "sectionId"),
    sessionId,
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function deleteSceneSectionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await deleteSceneSectionForUser({
    campaignId,
    sceneId: readFormValue(formData, "sceneId"),
    sectionId: readFormValue(formData, "sectionId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateCockpit(campaignId, sessionId);
}

export async function updateCampaignSessionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");
  const status = readOptionalFormValue(formData, "status");

  if (status) {
    await updateCampaignSessionStatusForUser({
      campaignId,
      sessionId,
      status,
      userId: session.user.id,
    });
  }

  revalidateCockpit(campaignId, sessionId);
}

export async function setActiveCampaignSessionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await setActiveCampaignSessionForUser({
    campaignId,
    sessionId,
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}/sessions`);
  redirect(`/campaigns/${campaignId}/sessions/${sessionId}/live`);
}

export async function deleteCampaignSessionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const sessionId = readFormValue(formData, "sessionId");

  await deleteCampaignSessionForUser({
    campaignId,
    sessionId,
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}/sessions`);
  redirect(`/campaigns/${campaignId}/sessions`);
}

function revalidateCockpit(campaignId: string, sessionId: string) {
  revalidatePath(`/campaigns/${campaignId}/sessions`);
  revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}`);
  revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}/live`);
  revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}/encounter`);
}

function readFormValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

function readOptionalFormValue(formData: FormData, key: string) {
  const value = readFormValue(formData, key);

  return value || undefined;
}

function readBooleanValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return value === "true" || value === "on";
}

function readNullableInteger(formData: FormData, key: string) {
  const value = readFormValue(formData, key);

  if (!value) {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
}

function readJoinedFormValues(formData: FormData, key: string) {
  return formData
    .getAll(key)
    .flatMap((value) => (typeof value === "string" ? [value] : []))
    .map((value) => value.trim())
    .filter(Boolean)
    .join("\n");
}
