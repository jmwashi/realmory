"use server";

import {
  archiveEntityForUser,
  createCustomEntityType,
  createEntityForUser,
  deleteCustomEntityType,
  getEntityPreview,
  searchEntitiesForUser,
  updateCustomEntityType,
  updateEntityFieldForUser,
  updateEntityForUser,
  type EntityPreview,
} from "@realmory/db";
import {
  entityFieldDefinitionsSchema,
  entityTypeKeySchema,
} from "@realmory/domain";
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

export async function updateEntityFieldAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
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

  revalidatePath(`/campaigns/${campaignId}`);
  revalidatePath(`/campaigns/${campaignId}/entities/${entityId}`);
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
  const fieldKeys = new Set<string>();

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("field:") || typeof value !== "string") {
      continue;
    }

    fieldKeys.add(key);
  }

  for (const key of fieldKeys) {
    fields.push({
      key: key.slice("field:".length),
      value: readJoinedFormValues(formData, key),
    });
  }

  return fields;
}

function readJoinedFormValues(formData: FormData, key: string) {
  return formData
    .getAll(key)
    .flatMap((value) => (typeof value === "string" ? [value] : []))
    .map((value) => value.trim())
    .filter(Boolean)
    .join("\n");
}

export async function createCustomEntityTypeAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const name = readFormValue(formData, "name");
  const description = readFormValue(formData, "description");
  const fieldsJson = readFormValue(formData, "fieldsJson");
  const fields = fieldsJson ? entityFieldDefinitionsSchema.parse(JSON.parse(fieldsJson)) : [];

  await createCustomEntityType({
    campaignId,
    description,
    fields,
    name,
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}`);
  redirect(`/campaigns/${campaignId}`);
}

export async function updateCustomEntityTypeAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const entityTypeId = readFormValue(formData, "entityTypeId");
  const name = readFormValue(formData, "name");
  const description = readFormValue(formData, "description");
  const fieldsJson = readFormValue(formData, "fieldsJson");
  const fields = fieldsJson ? entityFieldDefinitionsSchema.parse(JSON.parse(fieldsJson)) : [];

  await updateCustomEntityType({
    campaignId,
    description,
    entityTypeId,
    fields,
    name,
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}`);
  redirect(`/campaigns/${campaignId}`);
}

export async function deleteCustomEntityTypeAction(formData: FormData) {
  const session = await requireCurrentSession();
  const campaignId = readFormValue(formData, "campaignId");
  const entityTypeId = readFormValue(formData, "entityTypeId");

  await deleteCustomEntityType({
    campaignId,
    entityTypeId,
    userId: session.user.id,
  });

  revalidatePath(`/campaigns/${campaignId}`);
}

export async function searchEntitiesAction(
  campaignId: string,
  query: string,
): Promise<Array<{ id: string; title: string; typeName: string }>> {
  const session = await requireCurrentSession();
  const results = await searchEntitiesForUser({
    campaignId,
    query,
    userId: session.user.id,
  });
  return results.slice(0, 8).map((e) => ({ id: e.id, title: e.title, typeName: e.type.name }));
}

export async function getEntityPreviewAction(
  entityId: string,
  campaignId: string,
): Promise<EntityPreview | null> {
  const session = await requireCurrentSession();

  return getEntityPreview({
    campaignId,
    entityId,
    userId: session.user.id,
  });
}
