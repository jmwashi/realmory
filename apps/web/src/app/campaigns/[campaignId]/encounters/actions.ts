"use server";

import {
  addEncounterCombatantForUser,
  advanceEncounterRunTurnForUser,
  applyEncounterCombatantHpDeltaForUser,
  createEncounterForUser,
  createEncounterRunForUser,
  deleteEncounterForUser,
  quickCreateEncounterCombatantForUser,
  removeEncounterCombatantForUser,
  rollEncounterCombatantInitiativeForUser,
  rollEncounterRunInitiativeForUser,
  saveEncounterRunAsTemplateForUser,
  setActiveEncounterCombatantForUser,
  toggleEncounterCombatantConditionForUser,
  updateEncounterCombatantForUser,
  updateEncounterForUser,
  updateEncounterRunForUser,
  updateEncounterRunRoundForUser,
} from "@realmory/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

export async function createEncounterAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounter = await createEncounterForUser({
    campaignId,
    prepNotes: readFormValue(formData, "prepNotes"),
    status: (readOptionalFormValue(formData, "status") ?? "draft") as "draft" | "ready" | "completed" | "archived",
    summary: readFormValue(formData, "summary"),
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}/encounters`);
  redirect(`/campaigns/${campaignId}/encounters/${encounter.id}`);
}

export async function updateEncounterAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");

  await updateEncounterForUser({
    campaignId,
    encounterId,
    prepNotes: readFormValue(formData, "prepNotes"),
    status: (readOptionalFormValue(formData, "status") ?? "draft") as "draft" | "ready" | "completed" | "archived",
    summary: readFormValue(formData, "summary"),
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId);
}

export async function deleteEncounterAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");

  await deleteEncounterForUser({
    campaignId,
    encounterId: readFormValue(formData, "encounterId"),
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}/encounters`);
  redirect(`/campaigns/${campaignId}/encounters`);
}

export async function createEncounterRunAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const run = await createEncounterRunForUser({
    campaignId,
    encounterId,
    sceneId: readOptionalFormValue(formData, "sceneId") ?? null,
    sessionId: readOptionalFormValue(formData, "sessionId") ?? null,
    status: (readOptionalFormValue(formData, "status") ?? "setup") as "setup" | "live" | "completed",
    userId: session.user.id,
  });

  if (!run) {
    revalidateEncounter(campaignId, encounterId);
    redirect(`/campaigns/${campaignId}/encounters/${encounterId}`);
  }

  revalidateEncounter(campaignId, encounterId, run.id);
  redirect(`/campaigns/${campaignId}/encounters/${encounterId}/runs/${run.id}`);
}

