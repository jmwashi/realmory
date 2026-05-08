"use server";

import {
  advanceEncounterTurnForUser,
  createEncounterRosterEntryForUser,
  importCombatSceneToRosterForUser,
  removeEncounterRosterEntryForUser,
  rollAllInitiativeForUser,
  rollSingleInitiativeForUser,
  setActiveEncounterRosterEntryForUser,
  setActiveSessionSceneForUser,
  toggleEncounterConditionForUser,
  updateCampaignSessionRoundForUser,
  updateEncounterRosterEntryForUser,
  updateEntityFieldForUser,
  updateSessionSceneForUser,
  updateSessionScratchpadForUser,
} from "@realmory/db";
import { revalidatePath } from "next/cache";

import { requireCurrentSession } from "@/lib/auth";

export async function advanceTurnAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");
  const direction = val(formData, "direction") === "previous" ? "previous" : "next";

  await advanceEncounterTurnForUser({
    campaignId,
    direction,
    sessionId,
    userId: session.user.id,
  });

  revalidateLive(campaignId, sessionId);
}

export async function setActiveRosterAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await setActiveEncounterRosterEntryForUser({
    campaignId,
    rosterEntryId: optVal(formData, "rosterEntryId") ?? null,
    sessionId,
    userId: session.user.id,
  });

  revalidateLive(campaignId, sessionId);
}

export async function updateRoundAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await updateCampaignSessionRoundForUser({
    campaignId,
    delta: Number(val(formData, "delta")),
    sessionId,
    userId: session.user.id,
  });

  revalidateLive(campaignId, sessionId);
}

export async function addRosterEntryAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");
  const entityId = optVal(formData, "entityId") ?? null;

  await createEncounterRosterEntryForUser({
    campaignId,
    ...(entityId ? { entityId } : {}),
    armorClass: intOrNull(formData, "armorClass"),
    dexMod: intOrNull(formData, "dexMod"),
    faction: (optVal(formData, "faction") as "hostile" | "friendly" | "neutral") ?? "hostile",
    hp: intOrNull(formData, "hp"),
    initiative: intOrNull(formData, "initiative"),
    isHidden: boolVal(formData, "isHidden"),
    label: val(formData, "label"),
    maxHp: intOrNull(formData, "maxHp"),
    notes: val(formData, "notes"),
    sessionId,
    userId: session.user.id,
  });

  revalidateLive(campaignId, sessionId);
}

export async function updateRosterEntryAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await updateEncounterRosterEntryForUser({
    campaignId,
    conditions: val(formData, "conditions"),
    faction: (optVal(formData, "faction") as "hostile" | "friendly" | "neutral") ?? "hostile",
    hp: intOrNull(formData, "hp"),
    initiative: intOrNull(formData, "initiative"),
    isDead: boolVal(formData, "isDead"),
    isDefeated: boolVal(formData, "isDefeated"),
    isHidden: boolVal(formData, "isHidden"),
    label: val(formData, "label"),
    maxHp: intOrNull(formData, "maxHp"),
    notes: val(formData, "notes"),
    rosterEntryId: val(formData, "rosterEntryId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateLive(campaignId, sessionId);
}

export async function rollAllInitiativeAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await rollAllInitiativeForUser({ campaignId, sessionId, userId: session.user.id });
  revalidateLive(campaignId, sessionId);
}

export async function rollSingleInitiativeAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await rollSingleInitiativeForUser({
    campaignId,
    rosterEntryId: val(formData, "rosterEntryId"),
    sessionId,
    userId: session.user.id,
  });
  revalidateLive(campaignId, sessionId);
}

export async function toggleConditionAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await toggleEncounterConditionForUser({
    campaignId,
    condition: val(formData, "condition"),
    rosterEntryId: val(formData, "rosterEntryId"),
    sessionId,
    userId: session.user.id,
  });
  revalidateLive(campaignId, sessionId);
}

export async function importSceneToRosterAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await importCombatSceneToRosterForUser({
    campaignId,
    sceneId: val(formData, "sceneId"),
    sessionId,
    userId: session.user.id,
  });
  revalidateLive(campaignId, sessionId);
}

export async function removeRosterEntryAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await removeEncounterRosterEntryForUser({
    campaignId,
    rosterEntryId: val(formData, "rosterEntryId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateLive(campaignId, sessionId);
}

export async function setActiveSceneAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await setActiveSessionSceneForUser({
    campaignId,
    sceneId: val(formData, "sceneId"),
    sessionId,
    userId: session.user.id,
  });

  revalidateLive(campaignId, sessionId);
}

export async function updateLiveScratchpadAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await updateSessionScratchpadForUser({
    campaignId,
    scratchpad: val(formData, "scratchpad"),
    sessionId,
    userId: session.user.id,
  });

  revalidateLive(campaignId, sessionId);
}

export async function updateLiveSceneAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");

  await updateSessionSceneForUser({
    boxedText: val(formData, "boxedText"),
    campaignId,
    gmNotes: val(formData, "gmNotes"),
    sceneId: val(formData, "sceneId"),
    sceneType: val(formData, "sceneType") || "freeform",
    sessionId,
    status: val(formData, "status"),
    summary: val(formData, "summary"),
    title: val(formData, "title"),
    userId: session.user.id,
  });

  revalidateLive(campaignId, sessionId);
}

export async function updateCockpitEntityFieldAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = val(formData, "campaignId");
  const sessionId = val(formData, "sessionId");
  const entityId = val(formData, "entityId");
  const deltaValue = val(formData, "delta");
  const delta = deltaValue ? Number(deltaValue) : undefined;

  await updateEntityFieldForUser({
    campaignId,
    ...(Number.isFinite(delta) ? { delta } : {}),
    entityId,
    fieldKey: val(formData, "fieldKey"),
    userId: session.user.id,
    value: formData
      .getAll("value")
      .flatMap((v) => (typeof v === "string" ? [v] : []))
      .map((v) => v.trim())
      .filter(Boolean)
      .join("\n"),
  });

  revalidateLive(campaignId, sessionId);
  revalidatePath(`/campaigns/${campaignId}`);
  revalidatePath(`/campaigns/${campaignId}/entities/${entityId}`);
}

function revalidateLive(campaignId: string, sessionId: string) {
  revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}/live`);
  revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}/encounter`);
  revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}`);
  revalidatePath(`/campaigns/${campaignId}/sessions`);
}

function val(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
}

function optVal(fd: FormData, k: string) {
  const v = val(fd, k);
  return v || undefined;
}

function boolVal(fd: FormData, k: string) {
  const v = fd.get(k);
  return v === "true" || v === "on";
}

function intOrNull(fd: FormData, k: string) {
  const v = val(fd, k);
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}
