import { PrismaPg } from "@prisma/adapter-pg";
import {
  canEditCampaignEntities,
  canViewCampaignEntities,
  coreEntityTypeDefinitions,
  createCampaignInputSchema,
  createCustomEntityTypeInputSchema,
  createEntityInputSchema,
  createWorkspaceInputSchema,
  databaseRoleToCampaignRole,
  entityFieldDefinitionsSchema,
  normalizeEntityLookupKey,
  normalizeEntityFieldValue,
  readEntityReferenceTarget,
  parseWikiLinks,
  slugifyEntityTypeName,
  updateCustomEntityTypeInputSchema,
  updateEntityInputSchema,
  type CreateEntityInput,
  type EntityFieldDefinition,
  type EntityFieldControlType,
  type EntityFieldGroupKey,
  type EntityTypeKey,
  type UpdateEntityInput,
} from "@realmory/domain";

import { PrismaClient, type MembershipRole, type Prisma } from "./generated/prisma/client";

export type DatabaseConfig = {
  poolSize: number;
  url: string;
};

export type RealmoryPrismaClient = PrismaClient;
type PrismaExecutor = PrismaClient | Prisma.TransactionClient;

export type CreateWorkspaceWithCampaignInput = {
  campaignName: string;
  description?: string;
  ownerUserId: string;
  systemKey?: string;
  workspaceName: string;
};

export type CampaignSummary = {
  campaignId: string;
  campaignName: string;
  createdAt: Date;
  description: string;
  memberRole: MembershipRole;
  systemKey: string;
  updatedAt: Date;
  workspaceId: string;
  workspaceName: string;
};

export type EntityTypeSummary = {
  description: string;
  fields: EntityFieldDefinition[];
  id: string;
  isCore: boolean;
  key: string;
  name: string;
};

export type EntityFieldSummary = {
  allowCreate?: boolean | undefined;
  defaultValue?: string | undefined;
  description?: string | undefined;
  group: EntityFieldGroupKey;
  key: string;
  kind: EntityFieldControlType;
  label: string;
  max?: number | undefined;
  min?: number | undefined;
  options?: EntityFieldDefinition["options"] | undefined;
  referenceTypes?: EntityFieldDefinition["referenceTypes"] | undefined;
  sortOrder: number;
  step?: number | undefined;
  value: string;
};

export type EntitySummary = {
  aliases: string[];
  archivedAt: Date | null;
  campaignId: string;
  createdAt: Date;
  id: string;
  summary: string;
  tags: string[];
  title: string;
  type: {
    id: string;
    key: string;
    name: string;
  };
  fields: EntityFieldSummary[];
  updatedAt: Date;
};

export type EntityDetail = EntitySummary & {
  dmNotes: string;
  outboundLinks: EntityGraphLink[];
};

export type EntityGraphLink = {
  id: string;
  isResolved: boolean;
  label: string | null;
  sourceEntityId: string;
  sourceEntityTitle?: string;
  sourceFieldKey: string;
  targetEntityId: string | null;
  targetEntityTitle?: string;
  targetLookupKey: string;
  targetText: string;
};

export type CreateEntityForUserInput = CreateEntityInput & {
  userId: string;
};

export type UpdateEntityForUserInput = UpdateEntityInput & {
  userId: string;
};

export type UpdateEntityFieldForUserInput = {
  campaignId: string;
  delta?: number | undefined;
  entityId: string;
  fieldKey: string;
  userId: string;
  value?: string | undefined;
};

const globalForPrisma = globalThis as unknown as {
  realmoryPrisma: PrismaClient | undefined;
};

const coreTypeOrder = new Map<string, number>(
  coreEntityTypeDefinitions.map((definition, index) => [definition.key, index]),
);

export function createDatabaseConfig(url: string, poolSize = 10): DatabaseConfig {
  const trimmedUrl = url.trim();

  if (!trimmedUrl) {
    throw new Error("DATABASE_URL must not be empty.");
  }

  return {
    poolSize,
    url: trimmedUrl,
  };
}

export function createPrismaClient(databaseUrl: string) {
  const config = createDatabaseConfig(databaseUrl);
  const adapter = new PrismaPg(config.url);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export function getPrismaClient(databaseUrl = process.env.DATABASE_URL) {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL must be configured before using the database client.");
  }

  if (!globalForPrisma.realmoryPrisma) {
    globalForPrisma.realmoryPrisma = createPrismaClient(databaseUrl);
  }

  return globalForPrisma.realmoryPrisma;
}

export function resetPrismaClientForTests() {
  globalForPrisma.realmoryPrisma = undefined;
}

export async function createWorkspaceWithCampaign(
  input: CreateWorkspaceWithCampaignInput,
  prisma = getPrismaClient(),
) {
  const workspaceInput = createWorkspaceInputSchema.parse({
    name: input.workspaceName,
  });
  const campaignInput = createCampaignInputSchema.parse({
    name: input.campaignName,
    systemKey: input.systemKey,
    workspaceId: crypto.randomUUID(),
  });

  return prisma.$transaction(async (tx) => {
    const workspace = await tx.workspace.create({
      data: {
        id: campaignInput.workspaceId,
        createdByUserId: input.ownerUserId,
        members: {
          create: {
            role: "OWNER",
            userId: input.ownerUserId,
          },
        },
        name: workspaceInput.name,
      },
    });

    const campaign = await tx.campaign.create({
      data: {
        createdByUserId: input.ownerUserId,
        description: input.description?.trim() ?? "",
        members: {
          create: {
            role: "OWNER",
            userId: input.ownerUserId,
          },
        },
        name: campaignInput.name,
        systemKey: campaignInput.systemKey,
        workspaceId: workspace.id,
      },
    });

    await createCoreEntityTypesForCampaign(campaign.id, tx);

    return {
      campaign,
      workspace,
    };
  });
}

