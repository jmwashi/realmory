"use server";

import { archiveEntityForUser, createEntityForUser, updateEntityForUser } from "@realmory/db";
import { entityTypeKeySchema } from "@realmory/domain";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

export async function createEntityAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const entity = await createEntityForUser({
    aliases: readListValue(formData, "aliases"),
    campaignId,
    dmNotes: readFormValue(formData, "dmNotes"),
    fields: readFieldValues(formData),
    summary: readFormValue(formData, "summary"),
    tags: readListValue(formData, "tags"),
    title: readFormValue(formData, "title"),
    typeKey: readEntityTypeKey(formData),
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}`);

  if (!entity) {
    redirect(`/campaigns/${campaignId}`);
  }

  redirect(`/campaigns/${campaignId}/entities/${entity.id}`);
}

export async function updateEntityAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const entityId = readFormValue(formData, "entityId");
  const entity = await updateEntityForUser({
    aliases: readListValue(formData, "aliases"),
    campaignId,
    dmNotes: readFormValue(formData, "dmNotes"),
    entityId,
    fields: readFieldValues(formData),
    summary: readFormValue(formData, "summary"),
    tags: readListValue(formData, "tags"),
    title: readFormValue(formData, "title"),
    typeKey: readEntityTypeKey(formData),
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}`);
  revalidatePath(`/campaigns/${campaignId}/entities/${entityId}`);

  if (!entity) {
    redirect(`/campaigns/${campaignId}`);
  }

  redirect(`/campaigns/${campaignId}/entities/${entity.id}`);
}

export async function archiveEntityAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const entityId = readFormValue(formData, "entityId");

  await archiveEntityForUser({
    campaignId,
    entityId,
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}`);
  redirect(`/campaigns/${campaignId}`);
}

function readFormValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}

function readListValue(formData: FormData, key: string) {
  return readFormValue(formData, key)
    .split(/[\n,]+/)
    .map((value) => value.trim())
    .filter(Boolean);
}

function readEntityTypeKey(formData: FormData) {
  return entityTypeKeySchema.parse(readFormValue(formData, "typeKey"));
}

function readFieldValues(formData: FormData) {
  const fields: Array<{ key: string; value: string }> = [];

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("field:") || typeof value !== "string") {
      continue;
    }

    fields.push({
      key: key.slice("field:".length),
      value,
    });
  }

  return fields;
}
