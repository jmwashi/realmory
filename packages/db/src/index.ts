import { PrismaPg } from "@prisma/adapter-pg";
import {
  canEditCampaignEntities,
  canViewCampaignEntities,
  coreEntityTypeDefinitions,
  createCampaignInputSchema,
  createEntityInputSchema,
  createWorkspaceInputSchema,
  databaseRoleToCampaignRole,
  normalizeEntityLookupKey,
  parseWikiLinks,
  updateEntityInputSchema,
  type CreateEntityInput,
  type EntityFieldDefinition,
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
  ownerUserId: string;
  systemKey?: string;
  workspaceName: string;
};

export type CampaignSummary = {
  campaignId: string;
  campaignName: string;
  createdAt: Date;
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
  key: EntityTypeKey;
  name: string;
};

export type EntityFieldSummary = {
  key: string;
  label: string;
  sortOrder: number;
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
    key: EntityTypeKey;
    name: string;
  };
  updatedAt: Date;
};

export type EntityDetail = EntitySummary & {
  dmNotes: string;
  fields: EntityFieldSummary[];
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

const globalForPrisma = globalThis as unknown as {
  realmoryPrisma: PrismaClient | undefined;
};

const coreTypeOrder = new Map(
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

export async function listEntitiesForUser(
  input: {
    campaignId: string;
    query?: string;
    typeKey?: EntityTypeKey;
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
        id: true,
      },
      where: {
        campaignId_key: {
          campaignId: parsed.campaignId,
          key: parsed.typeKey,
        },
      },
    });

    await assertLookupKeysAvailable(
      {
        aliasNames: parsed.aliases,
        campaignId: parsed.campaignId,
        entityId: null,
        title: parsed.title,
      },
      tx,
    );

    const entity = await tx.entity.create({
      data: {
        campaignId: parsed.campaignId,
        createdByUserId: input.userId,
        dmNotes: parsed.dmNotes,
        fields: {
          create: buildEntityFieldRows(parsed.typeKey, parsed.fields),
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
        fields: parsed.fields,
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
        id: true,
      },
      where: {
        campaignId_key: {
          campaignId: parsed.campaignId,
          key: parsed.typeKey,
        },
      },
    });

    await assertLookupKeysAvailable(
      {
        aliasNames: parsed.aliases,
        campaignId: parsed.campaignId,
        entityId: parsed.entityId,
        title: parsed.title,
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

    const fieldRows = buildEntityFieldRows(parsed.typeKey, parsed.fields);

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
        fields: parsed.fields,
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
  title: true,
  type: {
    select: {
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
        key: definition.key,
        name: definition.name,
      },
      update: {
        description: definition.description,
        fieldDefinitions: toFieldDefinitionsJson(definition.fields),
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
  query?: string;
  typeKey?: EntityTypeKey;
}): Prisma.EntityWhereInput {
  const query = input.query?.trim();

  return {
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
    key: type.key as EntityTypeKey,
    name: type.name,
  };
}

function compareEntityTypes(a: EntityTypeSummary, b: EntityTypeSummary) {
  return (coreTypeOrder.get(a.key) ?? 999) - (coreTypeOrder.get(b.key) ?? 999);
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
      key: entity.type.key as EntityTypeKey,
      name: entity.type.name,
    },
    updatedAt: entity.updatedAt,
  };
}

function mapEntityDetail(entity: EntityDetailRecord): EntityDetail {
  return {
    ...mapEntitySummary(entity),
    dmNotes: entity.dmNotes,
    fields: entity.fields,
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

function toFieldDefinitionsJson(fields: readonly EntityFieldDefinition[]) {
  return fields.map((field) => ({ ...field }));
}

function readFieldDefinitions(input: unknown): EntityFieldDefinition[] {
  if (!Array.isArray(input)) {
    return [];
  }

  return input.flatMap((field) => {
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
        key: record.key,
        label: record.label,
        ...(record.multiline === true ? { multiline: true } : {}),
      },
    ];
  });
}

function buildEntityFieldRows(typeKey: EntityTypeKey, values: { key: string; value: string }[]) {
  const valueByKey = new Map(values.map((field) => [field.key, field.value]));
  const definition = coreEntityTypeDefinitions.find((candidate) => candidate.key === typeKey);

  return (definition?.fields ?? []).map((field, index) => ({
    key: field.key,
    label: field.label,
    sortOrder: index,
    value: valueByKey.get(field.key) ?? "",
  }));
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
  key: string;
  name: string;
};

type EntitySummaryRecord = {
  aliases: { name: string }[];
  archivedAt: Date | null;
  campaignId: string;
  createdAt: Date;
  id: string;
  summary: string;
  taggings: { tag: { name: string } }[];
  title: string;
  type: {
    id: string;
    key: string;
    name: string;
  };
  updatedAt: Date;
};

type EntityDetailRecord = EntitySummaryRecord & {
  dmNotes: string;
  fields: EntityFieldSummary[];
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