export async function listCampaignsForUser(userId: string, prisma = getPrismaClient()) {
  const memberships = await prisma.campaignMember.findMany({
    orderBy: {
      campaign: {
        updatedAt: "desc",
      },
    },
    select: {
      role: true,
      campaign: {
        select: {
          createdAt: true,
          description: true,
          id: true,
          name: true,
          systemKey: true,
          updatedAt: true,
          workspace: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    where: {
      userId,
    },
  });

  return memberships.map(
    (membership): CampaignSummary => ({
      campaignId: membership.campaign.id,
      campaignName: membership.campaign.name,
      createdAt: membership.campaign.createdAt,
      description: membership.campaign.description,
      memberRole: membership.role,
      systemKey: membership.campaign.systemKey,
      updatedAt: membership.campaign.updatedAt,
      workspaceId: membership.campaign.workspace.id,
      workspaceName: membership.campaign.workspace.name,
    }),
  );
}

export async function getCampaignForUser(
  input: {
    campaignId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const membership = await prisma.campaignMember.findUnique({
    select: {
      role: true,
      campaign: {
        select: {
          createdAt: true,
          description: true,
          id: true,
          name: true,
          systemKey: true,
          updatedAt: true,
          workspace: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    where: {
      campaignId_userId: {
        campaignId: input.campaignId,
        userId: input.userId,
      },
    },
  });

  if (!membership) {
    return null;
  }

  return {
    campaignId: membership.campaign.id,
    campaignName: membership.campaign.name,
    createdAt: membership.campaign.createdAt,
    description: membership.campaign.description,
    memberRole: membership.role,
    systemKey: membership.campaign.systemKey,
    updatedAt: membership.campaign.updatedAt,
    workspaceId: membership.campaign.workspace.id,
    workspaceName: membership.campaign.workspace.name,
  } satisfies CampaignSummary;
}

export async function listEntityTypesForCampaign(
  input: {
    campaignId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "view", prisma);
  await ensureCoreEntityTypesForCampaign(input.campaignId, prisma);

  const types = await prisma.entityType.findMany({
    select: entityTypeSelect,
    where: {
      campaignId: input.campaignId,
    },
  });

  return types.map(mapEntityType).toSorted(compareEntityTypes);
}

export async function getEntityTypeForCampaign(
  input: {
    campaignId: string;
    entityTypeId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "view", prisma);

  const type = await prisma.entityType.findFirst({
    select: entityTypeSelect,
    where: {
      campaignId: input.campaignId,
      id: input.entityTypeId,
    },
  });

  return type ? mapEntityType(type) : null;
}

export async function createCustomEntityType(
  input: {
    campaignId: string;
    description: string;
    fields: EntityFieldDefinition[];
    name: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = createCustomEntityTypeInputSchema.parse(input);
  await requireEntityPermission(input, "edit", prisma);

  const key = slugifyEntityTypeName(parsed.name);

  if (!key) {
    throw new Error("Could not generate a valid key from the given name.");
  }

  const existing = await prisma.entityType.findUnique({
    where: {
      campaignId_key: { campaignId: parsed.campaignId, key },
    },
  });

  if (existing) {
    throw new Error(`An entity type with key "${key}" already exists in this campaign.`);
  }

  const created = await prisma.entityType.create({
    data: {
      campaignId: parsed.campaignId,
      description: parsed.description,
      fieldDefinitions: toFieldDefinitionsJson(parsed.fields),
      isCore: false,
      key,
      name: parsed.name,
    },
    select: entityTypeSelect,
  });

  return mapEntityType(created);
}

export async function updateCustomEntityType(
  input: {
    campaignId: string;
    description: string;
    entityTypeId: string;
    fields: EntityFieldDefinition[];
    name: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = updateCustomEntityTypeInputSchema.parse(input);
  await requireEntityPermission(input, "edit", prisma);

  const existing = await prisma.entityType.findFirst({
    where: {
      campaignId: parsed.campaignId,
      id: parsed.entityTypeId,
    },
  });

  if (!existing) {
    throw new Error("Entity type not found.");
  }

  if (existing.isCore) {
    throw new Error("Core entity types cannot be modified.");
  }

  const updated = await prisma.entityType.update({
    data: {
      description: parsed.description,
      fieldDefinitions: toFieldDefinitionsJson(parsed.fields),
      name: parsed.name,
    },
    select: entityTypeSelect,
    where: {
      id: parsed.entityTypeId,
    },
  });

  return mapEntityType(updated);
}

export async function deleteCustomEntityType(
  input: {
    campaignId: string;
    entityTypeId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "edit", prisma);

  const existing = await prisma.entityType.findFirst({
    select: {
      _count: { select: { entities: true } },
      isCore: true,
    },
    where: {
      campaignId: input.campaignId,
      id: input.entityTypeId,
    },
  });

  if (!existing) {
    throw new Error("Entity type not found.");
  }

  if (existing.isCore) {
    throw new Error("Core entity types cannot be deleted.");
  }

  if (existing._count.entities > 0) {
    throw new Error("Cannot delete an entity type that has entities. Archive or reassign them first.");
  }

  await prisma.entityType.delete({
    where: { id: input.entityTypeId },
  });
}

export async function listEntityTagsForCampaign(
  input: {
    campaignId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "view", prisma);

  const tags = await prisma.entityTag.findMany({
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
    },
    where: {
      campaignId: input.campaignId,
    },
  });

  return tags;
}

export async function countEntitiesByType(
  input: {
    campaignId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "view", prisma);

  const counts = await prisma.entity.groupBy({
    by: ["typeId"],
    _count: { id: true },
    where: {
      archivedAt: null,
      campaignId: input.campaignId,
    },
  });

  const types = await prisma.entityType.findMany({
    select: { id: true, key: true },
    where: { campaignId: input.campaignId },
  });

  const typeIdToKey = new Map(types.map((t) => [t.id, t.key]));
  const result = new Map<string, number>();

  for (const row of counts) {
    const key = typeIdToKey.get(row.typeId);
    if (key) result.set(key, row._count.id);
  }

  return result;
}

export async function listEntitiesForUser(
  input: {
    campaignId: string;
    prepStatus?: string;
    query?: string;
    relevantNextSession?: boolean;
    tag?: string;
    typeKey?: EntityTypeKey;
    unresolvedOnly?: boolean;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "view", prisma);
  await ensureCoreEntityTypesForCampaign(input.campaignId, prisma);

  const where = buildEntityListWhere(input);
  const entities = await prisma.entity.findMany({
    orderBy: [
      {
        updatedAt: "desc",
      },
      {
        title: "asc",
      },
    ],
    select: entitySummarySelect,
    where,
  });

  return entities.map(mapEntitySummary);
}

export async function searchEntitiesForUser(
  input: {
    campaignId: string;
    query: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  return listEntitiesForUser(input, prisma);
}

export async function getEntityForUser(
  input: {
    campaignId: string;
    entityId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "view", prisma);

  const entity = await prisma.entity.findFirst({
    select: entityDetailSelect,
    where: {
      archivedAt: null,
      campaignId: input.campaignId,
      id: input.entityId,
    },
  });

  return entity ? mapEntityDetail(entity) : null;
}

export type EntityPreview = {
  id: string;
  summary: string;
  tags: string[];
  title: string;
  typeName: string;
};

export async function getEntityPreview(
  input: {
    campaignId: string;
    entityId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
): Promise<EntityPreview | null> {
  await requireEntityPermission(input, "view", prisma);

  const entity = await prisma.entity.findFirst({
    select: {
      id: true,
      summary: true,
      taggings: {
        select: { tag: { select: { name: true } } },
        take: 5,
      },
      title: true,
      type: { select: { name: true } },
    },
    where: {
      archivedAt: null,
      campaignId: input.campaignId,
      id: input.entityId,
    },
  });

  if (!entity) return null;

  return {
    id: entity.id,
    summary: entity.summary,
    tags: entity.taggings.map((t) => t.tag.name),
    title: entity.title,
    typeName: entity.type.name,
  };
}

export async function createEntityForUser(
  input: CreateEntityForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = createEntityInputSchema.parse(input);
  await requireEntityPermission(input, "edit", prisma);

  const created = await prisma.$transaction(async (tx) => {
    await ensureCoreEntityTypesForCampaign(parsed.campaignId, tx);

    const type = await tx.entityType.findUniqueOrThrow({
      select: {
        fieldDefinitions: true,
        id: true,
      },
      where: {
        campaignId_key: {
          campaignId: parsed.campaignId,
          key: parsed.typeKey,
        },
      },
    });

    const typeFieldDefs = readFieldDefinitions(type.fieldDefinitions);

    await assertLookupKeysAvailable(
      {
        aliasNames: parsed.aliases,
        campaignId: parsed.campaignId,
        entityId: null,
        title: parsed.title,
      },
      tx,
    );

    const preparedFields = await prepareEntityFieldValues(
      {
        campaignId: parsed.campaignId,
        fieldDefinitions: typeFieldDefs,
        fields: parsed.fields,
        title: parsed.title,
        userId: input.userId,
      },
      tx,
    );

    const entity = await tx.entity.create({
      data: {
        campaignId: parsed.campaignId,
        createdByUserId: input.userId,
        dmNotes: parsed.dmNotes,
        fields: {
          create: buildEntityFieldRows(typeFieldDefs, preparedFields),
        },
        lookupKey: normalizeEntityLookupKey(parsed.title),
        summary: parsed.summary,
        title: parsed.title,
        typeId: type.id,
        updatedByUserId: input.userId,
      },
      select: {
        id: true,
      },
    });

    await syncEntityAliases(entity.id, parsed.campaignId, parsed.aliases, tx);
    await syncEntityTags(entity.id, parsed.campaignId, parsed.tags, tx);
    await syncEntityLinks(
      {
        campaignId: parsed.campaignId,
        dmNotes: parsed.dmNotes,
        entityId: entity.id,
        fields: preparedFields,
        summary: parsed.summary,
      },
      tx,
    );
    await refreshCampaignLinkResolutions(parsed.campaignId, tx);

    return entity;
  });

  return getEntityForUser(
    {
      campaignId: parsed.campaignId,
      entityId: created.id,
      userId: input.userId,
    },
    prisma,
  );
}

export async function updateEntityForUser(
  input: UpdateEntityForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = updateEntityInputSchema.parse(input);
  await requireEntityPermission(input, "edit", prisma);

  const updated = await prisma.$transaction(async (tx) => {
    await ensureCoreEntityTypesForCampaign(parsed.campaignId, tx);

    const existing = await tx.entity.findFirst({
      select: {
        id: true,
      },
      where: {
        campaignId: parsed.campaignId,
        id: parsed.entityId,
      },
    });

    if (!existing) {
      return null;
    }

    const type = await tx.entityType.findUniqueOrThrow({
      select: {
        fieldDefinitions: true,
        id: true,
      },
      where: {
        campaignId_key: {
          campaignId: parsed.campaignId,
          key: parsed.typeKey,
        },
      },
    });

    const typeFieldDefs = readFieldDefinitions(type.fieldDefinitions);

    await assertLookupKeysAvailable(
      {
        aliasNames: parsed.aliases,
        campaignId: parsed.campaignId,
        entityId: parsed.entityId,
        title: parsed.title,
      },
      tx,
    );

    const preparedFields = await prepareEntityFieldValues(
      {
        campaignId: parsed.campaignId,
        fieldDefinitions: typeFieldDefs,
        fields: parsed.fields,
        selfEntityId: parsed.entityId,
        title: parsed.title,
        userId: input.userId,
      },
      tx,
    );

    await tx.entity.update({
      data: {
        archivedAt: null,
        dmNotes: parsed.dmNotes,
        lookupKey: normalizeEntityLookupKey(parsed.title),
        summary: parsed.summary,
        title: parsed.title,
        typeId: type.id,
        updatedByUserId: input.userId,
      },
      where: {
        id: parsed.entityId,
      },
    });

    await tx.entityField.deleteMany({
      where: {
        entityId: parsed.entityId,
      },
    });

    const fieldRows = buildEntityFieldRows(typeFieldDefs, preparedFields);

    if (fieldRows.length > 0) {
      await tx.entityField.createMany({
        data: fieldRows.map((field) => ({
          ...field,
          entityId: parsed.entityId,
        })),
      });
    }

    await syncEntityAliases(parsed.entityId, parsed.campaignId, parsed.aliases, tx);
    await syncEntityTags(parsed.entityId, parsed.campaignId, parsed.tags, tx);
    await syncEntityLinks(
      {
        campaignId: parsed.campaignId,
        dmNotes: parsed.dmNotes,
        entityId: parsed.entityId,
        fields: preparedFields,
        summary: parsed.summary,
      },
      tx,
    );
    await refreshCampaignLinkResolutions(parsed.campaignId, tx);

    return {
      id: parsed.entityId,
    };
  });

  if (!updated) {
    return null;
  }

  return getEntityForUser(
    {
      campaignId: parsed.campaignId,
      entityId: updated.id,
      userId: input.userId,
    },
    prisma,
  );
}

export async function updateEntityFieldForUser(
  input: UpdateEntityFieldForUserInput,
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "edit", prisma);

  const updated = await prisma.$transaction(async (tx) => {
    await ensureCoreEntityTypesForCampaign(input.campaignId, tx);

    const entity = await tx.entity.findFirst({
      select: {
        dmNotes: true,
        id: true,
        summary: true,
        title: true,
        type: {
          select: {
            fieldDefinitions: true,
            key: true,
          },
        },
        fields: {
          select: {
            key: true,
            value: true,
          },
        },
      },
      where: {
        archivedAt: null,
        campaignId: input.campaignId,
        id: input.entityId,
      },
    });

    if (!entity) {
      return null;
    }

    const definition = readFieldDefinitions(entity.type.fieldDefinitions).find(
      (field) => field.key === input.fieldKey,
    );

    if (!definition) {
      throw new Error("Unknown entity field.");
    }

    const currentValue =
      entity.fields.find((field) => field.key === input.fieldKey)?.value ??
      definition.defaultValue ??
      "";
    const nextValue =
      input.delta !== undefined && (definition.kind === "counter" || definition.kind === "number")
        ? normalizeEntityFieldValue(definition, String((Number(currentValue) || 0) + input.delta))
        : normalizeEntityFieldValue(definition, input.value ?? "");

    await tx.entityField.upsert({
      create: {
        entityId: entity.id,
        key: definition.key,
        label: definition.label,
        sortOrder: definition.sortOrder,
        value: nextValue,
      },
      update: {
        label: definition.label,
        sortOrder: definition.sortOrder,
        value: nextValue,
      },
      where: {
        entityId_key: {
          entityId: entity.id,
          key: definition.key,
        },
      },
    });

    await tx.entity.update({
      data: {
        updatedByUserId: input.userId,
      },
      where: {
        id: entity.id,
      },
    });

    const fields = entity.fields
      .filter((field) => field.key !== input.fieldKey)
      .concat({ key: input.fieldKey, value: nextValue });

    await syncEntityLinks(
      {
        campaignId: input.campaignId,
        dmNotes: entity.dmNotes,
        entityId: entity.id,
        fields,
        summary: entity.summary,
      },
      tx,
    );
    await refreshCampaignLinkResolutions(input.campaignId, tx);

    return {
      id: entity.id,
    };
  });

  if (!updated) {
    return null;
  }

  return getEntityForUser(
    {
      campaignId: input.campaignId,
      entityId: updated.id,
      userId: input.userId,
    },
    prisma,
  );
}

export async function archiveEntityForUser(
  input: {
    campaignId: string;
    entityId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "edit", prisma);

  return prisma.$transaction(async (tx) => {
    const archived = await tx.entity.updateMany({
      data: {
        archivedAt: new Date(),
        updatedByUserId: input.userId,
      },
      where: {
        archivedAt: null,
        campaignId: input.campaignId,
        id: input.entityId,
      },
    });

    if (archived.count === 0) {
      return false;
    }

    await tx.entityLink.deleteMany({
      where: {
        sourceEntityId: input.entityId,
      },
    });
    await refreshCampaignLinkResolutions(input.campaignId, tx);

    return true;
  });
}

export async function getEntityBacklinks(
  input: {
    campaignId: string;
    entityId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "view", prisma);

  const links = await prisma.entityLink.findMany({
    orderBy: {
      updatedAt: "desc",
    },
    select: entityLinkSelect,
    where: {
      campaignId: input.campaignId,
      isResolved: true,
      sourceEntity: {
        archivedAt: null,
      },
      targetEntityId: input.entityId,
    },
  });

  return links.map(mapEntityGraphLink);
}

export async function getUnresolvedEntityLinks(
  input: {
    campaignId: string;
    sourceEntityId?: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireEntityPermission(input, "view", prisma);

  const links = await prisma.entityLink.findMany({
    orderBy: {
      updatedAt: "desc",
    },
    select: entityLinkSelect,
    where: {
      campaignId: input.campaignId,
      isResolved: false,
      sourceEntity: {
        archivedAt: null,
      },
      targetEntityId: null,
      ...(input.sourceEntityId
        ? {
            sourceEntityId: input.sourceEntityId,
          }
        : {}),
    },
  });

  return links.map(mapEntityGraphLink);
}

export async function ensureCoreEntityTypesForCampaign(
  campaignId: string,
  prisma: PrismaExecutor = getPrismaClient(),
) {
  await createCoreEntityTypesForCampaign(campaignId, prisma);
}

const entityTypeSelect = {
  description: true,
  fieldDefinitions: true,
  id: true,
  isCore: true,
  key: true,
  name: true,
} satisfies Prisma.EntityTypeSelect;

const entitySummarySelect = {
  aliases: {
    orderBy: {
      name: "asc",
    },
    select: {
      name: true,
    },
  },
  archivedAt: true,
  campaignId: true,
  createdAt: true,
  id: true,
  summary: true,
  taggings: {
    orderBy: {
      tag: {
        name: "asc",
      },
    },
    select: {
      tag: {
        select: {
          name: true,
        },
      },
    },
  },
  fields: {
    orderBy: {
      sortOrder: "asc",
    },
    select: {
      key: true,
      label: true,
      sortOrder: true,
      value: true,
    },
  },
  title: true,
  type: {
    select: {
      fieldDefinitions: true,
      id: true,
      key: true,
      name: true,
    },
  },
  updatedAt: true,
} satisfies Prisma.EntitySelect;

const entityDetailSelect = {
  ...entitySummarySelect,
  dmNotes: true,
  fields: {
    orderBy: {
      sortOrder: "asc",
    },
    select: {
      key: true,
      label: true,
      sortOrder: true,
      value: true,
    },
  },
  outboundLinks: {
    orderBy: {
      targetText: "asc",
    },
    select: {
      id: true,
      isResolved: true,
      label: true,
      sourceEntityId: true,
      sourceFieldKey: true,
      targetEntity: {
        select: {
          title: true,
        },
      },
      targetEntityId: true,
      targetLookupKey: true,
      targetText: true,
    },
  },
} satisfies Prisma.EntitySelect;

const entityLinkSelect = {
  id: true,
  isResolved: true,
  label: true,
  sourceEntity: {
    select: {
      title: true,
    },
  },
  sourceEntityId: true,
  sourceFieldKey: true,
  targetEntity: {
    select: {
      title: true,
    },
  },
  targetEntityId: true,
  targetLookupKey: true,
  targetText: true,
} satisfies Prisma.EntityLinkSelect;

async function createCoreEntityTypesForCampaign(campaignId: string, prisma: PrismaExecutor) {
  for (const definition of coreEntityTypeDefinitions) {
    await prisma.entityType.upsert({
      create: {
        campaignId,
        description: definition.description,
        fieldDefinitions: toFieldDefinitionsJson(definition.fields),
        isCore: true,
        key: definition.key,
        name: definition.name,
      },
      update: {
        description: definition.description,
        fieldDefinitions: toFieldDefinitionsJson(definition.fields),
        isCore: true,
        name: definition.name,
      },
      where: {
        campaignId_key: {
          campaignId,
          key: definition.key,
        },
      },
    });
  }
}

async function requireEntityPermission(
  input: {
    campaignId: string;
    userId: string;
  },
  permission: "edit" | "view",
  prisma: PrismaExecutor,
) {
  const membership = await prisma.campaignMember.findUnique({
    select: {
      role: true,
    },
    where: {
      campaignId_userId: {
        campaignId: input.campaignId,
        userId: input.userId,
      },
    },
  });

  if (!membership) {
    throw new Error("Not authorized to access this campaign.");
  }

  const role = databaseRoleToCampaignRole(membership.role);
  const allowed =
    permission === "edit" ? canEditCampaignEntities(role) : canViewCampaignEntities(role);

  if (!allowed) {
    throw new Error("Not authorized to access campaign entities.");
  }
}

function buildEntityListWhere(input: {
  campaignId: string;
  prepStatus?: string;
  query?: string;
  relevantNextSession?: boolean;
  tag?: string;
  typeKey?: EntityTypeKey;
  unresolvedOnly?: boolean;
}): Prisma.EntityWhereInput {
  const query = input.query?.trim();
  const tagLookupKey = input.tag ? normalizeEntityLookupKey(input.tag) : "";
  const filters: Prisma.EntityWhereInput[] = [];

  if (tagLookupKey) {
    filters.push({
      taggings: {
        some: {
          tag: {
            lookupKey: tagLookupKey,
          },
        },
      },
    });
  }

  if (input.prepStatus) {
    filters.push({
      fields: {
        some: {
          key: "prepStatus",
          value: input.prepStatus,
        },
      },
    });
  }

  if (input.relevantNextSession) {
    filters.push({
      fields: {
        some: {
          key: "relevantNextSession",
          value: "true",
        },
      },
    });
  }

  if (input.unresolvedOnly) {
    filters.push({
      outboundLinks: {
        some: {
          isResolved: false,
        },
      },
    });
  }

  return {
    ...(filters.length > 0 ? { AND: filters } : {}),
    archivedAt: null,
    campaignId: input.campaignId,
    ...(input.typeKey
      ? {
          type: {
            key: input.typeKey,
          },
        }
      : {}),
    ...(query
      ? {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { summary: { contains: query, mode: "insensitive" } },
            { dmNotes: { contains: query, mode: "insensitive" } },
            { aliases: { some: { name: { contains: query, mode: "insensitive" } } } },
            { fields: { some: { value: { contains: query, mode: "insensitive" } } } },
            {
              taggings: {
                some: {
                  tag: {
                    name: { contains: query, mode: "insensitive" },
                  },
                },
              },
            },
          ],
        }
      : {}),
  };
}

function mapEntityType(type: EntityTypeRecord): EntityTypeSummary {
  return {
    description: type.description,
    fields: readFieldDefinitions(type.fieldDefinitions),
    id: type.id,
    isCore: type.isCore,
    key: type.key,
    name: type.name,
  };
}

function compareEntityTypes(a: EntityTypeSummary, b: EntityTypeSummary) {
  const aOrder = coreTypeOrder.get(a.key) ?? 999;
  const bOrder = coreTypeOrder.get(b.key) ?? 999;

  if (aOrder !== bOrder) return aOrder - bOrder;

  return a.name.localeCompare(b.name);
}

function mapEntitySummary(entity: EntitySummaryRecord): EntitySummary {
  return {
    aliases: entity.aliases.map((alias) => alias.name),
    archivedAt: entity.archivedAt,
    campaignId: entity.campaignId,
    createdAt: entity.createdAt,
    id: entity.id,
    summary: entity.summary,
    tags: entity.taggings.map((tagging) => tagging.tag.name),
    title: entity.title,
    type: {
      id: entity.type.id,
      key: entity.type.key,
      name: entity.type.name,
    },
    fields: mapEntityFields(entity.type.fieldDefinitions, entity.fields),
    updatedAt: entity.updatedAt,
  };
}

function mapEntityDetail(entity: EntityDetailRecord): EntityDetail {
  return {
    ...mapEntitySummary(entity),
    dmNotes: entity.dmNotes,
    outboundLinks: entity.outboundLinks.map(mapEntityGraphLink),
  };
}

function mapEntityGraphLink(link: EntityGraphLinkRecord): EntityGraphLink {
  return {
    id: link.id,
    isResolved: link.isResolved,
    label: link.label,
    sourceEntityId: link.sourceEntityId,
    ...(link.sourceEntity?.title ? { sourceEntityTitle: link.sourceEntity.title } : {}),
    sourceFieldKey: link.sourceFieldKey,
    targetEntityId: link.targetEntityId,
    ...(link.targetEntity?.title ? { targetEntityTitle: link.targetEntity.title } : {}),
    targetLookupKey: link.targetLookupKey,
    targetText: link.targetText,
  };
}

function mapEntityFields(
  definitionsJson: unknown,
  rows: EntityFieldRecord[],
): EntityFieldSummary[] {
  const definitions = readFieldDefinitions(definitionsJson);
  const valueByKey = new Map(rows.map((field) => [field.key, field.value]));
  const mappedKeys = new Set<string>();
  const fields = definitions.map((definition) => {
    mappedKeys.add(definition.key);

    return {
      ...definition,
      value: normalizeEntityFieldValue(
        definition,
        valueByKey.get(definition.key) ?? definition.defaultValue ?? "",
      ),
    };
  });

  for (const row of rows) {
    if (mappedKeys.has(row.key)) {
      continue;
    }

    fields.push({
      group: "identity",
      key: row.key,
      kind: "text",
      label: row.label,
      sortOrder: row.sortOrder,
      value: row.value,
    });
  }

  return fields.toSorted((a, b) => a.sortOrder - b.sortOrder);
}

function toFieldDefinitionsJson(fields: readonly EntityFieldDefinition[]) {
  return fields.map((field) => ({ ...field }));
}

function readFieldDefinitions(input: unknown): EntityFieldDefinition[] {
  const parsed = entityFieldDefinitionsSchema.safeParse(input);

  if (parsed.success) {
    return parsed.data;
  }

  if (!Array.isArray(input)) {
    return [];
  }

  return input.flatMap((field, index) => {
    if (!field || typeof field !== "object") {
      return [];
    }

    const record = field as Record<string, unknown>;

    if (typeof record.key !== "string" || typeof record.label !== "string") {
      return [];
    }

    return [
      {
        ...(typeof record.description === "string" ? { description: record.description } : {}),
        group: "identity",
        key: record.key,
        kind: record.multiline === true ? "textarea" : "text",
        label: record.label,
        sortOrder: index,
      },
    ];
  });
}

async function prepareEntityFieldValues(
  input: {
    campaignId: string;
    fieldDefinitions: readonly EntityFieldDefinition[];
    fields: { key: string; value: string }[];
    selfEntityId?: string;
    title: string;
    userId: string;
  },
  prisma: PrismaExecutor,
) {
  const fieldDefinitionByKey = new Map<string, EntityFieldDefinition>(
    input.fieldDefinitions.map((field) => [field.key, field]),
  );
  const preparedFields: Array<{ key: string; value: string }> = [];

  for (const fieldValue of input.fields) {
    const fieldDefinition = fieldDefinitionByKey.get(fieldValue.key);

    if (!fieldDefinition) {
      preparedFields.push(fieldValue);
      continue;
    }

    if (fieldDefinition.kind !== "entity" || !fieldDefinition.allowCreate) {
      preparedFields.push({
        key: fieldValue.key,
        value: normalizeEntityFieldValue(fieldDefinition, fieldValue.value),
      });
      continue;
    }

    const targetTitle = readEntityReferenceTarget(fieldValue.value);

    if (!targetTitle) {
      preparedFields.push({ key: fieldValue.key, value: "" });
      continue;
    }

    const targetLookupKey = normalizeEntityLookupKey(targetTitle);
    const selfLookupKey = normalizeEntityLookupKey(input.title);

    if (targetLookupKey !== selfLookupKey) {
      const existing = await findEntityByLookupKey(input.campaignId, targetLookupKey, prisma);

      if (!existing) {
        await createPlaceholderRelationEntity(
          {
            campaignId: input.campaignId,
            fieldDefinition,
            title: targetTitle,
            userId: input.userId,
          },
          prisma,
        );
      }
    }

    preparedFields.push({
      key: fieldValue.key,
      value: normalizeEntityFieldValue(fieldDefinition, targetTitle),
    });
  }

  return preparedFields;
}

function buildEntityFieldRows(
  fieldDefinitions: readonly EntityFieldDefinition[],
  values: { key: string; value: string }[],
) {
  const valueByKey = new Map(values.map((field) => [field.key, field.value]));

  return fieldDefinitions.map((field, index) => ({
    key: field.key,
    label: field.label,
    sortOrder: field.sortOrder ?? index,
    value: normalizeEntityFieldValue(field, valueByKey.get(field.key) ?? field.defaultValue ?? ""),
  }));
}

async function findEntityByLookupKey(
  campaignId: string,
  lookupKey: string,
  prisma: PrismaExecutor,
) {
  const entity = await prisma.entity.findFirst({
    select: {
      id: true,
      title: true,
    },
    where: {
      archivedAt: null,
      campaignId,
      OR: [
        {
          lookupKey,
        },
        {
          aliases: {
            some: {
              lookupKey,
            },
          },
        },
      ],
    },
  });

  return entity;
}

async function createPlaceholderRelationEntity(
  input: {
    campaignId: string;
    fieldDefinition: EntityFieldDefinition;
    title: string;
    userId: string;
  },
  prisma: PrismaExecutor,
) {
  const typeKey = input.fieldDefinition.referenceTypes?.[0];

  if (!typeKey) {
    return null;
  }

  const type = await prisma.entityType.findUnique({
    select: {
      fieldDefinitions: true,
      id: true,
    },
    where: {
      campaignId_key: {
        campaignId: input.campaignId,
        key: typeKey,
      },
    },
  });

  if (!type) {
    return null;
  }

  const typeFieldDefs = readFieldDefinitions(type.fieldDefinitions);

  await assertLookupKeysAvailable(
    {
      aliasNames: [],
      campaignId: input.campaignId,
      entityId: null,
      title: input.title,
    },
    prisma,
  );

  return prisma.entity.create({
    data: {
      campaignId: input.campaignId,
      createdByUserId: input.userId,
      fields: {
        create: buildEntityFieldRows(typeFieldDefs, []),
      },
      lookupKey: normalizeEntityLookupKey(input.title),
      summary: `Linked from ${input.fieldDefinition.label}.`,
      title: input.title,
      typeId: type.id,
      updatedByUserId: input.userId,
    },
    select: {
      id: true,
    },
  });
}

async function assertLookupKeysAvailable(
  input: {
    aliasNames: string[];
    campaignId: string;
    entityId: string | null;
    title: string;
  },
  prisma: PrismaExecutor,
) {
  const lookupKeys = [
    normalizeEntityLookupKey(input.title),
    ...input.aliasNames.map(normalizeEntityLookupKey),
  ];

  const conflictingEntities = await prisma.entity.findMany({
    select: {
      id: true,
      title: true,
    },
    where: {
      campaignId: input.campaignId,
      lookupKey: {
        in: lookupKeys,
      },
      ...(input.entityId
        ? {
            id: {
              not: input.entityId,
            },
          }
        : {}),
    },
  });

  if (conflictingEntities.length > 0) {
    throw new Error(`Entity title or alias already matches "${conflictingEntities[0]?.title}".`);
  }

  const conflictingAliases = await prisma.entityAlias.findMany({
    select: {
      name: true,
    },
    where: {
      campaignId: input.campaignId,
      lookupKey: {
        in: lookupKeys,
      },
      ...(input.entityId
        ? {
            entityId: {
              not: input.entityId,
            },
          }
        : {}),
    },
  });

  if (conflictingAliases.length > 0) {
    throw new Error(`Entity title or alias already matches "${conflictingAliases[0]?.name}".`);
  }
}

async function syncEntityAliases(
  entityId: string,
  campaignId: string,
  aliasNames: string[],
  prisma: PrismaExecutor,
) {
  await prisma.entityAlias.deleteMany({
    where: {
      entityId,
    },
  });

  const aliases = normalizeNameList(aliasNames);

  if (aliases.length === 0) {
    return;
  }

  await prisma.entityAlias.createMany({
    data: aliases.map((name) => ({
      campaignId,
      entityId,
      lookupKey: normalizeEntityLookupKey(name),
      name,
    })),
  });
}

async function syncEntityTags(
  entityId: string,
  campaignId: string,
  tagNames: string[],
  prisma: PrismaExecutor,
) {
  await prisma.entityTagging.deleteMany({
    where: {
      entityId,
    },
  });

  const tags = normalizeNameList(tagNames);

  if (tags.length === 0) {
    return;
  }

  const tagRecords = [];

  for (const name of tags) {
    const lookupKey = normalizeEntityLookupKey(name);

    tagRecords.push(
      await prisma.entityTag.upsert({
        create: {
          campaignId,
          lookupKey,
          name,
        },
        update: {
          name,
        },
        where: {
          campaignId_lookupKey: {
            campaignId,
            lookupKey,
          },
        },
      }),
    );
  }

  await prisma.entityTagging.createMany({
    data: tagRecords.map((tag) => ({
      entityId,
      tagId: tag.id,
    })),
    skipDuplicates: true,
  });
}

async function syncEntityLinks(
  input: {
    campaignId: string;
    dmNotes: string;
    entityId: string;
    fields: { key: string; value: string }[];
    summary: string;
  },
  prisma: PrismaExecutor,
) {
  await prisma.entityLink.deleteMany({
    where: {
      sourceEntityId: input.entityId,
    },
  });

  const linkSources = [
    { key: "summary", text: input.summary },
    { key: "dmNotes", text: input.dmNotes },
    ...input.fields.map((field) => ({
      key: `field:${field.key}`,
      text: field.value,
    })),
  ];
  const links = collectWikiLinks(linkSources);

  if (links.length === 0) {
    return;
  }

  const entityLookup = await buildEntityLookupMap(input.campaignId, prisma);

  await prisma.entityLink.createMany({
    data: links.map((link) => {
      const targetEntityId = entityLookup.get(link.lookupKey) ?? null;

      return {
        campaignId: input.campaignId,
        isResolved: Boolean(targetEntityId),
        label: link.label ?? null,
        sourceEntityId: input.entityId,
        sourceFieldKey: link.sourceFieldKey,
        targetEntityId,
        targetLookupKey: link.lookupKey,
        targetText: link.target,
      };
    }),
  });
}

async function refreshCampaignLinkResolutions(campaignId: string, prisma: PrismaExecutor) {
  const entityLookup = await buildEntityLookupMap(campaignId, prisma);
  const links = await prisma.entityLink.findMany({
    select: {
      id: true,
      targetLookupKey: true,
    },
    where: {
      campaignId,
    },
  });

  for (const link of links) {
    const targetEntityId = entityLookup.get(link.targetLookupKey) ?? null;

    await prisma.entityLink.update({
      data: {
        isResolved: Boolean(targetEntityId),
        targetEntityId,
      },
      where: {
        id: link.id,
      },
    });
  }
}

async function buildEntityLookupMap(campaignId: string, prisma: PrismaExecutor) {
  const entities = await prisma.entity.findMany({
    select: {
      aliases: {
        select: {
          lookupKey: true,
        },
      },
      id: true,
      lookupKey: true,
    },
    where: {
      archivedAt: null,
      campaignId,
    },
  });
  const lookup = new Map<string, string>();

  for (const entity of entities) {
    lookup.set(entity.lookupKey, entity.id);

    for (const alias of entity.aliases) {
      lookup.set(alias.lookupKey, entity.id);
    }
  }

  return lookup;
}

function collectWikiLinks(sources: { key: string; text: string }[]) {
  const seen = new Set<string>();
  const links: Array<ReturnType<typeof parseWikiLinks>[number] & { sourceFieldKey: string }> = [];

  for (const source of sources) {
    for (const link of parseWikiLinks(source.text)) {
      const uniqueKey = `${source.key}:${link.lookupKey}`;

      if (seen.has(uniqueKey)) {
        continue;
      }

      seen.add(uniqueKey);
      links.push({
        ...link,
        sourceFieldKey: source.key,
      });
    }
  }

  return links;
}

function normalizeNameList(values: string[]) {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const value of values) {
    const name = value.trim();
    const lookupKey = normalizeEntityLookupKey(name);

    if (!name || seen.has(lookupKey)) {
      continue;
    }

    seen.add(lookupKey);
    normalized.push(name);
  }

  return normalized;
}

type EntityTypeRecord = {
  description: string;
  fieldDefinitions: unknown;
  id: string;
  isCore: boolean;
  key: string;
  name: string;
};

type EntitySummaryRecord = {
  aliases: { name: string }[];
  archivedAt: Date | null;
  campaignId: string;
  createdAt: Date;
  fields: EntityFieldRecord[];
  id: string;
  summary: string;
  taggings: { tag: { name: string } }[];
  title: string;
  type: {
    fieldDefinitions: unknown;
    id: string;
    key: string;
    name: string;
  };
  updatedAt: Date;
};

type EntityDetailRecord = EntitySummaryRecord & {
  dmNotes: string;
  outboundLinks: EntityGraphLinkRecord[];
};

type EntityGraphLinkRecord = {
  id: string;
  isResolved: boolean;
  label: string | null;
  sourceEntity?: {
    title: string;
  } | null;
  sourceEntityId: string;
  sourceFieldKey: string;
  targetEntity?: {
    title: string;
  } | null;
  targetEntityId: string | null;
  targetLookupKey: string;
  targetText: string;
};

type EntityFieldRecord = {
  key: string;
  label: string;
  sortOrder: number;
  value: string;
};