export async function addEncounterCombatantAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readOptionalFormValue(formData, "runId");
  const entityId = readOptionalFormValue(formData, "entityId");

  await addEncounterCombatantForUser({
    armorClass: readNullableInteger(formData, "armorClass"),
    campaignId,
    conditions: readFormValue(formData, "conditions"),
    encounterId,
    ...(entityId ? { entityId } : {}),
    faction: readFaction(formData),
    hp: readNullableInteger(formData, "hp"),
    initiative: readNullableInteger(formData, "initiative"),
    initiativeModifier: readNullableInteger(formData, "initiativeModifier"),
    isHidden: readBooleanValue(formData, "isHidden"),
    label: readFormValue(formData, "label"),
    makeCombatReady: readBooleanValue(formData, "makeCombatReady"),
    maxHp: readNullableInteger(formData, "maxHp"),
    notes: readFormValue(formData, "notes"),
    ...(runId ? { runId } : {}),
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function quickCreateEncounterCombatantAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await quickCreateEncounterCombatantForUser({
    armorClass: readNullableInteger(formData, "armorClass"),
    campaignId,
    encounterId,
    faction: readFaction(formData),
    hp: readNullableInteger(formData, "hp"),
    initiative: readNullableInteger(formData, "initiative"),
    initiativeModifier: readNullableInteger(formData, "initiativeModifier"),
    maxHp: readNullableInteger(formData, "maxHp"),
    notes: readFormValue(formData, "notes"),
    role: readCharacterRole(formData),
    runId,
    title: readFormValue(formData, "title"),
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
  revalidatePath(`/campaigns/${campaignId}`);
}

export async function updateEncounterCombatantAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await updateEncounterCombatantForUser({
    armorClass: readNullableInteger(formData, "armorClass"),
    campaignId,
    combatantId: readFormValue(formData, "combatantId"),
    conditions: readFormValue(formData, "conditions"),
    faction: readFaction(formData),
    hp: readNullableInteger(formData, "hp"),
    initiative: readNullableInteger(formData, "initiative"),
    initiativeModifier: readNullableInteger(formData, "initiativeModifier"),
    isDead: readBooleanValue(formData, "isDead"),
    isDefeated: readBooleanValue(formData, "isDefeated"),
    isHidden: readBooleanValue(formData, "isHidden"),
    label: readFormValue(formData, "label"),
    maxHp: readNullableInteger(formData, "maxHp"),
    notes: readFormValue(formData, "notes"),
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function applyEncounterHpDeltaAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await applyEncounterCombatantHpDeltaForUser({
    campaignId,
    combatantId: readFormValue(formData, "combatantId"),
    delta: Number(readFormValue(formData, "delta")),
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function removeEncounterCombatantAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await removeEncounterCombatantForUser({
    campaignId,
    combatantId: readFormValue(formData, "combatantId"),
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function setActiveEncounterCombatantAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await setActiveEncounterCombatantForUser({
    campaignId,
    combatantId: readOptionalFormValue(formData, "combatantId") ?? null,
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function advanceEncounterTurnAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await advanceEncounterRunTurnForUser({
    campaignId,
    direction: readFormValue(formData, "direction") === "previous" ? "previous" : "next",
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function updateEncounterRoundAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await updateEncounterRunRoundForUser({
    campaignId,
    delta: Number(readFormValue(formData, "delta")),
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function updateEncounterRunAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await updateEncounterRunForUser({
    campaignId,
    encounterId,
    runId,
    status: (readOptionalFormValue(formData, "status") ?? "setup") as "setup" | "live" | "completed",
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function rollEncounterInitiativeAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await rollEncounterRunInitiativeForUser({
    campaignId,
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function rollEncounterCombatantInitiativeAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await rollEncounterCombatantInitiativeForUser({
    campaignId,
    combatantId: readFormValue(formData, "combatantId"),
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function toggleEncounterConditionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await toggleEncounterCombatantConditionForUser({
    campaignId,
    combatantId: readFormValue(formData, "combatantId"),
    condition: readFormValue(formData, "condition"),
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

export async function saveEncounterTemplateAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const encounterId = readFormValue(formData, "encounterId");
  const runId = readFormValue(formData, "runId");

  await saveEncounterRunAsTemplateForUser({
    campaignId,
    encounterId,
    runId,
    userId: session.user.id,
  });

  revalidateEncounter(campaignId, encounterId, runId);
}

function revalidateEncounter(campaignId: string, encounterId: string, runId?: string | null) {
  revalidatePath(`/campaigns/${campaignId}`);
  revalidatePath(`/campaigns/${campaignId}/encounters`);
  revalidatePath(`/campaigns/${campaignId}/encounters/${encounterId}`);

  if (runId) {
    revalidatePath(`/campaigns/${campaignId}/encounters/${encounterId}/runs/${runId}`);
  }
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

function readFaction(formData: FormData) {
  const value = readOptionalFormValue(formData, "faction");

  return value === "friendly" || value === "neutral" ? value : "hostile";
}

function readCharacterRole(formData: FormData) {
  const value = readOptionalFormValue(formData, "role");

  if (
    value === "npc" ||
    value === "monster" ||
    value === "ally" ||
    value === "villain" ||
    value === "patron" ||
    value === "player-character"
  ) {
    return value;
  }

  return "monster";
}
