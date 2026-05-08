import { PrismaPg } from "@prisma/adapter-pg";
import {
  canEditCampaignEntities,
  canPrepCampaign,
  canViewCampaignEntities,
  coreEntityTypeDefinitions,
  createCampaignSessionInputSchema,
  createCampaignInputSchema,
  createDiceRollLogInputSchema,
  createEncounterInputSchema,
  createSessionSceneInputSchema,
  createCustomEntityTypeInputSchema,
  createEntityInputSchema,
  createWorkspaceInputSchema,
  databaseRoleToCampaignRole,
  deleteCampaignSessionInputSchema,
  entityFieldDefinitionsSchema,
  normalizeEntityLookupKey,
  normalizeEntityFieldValue,
  readEntityReferenceTarget,
  parseWikiLinks,
  addSessionReferenceInputSchema,
  addEncounterCombatantInputSchema,
  advanceEncounterTurnInputSchema,
  applyEncounterCombatantHpDeltaInputSchema,
  cloneEncounterFromTemplateInputSchema,
  deleteEncounterInputSchema,
  removeEncounterCombatantInputSchema,
  removeSessionReferenceInputSchema,
  rollEncounterCombatantInitiativeInputSchema,
  rollEncounterInitiativeInputSchema,
  saveEncounterAsTemplateInputSchema,
  setActiveCampaignSessionInputSchema,
  setActiveEncounterCombatantInputSchema,
  setActiveSessionSceneInputSchema,
  slugifyEntityTypeName,
  quickCreateEncounterCombatantInputSchema,
  toggleEncounterCombatantConditionInputSchema,
  updateCustomEntityTypeInputSchema,
  updateCampaignSessionInputSchema,
  updateEncounterCombatantInputSchema,
  updateEncounterInputSchema,
  updateEncounterRoundInputSchema,
  updateEntityInputSchema,
  updateSessionSceneInputSchema,
  updateSessionScratchpadInputSchema,
  type AddSessionReferenceInput,
  type AddEncounterCombatantInput,
  type ApplyEncounterCombatantHpDeltaInput,
  type CloneEncounterFromTemplateInput,
  type CreateEncounterInput,
  type CreateCampaignSessionInput,
  type CreateDiceRollLogInput,
  type CreateEntityInput,
  type EntityFieldDefinition,
  type EntityFieldControlType,
  type EntityFieldGroupKey,
  type EntityTypeKey,
  type QuickCreateEncounterCombatantInput,
  type RemoveEncounterCombatantInput,
  type SetActiveEncounterCombatantInput,
  type UpdateEncounterCombatantInput,
  type UpdateEncounterInput,
  type UpdateEncounterRoundInput,
  type UpdateEntityInput,
  defaultSessionSections,
  createSessionSectionInputSchema,
  updateSessionSectionInputSchema,
  deleteSessionSectionInputSchema,
  createSceneSectionInputSchema,
  updateSceneSectionInputSchema,
  deleteSceneSectionInputSchema,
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

export type CampaignSessionSummary = {
  activeSceneId: string | null;
  campaignId: string;
  createdAt: Date;
  diceRollCount: number;
  encounterCount: number;
  id: string;
  sceneCount: number;
  scheduledAt: Date | null;
  sessionNumber: number | null;
  status: string;
  summary: string;
  title: string;
  updatedAt: Date;
};

export type SessionSectionSummary = {
  content: string;
  id: string;
  isDefault: boolean;
  key: string;
  sortOrder: number;
  title: string;
};

export type SceneSectionSummary = {
  content: string;
  id: string;
  isDefault: boolean;
  key: string;
  sortOrder: number;
  title: string;
};

export type CampaignSessionDetail = CampaignSessionSummary & {
  diceRolls: DiceRollSummary[];
  encounters: EncounterSummary[];
  references: SessionReferenceSummary[];
  scenes: SessionSceneSummary[];
  scratchpad: string;
  sections: SessionSectionSummary[];
};

export type SessionSceneSummary = {
  boxedText: string;
  createdAt: Date;
  encounter: {
    combatantCount: number;
    currentRound: number;
    id: string;
    isTemplate: boolean;
    title: string;
  } | null;
  gmNotes: string;
  id: string;
  isActive: boolean;
  references: SessionReferenceSummary[];
  sections: SceneSectionSummary[];
  sessionId: string;
  sortOrder: number;
  status: string;
  summary: string;
  title: string;
  updatedAt: Date;
};

export type SessionReferenceSummary = {
  createdAt: Date;
  entity: EntitySummary;
  id: string;
  note: string;
  sceneId: string | null;
  sessionId: string;
  updatedAt: Date;
};

export type EncounterSummary = {
  campaignId: string;
  combatantCount: number;
  createdAt: Date;
  currentRound: number;
  id: string;
  isTemplate: boolean;
  sceneId: string | null;
  sessionId: string | null;
  sourceTemplateId: string | null;
  summary: string;
  title: string;
  updatedAt: Date;
};

export type EncounterCombatantSummary = {
  armorClass: number | null;
  conditions: string;
  createdAt: Date;
  encounterId: string;
  entity: EntitySummary | null;
  entityId: string | null;
  faction: string;
  hp: number | null;
  id: string;
  initiative: number | null;
  initiativeModifier: number | null;
  isDead: boolean;
  isDefeated: boolean;
  isHidden: boolean;
  label: string;
  maxHp: number | null;
  notes: string;
  sortOrder: number;
  updatedAt: Date;
};

export type EncounterDetail = EncounterSummary & {
  activeCombatantId: string | null;
  combatants: EncounterCombatantSummary[];
  prepNotes: string;
};

export type DiceRollSummary = {
  breakdown: string;
  createdAt: Date;
  id: string;
  label: string;
  notation: string;
  rolledByUserId: string | null;
  sessionId: string | null;
  total: number;
};

export type SessionContextSummary = {
  activeScene: {
    id: string;
    status: string;
    title: string;
  } | null;
  id: string;
  title: string;
  status: string;
  scratchpad: string;
  scheduledAt: Date | null;
  references: SessionReferenceSummary[];
};

export type CreateCampaignSessionForUserInput = CreateCampaignSessionInput & {
  userId: string;
};

export type CreateSessionSceneForUserInput = {
  boxedText?: string;
  campaignId: string;
  gmNotes?: string;
  sessionId: string;
  status?: string;
  summary?: string;
  title: string;
  userId: string;
};

export type UpdateSessionSceneForUserInput = CreateSessionSceneForUserInput & {
  isActive?: boolean;
  sceneId: string;
};

export type AddSessionReferenceForUserInput = AddSessionReferenceInput & {
  userId: string;
};

export type CreateEncounterForUserInput = CreateEncounterInput & {
  userId: string;
};

export type UpdateEncounterForUserInput = UpdateEncounterInput & {
  userId: string;
};

export type CloneEncounterFromTemplateForUserInput = CloneEncounterFromTemplateInput & {
  userId: string;
};

export type AddEncounterCombatantForUserInput = AddEncounterCombatantInput & {
  userId: string;
};

export type QuickCreateEncounterCombatantForUserInput = QuickCreateEncounterCombatantInput & {
  userId: string;
};

export type UpdateEncounterCombatantForUserInput = UpdateEncounterCombatantInput & {
  userId: string;
};

export type ApplyEncounterCombatantHpDeltaForUserInput = ApplyEncounterCombatantHpDeltaInput & {
  userId: string;
};

export type CreateDiceRollLogForUserInput = CreateDiceRollLogInput & {
  userId: string;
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

export async function listCampaignSessionsForUser(
  input: {
    campaignId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireCampaignPrepPermission(input, prisma);

  const sessions = await prisma.campaignSession.findMany({
    orderBy: [
      {
        updatedAt: "desc",
      },
      {
        title: "asc",
      },
    ],
    select: campaignSessionSummarySelect,
    where: {
      campaignId: input.campaignId,
    },
  });

  return sessions.map(mapCampaignSessionSummary);
}

export async function createCampaignSessionForUser(
  input: CreateCampaignSessionForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = createCampaignSessionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const created = await prisma.$transaction(async (tx) => {
    const session = await tx.campaignSession.create({
      data: {
        campaignId: parsed.campaignId,
        createdByUserId: input.userId,
        scheduledAt: parsed.scheduledAt ?? null,
        sessionNumber: parsed.sessionNumber ?? null,
        summary: parsed.summary,
        title: parsed.title,
        updatedByUserId: input.userId,
      },
      select: {
        id: true,
      },
    });

    await tx.sessionScene.create({
      data: {
        isActive: true,
        sessionId: session.id,
        sortOrder: 0,
        status: "active",
        title: "Opening scene",
      },
    });

    await tx.sessionSection.createMany({
      data: defaultSessionSections.map((section, index) => ({
        isDefault: true,
        key: section.key,
        sessionId: session.id,
        sortOrder: index,
        title: section.title,
      })),
    });

    return session;
  });

  return getCampaignSessionForUser(
    {
      campaignId: parsed.campaignId,
      sessionId: created.id,
      userId: input.userId,
    },
    prisma,
  );
}

export async function updateCampaignSessionForUser(
  input: {
    campaignId: string;
    scheduledAt?: Date | null | undefined;
    sessionId: string;
    status: string;
    summary?: string | undefined;
    title: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = updateCampaignSessionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const updated = await prisma.campaignSession.updateMany({
    data: {
      scheduledAt: parsed.scheduledAt ?? null,
      status: parsed.status,
      summary: parsed.summary,
      title: parsed.title,
      updatedByUserId: input.userId,
    },
    where: {
      campaignId: parsed.campaignId,
      id: parsed.sessionId,
    },
  });

  if (updated.count === 0) {
    return null;
  }

  return getCampaignSessionForUser(input, prisma);
}

export async function getCampaignSessionForUser(
  input: {
    campaignId: string;
    sessionId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireCampaignPrepPermission(input, prisma);

  const session = await prisma.campaignSession.findFirst({
    select: campaignSessionDetailSelect,
    where: {
      campaignId: input.campaignId,
      id: input.sessionId,
    },
  });

  return session ? mapCampaignSessionDetail(session) : null;
}

export async function updateSessionScratchpadForUser(
  input: {
    campaignId: string;
    scratchpad: string;
    sessionId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = updateSessionScratchpadInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const updated = await prisma.campaignSession.updateMany({
    data: {
      scratchpad: parsed.scratchpad,
      updatedByUserId: input.userId,
    },
    where: {
      campaignId: parsed.campaignId,
      id: parsed.sessionId,
    },
  });

  return updated.count > 0;
}

export async function createSessionSceneForUser(
  input: CreateSessionSceneForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = createSessionSceneInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const created = await prisma.$transaction(async (tx) => {
    await requireSessionForCampaign(parsed, tx);

    const [maxOrder, activeCount] = await Promise.all([
      tx.sessionScene.aggregate({
        _max: {
          sortOrder: true,
        },
        where: {
          sessionId: parsed.sessionId,
        },
      }),
      tx.sessionScene.count({
        where: {
          isActive: true,
          sessionId: parsed.sessionId,
        },
      }),
    ]);
    const shouldActivate = activeCount === 0 || parsed.status === "active";

    if (shouldActivate) {
      await tx.sessionScene.updateMany({
        data: {
          isActive: false,
          status: "planned",
        },
        where: {
          sessionId: parsed.sessionId,
        },
      });
    }

    const scene = await tx.sessionScene.create({
      data: {
        boxedText: parsed.boxedText,
        gmNotes: parsed.gmNotes,
        isActive: shouldActivate,
        sessionId: parsed.sessionId,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
        status: shouldActivate ? "active" : parsed.status,
        summary: parsed.summary,
        title: parsed.title,
      },
      select: {
        id: true,
      },
    });

    await touchCampaignSession(parsed.sessionId, input.userId, tx);

    return scene;
  });

  return getCampaignSessionForUser(
    {
      campaignId: parsed.campaignId,
      sessionId: parsed.sessionId,
      userId: input.userId,
    },
    prisma,
  ).then((session) => session?.scenes.find((scene) => scene.id === created.id) ?? null);
}

export async function updateSessionSceneForUser(
  input: UpdateSessionSceneForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = updateSessionSceneInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const updated = await prisma.$transaction(async (tx) => {
    await requireSessionForCampaign(parsed, tx);

    const shouldActivate = parsed.isActive || parsed.status === "active";

    if (shouldActivate) {
      await tx.sessionScene.updateMany({
        data: {
          isActive: false,
          status: "planned",
        },
        where: {
          sessionId: parsed.sessionId,
        },
      });
    }

    const scene = await tx.sessionScene.updateMany({
      data: {
        boxedText: parsed.boxedText,
        gmNotes: parsed.gmNotes,
        isActive: shouldActivate,
        status: shouldActivate ? "active" : parsed.status,
        summary: parsed.summary,
        title: parsed.title,
      },
      where: {
        id: parsed.sceneId,
        sessionId: parsed.sessionId,
      },
    });

    await touchCampaignSession(parsed.sessionId, input.userId, tx);

    return scene.count > 0;
  });

  return updated;
}

export async function setActiveSessionSceneForUser(
  input: {
    campaignId: string;
    sceneId: string;
    sessionId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = setActiveSessionSceneInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    await requireSessionForCampaign(parsed, tx);

    const existing = await tx.sessionScene.findFirst({
      select: {
        id: true,
      },
      where: {
        id: parsed.sceneId,
        sessionId: parsed.sessionId,
      },
    });

    if (!existing) {
      return false;
    }

    await tx.sessionScene.updateMany({
      data: {
        isActive: false,
        status: "planned",
      },
      where: {
        sessionId: parsed.sessionId,
      },
    });
    await tx.sessionScene.update({
      data: {
        isActive: true,
        status: "active",
      },
      where: {
        id: parsed.sceneId,
      },
    });
    await touchCampaignSession(parsed.sessionId, input.userId, tx);

    return true;
  });
}

export async function addSessionReferenceForUser(
  input: AddSessionReferenceForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = addSessionReferenceInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    await requireSessionForCampaign(parsed, tx);

    const sceneId = parsed.sceneId ?? null;
    const [scene, entity] = await Promise.all([
      sceneId
        ? tx.sessionScene.findFirst({
            select: {
              id: true,
            },
            where: {
              id: sceneId,
              sessionId: parsed.sessionId,
            },
          })
        : Promise.resolve(null),
      tx.entity.findFirst({
        select: {
          id: true,
        },
        where: {
          archivedAt: null,
          campaignId: parsed.campaignId,
          id: parsed.entityId,
        },
      }),
    ]);

    if (sceneId && !scene) {
      throw new Error("Session scene not found.");
    }

    if (!entity) {
      throw new Error("Reference entity not found.");
    }

    const existing = await tx.sessionReference.findFirst({
      select: {
        id: true,
      },
      where: {
        entityId: parsed.entityId,
        sceneId,
        sessionId: parsed.sessionId,
      },
    });

    const reference = existing
      ? await tx.sessionReference.update({
          data: {
            note: parsed.note,
          },
          where: {
            id: existing.id,
          },
        })
      : await tx.sessionReference.create({
          data: {
            entityId: parsed.entityId,
            note: parsed.note,
            sceneId,
            sessionId: parsed.sessionId,
          },
        });

    await touchCampaignSession(parsed.sessionId, input.userId, tx);

    return reference;
  });
}

export async function removeSessionReferenceForUser(
  input: {
    campaignId: string;
    referenceId: string;
    sessionId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = removeSessionReferenceInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const deleted = await prisma.sessionReference.deleteMany({
    where: {
      id: parsed.referenceId,
      sessionId: parsed.sessionId,
      session: {
        campaignId: parsed.campaignId,
      },
    },
  });

  if (deleted.count > 0) {
    await touchCampaignSession(parsed.sessionId, input.userId, prisma);
  }

  return deleted.count > 0;
}

export async function listEncountersForUser(
  input: {
    campaignId: string;
    isTemplate?: boolean;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireCampaignPrepPermission(input, prisma);

  const encounters = await prisma.encounter.findMany({
    orderBy: [
      {
        updatedAt: "desc",
      },
      {
        title: "asc",
      },
    ],
    select: encounterSummarySelect,
    where: {
      campaignId: input.campaignId,
      ...(input.isTemplate !== undefined ? { isTemplate: input.isTemplate } : {}),
    },
  });

  return encounters.map(mapEncounterSummary);
}

export async function createEncounterForUser(
  input: CreateEncounterForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = createEncounterInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const encounter = await prisma.encounter.create({
    data: {
      campaignId: parsed.campaignId,
      isTemplate: parsed.isTemplate,
      prepNotes: parsed.prepNotes,
      sceneId: parsed.sceneId ?? null,
      sessionId: parsed.sessionId ?? null,
      summary: parsed.summary,
      title: parsed.title,
    },
    select: encounterDetailSelect,
  });

  return mapEncounterDetail(encounter);
}

export async function updateEncounterForUser(
  input: UpdateEncounterForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = updateEncounterInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const updated = await prisma.encounter.updateMany({
    data: {
      prepNotes: parsed.prepNotes,
      summary: parsed.summary,
      title: parsed.title,
    },
    where: {
      campaignId: parsed.campaignId,
      id: parsed.encounterId,
    },
  });

  if (updated.count === 0) {
    return null;
  }

  return getEncounterForUser(
    {
      campaignId: parsed.campaignId,
      encounterId: parsed.encounterId,
      userId: input.userId,
    },
    prisma,
  );
}

export async function deleteEncounterForUser(
  input: {
    campaignId: string;
    encounterId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = deleteEncounterInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const deleted = await prisma.encounter.deleteMany({
    where: {
      campaignId: parsed.campaignId,
      id: parsed.encounterId,
    },
  });

  return deleted.count > 0;
}

export async function getEncounterForUser(
  input: {
    campaignId: string;
    encounterId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireCampaignPrepPermission(input, prisma);

  const encounter = await prisma.encounter.findFirst({
    select: encounterDetailSelect,
    where: {
      campaignId: input.campaignId,
      id: input.encounterId,
    },
  });

  return encounter ? mapEncounterDetail(encounter) : null;
}

export async function addEncounterCombatantForUser(
  input: AddEncounterCombatantForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = addEncounterCombatantInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  await prisma.$transaction(async (tx) => {
    const encounter = await requireEncounterForCampaign(parsed, tx);

    const entity = parsed.entityId
      ? await tx.entity.findFirst({
          select: {
            fields: {
              select: {
                key: true,
                value: true,
              },
            },
            id: true,
            title: true,
          },
          where: {
            archivedAt: null,
            campaignId: parsed.campaignId,
            id: parsed.entityId,
          },
        })
      : null;

    if (parsed.entityId && !entity) {
      throw new Error("Combatant entity not found.");
    }

    if (entity && parsed.makeCombatReady) {
      await ensureEntityCombatReady(
        {
          armorClass: parsed.armorClass,
          entityId: entity.id,
          hp: parsed.hp,
          initiativeModifier: parsed.initiativeModifier,
          maxHp: parsed.maxHp,
        },
        tx,
      );
    }

    const defaults = entity
      ? readCombatDefaultsFromFields(entity.fields)
      : { armorClass: null, hp: null, initiativeModifier: null, maxHp: null };
    const label = parsed.label || entity?.title || "Combatant";

    const maxOrder = await tx.encounterCombatant.aggregate({
      _max: {
        sortOrder: true,
      },
      where: {
        encounterId: parsed.encounterId,
      },
    });

    const created = await tx.encounterCombatant.create({
      data: {
        armorClass: parsed.armorClass ?? defaults.armorClass ?? null,
        conditions: parsed.conditions,
        encounterId: parsed.encounterId,
        entityId: entity?.id ?? null,
        faction: parsed.faction,
        hp: parsed.hp ?? defaults.hp ?? null,
        initiative: parsed.initiative ?? null,
        initiativeModifier: parsed.initiativeModifier ?? defaults.initiativeModifier ?? null,
        isHidden: parsed.isHidden,
        label,
        maxHp: parsed.maxHp ?? defaults.maxHp ?? null,
        notes: parsed.notes,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      },
      select: {
        id: true,
      },
    });

    if (!encounter.activeCombatantId) {
      await tx.encounter.update({
        data: {
          activeCombatantId: created.id,
        },
        where: {
          id: parsed.encounterId,
        },
      });
    }

    await touchEncounter(parsed.encounterId, tx);
  });

  return getEncounterForUser(
    {
      campaignId: parsed.campaignId,
      encounterId: parsed.encounterId,
      userId: input.userId,
    },
    prisma,
  );
}

export async function quickCreateEncounterCombatantForUser(
  input: QuickCreateEncounterCombatantForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = quickCreateEncounterCombatantInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const hp = parsed.hp ?? parsed.maxHp ?? null;
  const fields = [
    { key: "role", value: parsed.role },
    { key: "combatReady", value: "true" },
    ...(hp != null ? [{ key: "currentHp", value: String(hp) }] : []),
    ...(parsed.maxHp != null ? [{ key: "maxHp", value: String(parsed.maxHp) }] : []),
    ...(parsed.armorClass != null ? [{ key: "armorClass", value: String(parsed.armorClass) }] : []),
    ...(parsed.initiativeModifier != null
      ? [{ key: "initiativeModifier", value: String(parsed.initiativeModifier) }]
      : []),
    ...(parsed.notes ? [{ key: "tactics", value: parsed.notes }] : []),
    { key: "prepStatus", value: "needs-prep" },
  ];

  const entity = await createEntityForUser(
    {
      campaignId: parsed.campaignId,
      fields,
      summary: "Draft combatant created from an encounter.",
      tags: ["draft", "combat"],
      title: parsed.title,
      typeKey: "character",
      userId: input.userId,
    },
    prisma,
  );

  if (!entity) {
    throw new Error("Draft combatant could not be created.");
  }

  return addEncounterCombatantForUser(
    {
      armorClass: parsed.armorClass,
      campaignId: parsed.campaignId,
      encounterId: parsed.encounterId,
      entityId: entity.id,
      faction: parsed.faction,
      hp,
      initiative: parsed.initiative,
      initiativeModifier: parsed.initiativeModifier,
      label: parsed.title,
      maxHp: parsed.maxHp,
      notes: parsed.notes,
      userId: input.userId,
    },
    prisma,
  );
}

export async function updateEncounterCombatantForUser(
  input: UpdateEncounterCombatantForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = updateEncounterCombatantInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const updated = await prisma.encounterCombatant.updateMany({
    data: {
      armorClass: parsed.armorClass ?? null,
      conditions: parsed.conditions,
      faction: parsed.faction,
      hp: parsed.hp ?? null,
      initiative: parsed.initiative ?? null,
      initiativeModifier: parsed.initiativeModifier ?? null,
      isDead: parsed.isDead,
      isDefeated: parsed.isDefeated,
      isHidden: parsed.isHidden,
      label: parsed.label,
      maxHp: parsed.maxHp ?? null,
      notes: parsed.notes,
    },
    where: {
      id: parsed.combatantId,
      encounterId: parsed.encounterId,
      encounter: {
        campaignId: parsed.campaignId,
      },
    },
  });

  if (updated.count > 0) {
    await touchEncounter(parsed.encounterId, prisma);
  }

  return updated.count > 0;
}

export async function applyEncounterCombatantHpDeltaForUser(
  input: ApplyEncounterCombatantHpDeltaForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = applyEncounterCombatantHpDeltaInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const updated = await prisma.$transaction(async (tx) => {
    const combatant = await tx.encounterCombatant.findFirst({
      select: {
        hp: true,
        id: true,
        maxHp: true,
      },
      where: {
        id: parsed.combatantId,
        encounterId: parsed.encounterId,
        encounter: {
          campaignId: parsed.campaignId,
        },
      },
    });

    if (!combatant) {
      return false;
    }

    const currentHp = combatant.hp ?? combatant.maxHp ?? 0;
    const upperBound = combatant.maxHp ?? 9999;
    const hp = Math.max(0, Math.min(upperBound, currentHp + parsed.delta));

    await tx.encounterCombatant.update({
      data: {
        hp,
      },
      where: {
        id: combatant.id,
      },
    });
    await touchEncounter(parsed.encounterId, tx);

    return true;
  });

  return updated;
}

export async function removeEncounterCombatantForUser(
  input: RemoveEncounterCombatantInput & {
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = removeEncounterCombatantInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    const encounter = await requireEncounterWithActiveCombatant(parsed, tx);
    const deleted = await tx.encounterCombatant.deleteMany({
      where: {
        id: parsed.combatantId,
        encounterId: parsed.encounterId,
      },
    });

    if (deleted.count === 0) {
      return false;
    }

    if (encounter.activeCombatantId === parsed.combatantId) {
      const next = await tx.encounterCombatant.findFirst({
        orderBy: {
          sortOrder: "asc",
        },
        select: {
          id: true,
        },
        where: {
          isDead: false,
          isDefeated: false,
          encounterId: parsed.encounterId,
        },
      });

      await tx.encounter.update({
        data: {
          activeCombatantId: next?.id ?? null,
        },
        where: {
          id: parsed.encounterId,
        },
      });
    }

    await touchEncounter(parsed.encounterId, tx);
    return true;
  });
}

export async function setActiveEncounterCombatantForUser(
  input: SetActiveEncounterCombatantInput & {
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = setActiveEncounterCombatantInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    await requireEncounterForCampaign(parsed, tx);

    if (parsed.combatantId) {
      const combatant = await tx.encounterCombatant.findFirst({
        select: {
          id: true,
        },
        where: {
          id: parsed.combatantId,
          encounterId: parsed.encounterId,
        },
      });

      if (!combatant) {
        return false;
      }
    }

    await tx.encounter.update({
      data: {
        activeCombatantId: parsed.combatantId,
      },
      where: {
        id: parsed.encounterId,
      },
    });

    await touchEncounter(parsed.encounterId, tx);
    return true;
  });
}

export async function advanceEncounterTurnForUser(
  input: {
    campaignId: string;
    direction?: "next" | "previous" | undefined;
    encounterId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = advanceEncounterTurnInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    const encounter = await requireEncounterWithActiveCombatant(parsed, tx);
    const entries = await tx.encounterCombatant.findMany({
      select: {
        id: true,
        initiative: true,
        sortOrder: true,
      },
      where: {
        isDead: false,
        isDefeated: false,
        encounterId: parsed.encounterId,
      },
    });
    const ordered = entries.toSorted(compareEncounterOrder);

    if (ordered.length === 0) {
      return false;
    }

    const currentIndex = Math.max(
      ordered.findIndex((entry) => entry.id === encounter.activeCombatantId),
      0,
    );
    const step = parsed.direction === "previous" ? -1 : 1;
    let nextIndex = currentIndex + step;
    let currentRound = encounter.currentRound;

    if (nextIndex >= ordered.length) {
      nextIndex = 0;
      currentRound += 1;
    }

    if (nextIndex < 0) {
      nextIndex = ordered.length - 1;
      currentRound = Math.max(1, currentRound - 1);
    }

    await tx.encounter.update({
      data: {
        activeCombatantId: ordered[nextIndex]?.id ?? null,
        currentRound,
      },
      where: {
        id: parsed.encounterId,
      },
    });

    await touchEncounter(parsed.encounterId, tx);
    return true;
  });
}

export async function updateEncounterRoundForUser(
  input: UpdateEncounterRoundInput & {
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = updateEncounterRoundInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const encounter = await requireEncounterWithActiveCombatant(parsed, prisma);

  await prisma.encounter.update({
    data: {
      currentRound: Math.max(1, encounter.currentRound + parsed.delta),
    },
    where: {
      id: parsed.encounterId,
    },
  });

  await touchEncounter(parsed.encounterId, prisma);
  return true;
}

export async function rollEncounterInitiativeForUser(
  input: {
    campaignId: string;
    encounterId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = rollEncounterInitiativeInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    await requireEncounterForCampaign(parsed, tx);
    const combatants = await tx.encounterCombatant.findMany({
      select: {
        entity: {
          select: {
            fields: {
              select: {
                key: true,
                value: true,
              },
            },
          },
        },
        id: true,
        initiativeModifier: true,
        sortOrder: true,
      },
      where: {
        encounterId: parsed.encounterId,
      },
    });

    const rolled: Array<{ id: string; initiative: number; sortOrder: number }> = [];

    for (const combatant of combatants) {
      const initiative = rollD20() + readInitiativeModifier(combatant);
      rolled.push({ id: combatant.id, initiative, sortOrder: combatant.sortOrder });
      await tx.encounterCombatant.update({
        data: {
          initiative,
        },
        where: {
          id: combatant.id,
        },
      });
    }

    const first = rolled.toSorted(compareEncounterOrder)[0] ?? null;

    await tx.encounter.update({
      data: {
        activeCombatantId: first?.id ?? null,
      },
      where: {
        id: parsed.encounterId,
      },
    });

    await touchEncounter(parsed.encounterId, tx);
    return true;
  });
}

export async function rollEncounterCombatantInitiativeForUser(
  input: {
    campaignId: string;
    combatantId: string;
    encounterId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = rollEncounterCombatantInitiativeInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const combatant = await prisma.encounterCombatant.findFirst({
    select: {
      entity: {
        select: {
          fields: {
            select: {
              key: true,
              value: true,
            },
          },
        },
      },
      id: true,
      initiativeModifier: true,
    },
    where: {
      id: parsed.combatantId,
      encounterId: parsed.encounterId,
      encounter: {
        campaignId: parsed.campaignId,
      },
    },
  });

  if (!combatant) {
    return false;
  }

  await prisma.encounterCombatant.update({
    data: {
      initiative: rollD20() + readInitiativeModifier(combatant),
    },
    where: {
      id: parsed.combatantId,
    },
  });

  await touchEncounter(parsed.encounterId, prisma);
  return true;
}

export async function toggleEncounterCombatantConditionForUser(
  input: {
    campaignId: string;
    combatantId: string;
    condition: string;
    encounterId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = toggleEncounterCombatantConditionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const combatant = await prisma.encounterCombatant.findFirst({
    select: {
      conditions: true,
      id: true,
    },
    where: {
      id: parsed.combatantId,
      encounterId: parsed.encounterId,
      encounter: {
        campaignId: parsed.campaignId,
      },
    },
  });

  if (!combatant) {
    return false;
  }

  const current = readConditionList(combatant.conditions);
  const hasCondition = current.includes(parsed.condition);
  const next = hasCondition
    ? current.filter((condition) => condition !== parsed.condition)
    : [...current, parsed.condition];

  await prisma.encounterCombatant.update({
    data: {
      conditions: next.join(","),
    },
    where: {
      id: parsed.combatantId,
    },
  });
  await touchEncounter(parsed.encounterId, prisma);

  return true;
}

export async function saveEncounterAsTemplateForUser(
  input: {
    campaignId: string;
    encounterId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = saveEncounterAsTemplateInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    await requireEncounterForCampaign(parsed, tx);

    const encounter = await tx.encounter.findFirstOrThrow({
      select: {
        campaignId: true,
        id: true,
        prepNotes: true,
        summary: true,
        title: true,
      },
      where: {
        campaignId: parsed.campaignId,
        id: parsed.encounterId,
      },
    });

    const combatants = await tx.encounterCombatant.findMany({
      orderBy: {
        sortOrder: "asc",
      },
      select: {
        armorClass: true,
        conditions: true,
        entityId: true,
        faction: true,
        hp: true,
        initiativeModifier: true,
        isHidden: true,
        label: true,
        maxHp: true,
        notes: true,
        sortOrder: true,
      },
      where: {
        encounterId: parsed.encounterId,
      },
    });

    const template = await tx.encounter.create({
      data: {
        campaignId: encounter.campaignId,
        isTemplate: true,
        prepNotes: encounter.prepNotes,
        sourceTemplateId: encounter.id,
        summary: encounter.summary,
        title: `${encounter.title} (template)`,
      },
      select: {
        id: true,
      },
    });

    if (combatants.length > 0) {
      await tx.encounterCombatant.createMany({
        data: combatants.map((combatant) => ({
          armorClass: combatant.armorClass,
          conditions: combatant.conditions,
          encounterId: template.id,
          entityId: combatant.entityId,
          faction: combatant.faction,
          hp: combatant.hp,
          initiativeModifier: combatant.initiativeModifier,
          isHidden: combatant.isHidden,
          label: combatant.label,
          maxHp: combatant.maxHp,
          notes: combatant.notes,
          sortOrder: combatant.sortOrder,
        })),
      });
    }

    return getEncounterForUser(
      {
        campaignId: parsed.campaignId,
        encounterId: template.id,
        userId: input.userId,
      },
      tx,
    );
  });
}

export async function cloneEncounterFromTemplateForUser(
  input: CloneEncounterFromTemplateForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = cloneEncounterFromTemplateInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    const template = await tx.encounter.findFirst({
      select: {
        campaignId: true,
        id: true,
        prepNotes: true,
        summary: true,
        title: true,
      },
      where: {
        campaignId: parsed.campaignId,
        id: parsed.templateEncounterId,
      },
    });

    if (!template) {
      throw new Error("Template encounter not found.");
    }

    const combatants = await tx.encounterCombatant.findMany({
      orderBy: {
        sortOrder: "asc",
      },
      select: {
        armorClass: true,
        conditions: true,
        entityId: true,
        faction: true,
        hp: true,
        initiativeModifier: true,
        isHidden: true,
        label: true,
        maxHp: true,
        notes: true,
        sortOrder: true,
      },
      where: {
        encounterId: parsed.templateEncounterId,
      },
    });

    const created = await tx.encounter.create({
      data: {
        campaignId: template.campaignId,
        isTemplate: false,
        prepNotes: template.prepNotes,
        sceneId: parsed.sceneId ?? null,
        sessionId: parsed.sessionId ?? null,
        sourceTemplateId: template.id,
        summary: template.summary,
        title: template.title,
      },
      select: {
        id: true,
      },
    });

    let firstCombatantId: string | null = null;

    for (const combatant of combatants) {
      const row = await tx.encounterCombatant.create({
        data: {
          armorClass: combatant.armorClass,
          conditions: combatant.conditions,
          encounterId: created.id,
          entityId: combatant.entityId,
          faction: combatant.faction,
          hp: combatant.hp,
          initiativeModifier: combatant.initiativeModifier,
          isHidden: combatant.isHidden,
          label: combatant.label,
          maxHp: combatant.maxHp,
          notes: combatant.notes,
          sortOrder: combatant.sortOrder,
        },
        select: {
          id: true,
        },
      });

      firstCombatantId ??= row.id;
    }

    if (firstCombatantId) {
      await tx.encounter.update({
        data: {
          activeCombatantId: firstCombatantId,
        },
        where: {
          id: created.id,
        },
      });
    }

    return getEncounterForUser(
      {
        campaignId: parsed.campaignId,
        encounterId: created.id,
        userId: input.userId,
      },
      tx,
    );
  });
}

export async function searchEntitiesForCombatantForUser(
  input: {
    campaignId: string;
    query?: string;
    typeKey?: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireCampaignPrepPermission(input, prisma);

  const query = input.query?.trim();
  const entities = await prisma.entity.findMany({
    orderBy: [
      { updatedAt: "desc" },
      { title: "asc" },
    ],
    select: entitySummarySelect,
    take: 25,
    where: {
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
            title: { contains: query, mode: "insensitive" },
          }
        : {}),
    },
  });

  return entities.map(mapEntitySummary);
}

// --- Session Section CRUD ---

export async function createSessionSectionForUser(
  input: {
    campaignId: string;
    content?: string;
    sessionId: string;
    title: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = createSessionSectionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    await requireSessionForCampaign(parsed, tx);

    const maxOrder = await tx.sessionSection.aggregate({
      _max: { sortOrder: true },
      where: { sessionId: parsed.sessionId },
    });

    const key = `custom-${crypto.randomUUID()}`;

    await tx.sessionSection.create({
      data: {
        content: parsed.content,
        isDefault: false,
        key,
        sessionId: parsed.sessionId,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
        title: parsed.title,
      },
    });

    await touchCampaignSession(parsed.sessionId, input.userId, tx);
    return true;
  });
}

export async function updateSessionSectionForUser(
  input: {
    campaignId: string;
    content: string;
    sectionId: string;
    sessionId: string;
    title: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = updateSessionSectionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const updated = await prisma.sessionSection.updateMany({
    data: {
      content: parsed.content,
      title: parsed.title,
    },
    where: {
      id: parsed.sectionId,
      sessionId: parsed.sessionId,
      session: { campaignId: parsed.campaignId },
    },
  });

  if (updated.count > 0) {
    await touchCampaignSession(parsed.sessionId, input.userId, prisma);
  }

  return updated.count > 0;
}

export async function deleteSessionSectionForUser(
  input: {
    campaignId: string;
    sectionId: string;
    sessionId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = deleteSessionSectionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const deleted = await prisma.sessionSection.deleteMany({
    where: {
      id: parsed.sectionId,
      isDefault: false,
      sessionId: parsed.sessionId,
      session: { campaignId: parsed.campaignId },
    },
  });

  if (deleted.count > 0) {
    await touchCampaignSession(parsed.sessionId, input.userId, prisma);
  }

  return deleted.count > 0;
}

// --- Scene Section CRUD ---

export async function createSceneSectionForUser(
  input: {
    campaignId: string;
    content?: string;
    sceneId: string;
    sessionId: string;
    title: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = createSceneSectionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  return prisma.$transaction(async (tx) => {
    await requireSessionForCampaign(parsed, tx);

    const maxOrder = await tx.sceneSection.aggregate({
      _max: { sortOrder: true },
      where: { sceneId: parsed.sceneId },
    });

    const key = `custom-${crypto.randomUUID()}`;

    await tx.sceneSection.create({
      data: {
        content: parsed.content,
        isDefault: false,
        key,
        sceneId: parsed.sceneId,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
        title: parsed.title,
      },
    });

    await touchCampaignSession(parsed.sessionId, input.userId, tx);
    return true;
  });
}

export async function updateSceneSectionForUser(
  input: {
    campaignId: string;
    content: string;
    sceneId: string;
    sectionId: string;
    sessionId: string;
    title: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = updateSceneSectionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const updated = await prisma.sceneSection.updateMany({
    data: {
      content: parsed.content,
      title: parsed.title,
    },
    where: {
      id: parsed.sectionId,
      sceneId: parsed.sceneId,
      scene: { sessionId: parsed.sessionId, session: { campaignId: parsed.campaignId } },
    },
  });

  if (updated.count > 0) {
    await touchCampaignSession(parsed.sessionId, input.userId, prisma);
  }

  return updated.count > 0;
}

export async function deleteSceneSectionForUser(
  input: {
    campaignId: string;
    sceneId: string;
    sectionId: string;
    sessionId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = deleteSceneSectionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  const deleted = await prisma.sceneSection.deleteMany({
    where: {
      id: parsed.sectionId,
      isDefault: false,
      sceneId: parsed.sceneId,
      scene: { sessionId: parsed.sessionId, session: { campaignId: parsed.campaignId } },
    },
  });

  if (deleted.count > 0) {
    await touchCampaignSession(parsed.sessionId, input.userId, prisma);
  }

  return deleted.count > 0;
}

export async function createDiceRollLogForUser(
  input: CreateDiceRollLogForUserInput,
  prisma = getPrismaClient(),
) {
  const parsed = createDiceRollLogInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  if (parsed.sessionId) {
    await requireSessionForCampaign(
      { campaignId: parsed.campaignId, sessionId: parsed.sessionId },
      prisma,
    );
  }

  const roll = await prisma.diceRollLog.create({
    data: {
      breakdown: parsed.breakdown,
      campaignId: parsed.campaignId,
      label: parsed.label,
      notation: parsed.notation,
      rolledByUserId: input.userId,
      sessionId: parsed.sessionId ?? null,
      total: parsed.total,
    },
    select: diceRollSelect,
  });

  if (parsed.sessionId) {
    await touchCampaignSession(parsed.sessionId, input.userId, prisma);
  }

  return mapDiceRoll(roll);
}

export async function listCampaignDiceRollsForUser(
  input: {
    campaignId: string;
    limit?: number;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireCampaignPrepPermission(input, prisma);

  const rolls = await prisma.diceRollLog.findMany({
    orderBy: { createdAt: "desc" },
    select: diceRollSelect,
    take: input.limit ?? 20,
    where: { campaignId: input.campaignId },
  });

  return rolls.map(mapDiceRoll);
}

export async function getActiveSessionContextForUser(
  input: {
    campaignId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
): Promise<SessionContextSummary | null> {
  await requireCampaignPrepPermission(input, prisma);

  // 1. Check campaign.activeSessionId
  const campaign = await prisma.campaign.findFirst({
    select: { activeSessionId: true },
    where: { id: input.campaignId },
  });

  if (campaign?.activeSessionId) {
    const session = await prisma.campaignSession.findFirst({
      select: sessionContextSelect,
      where: { id: campaign.activeSessionId, campaignId: input.campaignId },
    });

    if (session) return mapSessionContext(session);
  }

  // 2. Fall back to most recent session with "live" status
  const liveSession = await prisma.campaignSession.findFirst({
    orderBy: { updatedAt: "desc" },
    select: sessionContextSelect,
    where: { campaignId: input.campaignId, status: "live" },
  });

  if (liveSession) return mapSessionContext(liveSession);

  // 3. Fall back to next scheduled session
  const upcomingSession = await prisma.campaignSession.findFirst({
    orderBy: { scheduledAt: "asc" },
    select: sessionContextSelect,
    where: {
      campaignId: input.campaignId,
      scheduledAt: { gte: new Date() },
      status: "planned",
    },
  });

  if (upcomingSession) return mapSessionContext(upcomingSession);

  // 4. Fall back to most recently updated session
  const lastSession = await prisma.campaignSession.findFirst({
    orderBy: { updatedAt: "desc" },
    select: sessionContextSelect,
    where: { campaignId: input.campaignId },
  });

  return lastSession ? mapSessionContext(lastSession) : null;
}

export async function setActiveCampaignSessionForUser(
  input: {
    campaignId: string;
    sessionId: string | null;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = setActiveCampaignSessionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);

  if (parsed.sessionId) {
    await requireSessionForCampaign(
      { campaignId: parsed.campaignId, sessionId: parsed.sessionId },
      prisma,
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.campaign.update({
      data: { activeSessionId: parsed.sessionId },
      where: { id: parsed.campaignId },
    });

    if (parsed.sessionId) {
      await tx.campaignSession.updateMany({
        data: { status: "planned" },
        where: {
          campaignId: parsed.campaignId,
          id: { not: parsed.sessionId },
          status: "live",
        },
      });
      await tx.campaignSession.update({
        data: {
          status: "live",
          updatedByUserId: input.userId,
        },
        where: { id: parsed.sessionId },
      });
    }
  });
}

export async function deleteCampaignSessionForUser(
  input: {
    campaignId: string;
    sessionId: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  const parsed = deleteCampaignSessionInputSchema.parse(input);
  await requireCampaignPrepPermission(input, prisma);
  await requireSessionForCampaign(parsed, prisma);

  // Clear activeSessionId if this is the active session
  await prisma.campaign.updateMany({
    data: { activeSessionId: null },
    where: { id: parsed.campaignId, activeSessionId: parsed.sessionId },
  });

  await prisma.campaignSession.delete({
    where: { id: parsed.sessionId },
  });
}

export async function updateCampaignSessionStatusForUser(
  input: {
    campaignId: string;
    sessionId: string;
    status: string;
    userId: string;
  },
  prisma = getPrismaClient(),
) {
  await requireCampaignPrepPermission(input, prisma);
  await requireSessionForCampaign(input, prisma);

  await prisma.campaignSession.update({
    data: {
      status: input.status,
      updatedByUserId: input.userId,
    },
    where: { id: input.sessionId },
  });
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
    throw new Error(
      "Cannot delete an entity type that has entities. Archive or reassign them first.",
    );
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
    tags?: string[];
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

const sessionReferenceSelect = {
  createdAt: true,
  entity: {
    select: entitySummarySelect,
  },
  id: true,
  note: true,
  sceneId: true,
  sessionId: true,
  updatedAt: true,
} satisfies Prisma.SessionReferenceSelect;

const sceneSectionSelect = {
  content: true,
  id: true,
  isDefault: true,
  key: true,
  sortOrder: true,
  title: true,
} satisfies Prisma.SceneSectionSelect;

const sessionSectionSelect = {
  content: true,
  id: true,
  isDefault: true,
  key: true,
  sortOrder: true,
  title: true,
} satisfies Prisma.SessionSectionSelect;

const sessionSceneSelect = {
  boxedText: true,
  createdAt: true,
  gmNotes: true,
  id: true,
  isActive: true,
  references: {
    orderBy: {
      createdAt: "asc",
    },
    select: sessionReferenceSelect,
  },
  sections: {
    orderBy: {
      sortOrder: "asc",
    },
    select: sceneSectionSelect,
  },
  encounter: {
    select: {
      _count: {
        select: {
          combatants: true,
        },
      },
      currentRound: true,
      id: true,
      isTemplate: true,
      title: true,
    },
  },
  sessionId: true,
  sortOrder: true,
  status: true,
  summary: true,
  title: true,
  updatedAt: true,
} satisfies Prisma.SessionSceneSelect;

const encounterSummarySelect = {
  _count: {
    select: {
      combatants: true,
    },
  },
  campaignId: true,
  createdAt: true,
  currentRound: true,
  id: true,
  isTemplate: true,
  sceneId: true,
  sessionId: true,
  sourceTemplateId: true,
  summary: true,
  title: true,
  updatedAt: true,
} satisfies Prisma.EncounterSelect;

const encounterCombatantSelect = {
  armorClass: true,
  conditions: true,
  createdAt: true,
  encounterId: true,
  entity: {
    select: entitySummarySelect,
  },
  entityId: true,
  faction: true,
  hp: true,
  id: true,
  initiative: true,
  initiativeModifier: true,
  isDead: true,
  isDefeated: true,
  isHidden: true,
  label: true,
  maxHp: true,
  notes: true,
  sortOrder: true,
  updatedAt: true,
} satisfies Prisma.EncounterCombatantSelect;

const encounterDetailSelect = {
  ...encounterSummarySelect,
  activeCombatantId: true,
  combatants: {
    orderBy: [
      {
        sortOrder: "asc",
      },
    ],
    select: encounterCombatantSelect,
  },
  prepNotes: true,
} satisfies Prisma.EncounterSelect;

const diceRollSelect = {
  breakdown: true,
  createdAt: true,
  id: true,
  label: true,
  notation: true,
  rolledByUserId: true,
  sessionId: true,
  total: true,
} satisfies Prisma.DiceRollLogSelect;

const sessionContextSelect = {
  id: true,
  references: {
    orderBy: { createdAt: "asc" as const },
    select: {
      createdAt: true,
      entity: { select: entitySummarySelect },
      id: true,
      note: true,
      sceneId: true,
      sessionId: true,
      updatedAt: true,
    },
  },
  scheduledAt: true,
  scenes: {
    orderBy: { sortOrder: "asc" as const },
    select: {
      id: true,
      status: true,
      title: true,
    },
    take: 1,
    where: {
      isActive: true,
    },
  },
  scratchpad: true,
  status: true,
  title: true,
} satisfies Prisma.CampaignSessionSelect;

const campaignSessionSummarySelect = {
  _count: {
    select: {
      diceRolls: true,
      encounters: true,
      scenes: true,
    },
  },
  campaignId: true,
  createdAt: true,
  id: true,
  scenes: {
    select: {
      id: true,
    },
    take: 1,
    where: {
      isActive: true,
    },
  },
  scheduledAt: true,
  sessionNumber: true,
  status: true,
  summary: true,
  title: true,
  updatedAt: true,
} satisfies Prisma.CampaignSessionSelect;

const campaignSessionDetailSelect = {
  ...campaignSessionSummarySelect,
  diceRolls: {
    orderBy: {
      createdAt: "desc",
    },
    select: diceRollSelect,
    take: 12,
  },
  encounters: {
    orderBy: {
      updatedAt: "desc",
    },
    select: encounterSummarySelect,
  },
  references: {
    orderBy: {
      createdAt: "asc",
    },
    select: sessionReferenceSelect,
  },
  scenes: {
    orderBy: {
      sortOrder: "asc",
    },
    select: sessionSceneSelect,
  },
  scratchpad: true,
  sections: {
    orderBy: {
      sortOrder: "asc",
    },
    select: sessionSectionSelect,
  },
} satisfies Prisma.CampaignSessionSelect;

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

async function requireCampaignPrepPermission(
  input: {
    campaignId: string;
    userId: string;
  },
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

  if (!canPrepCampaign(role)) {
    throw new Error("Not authorized to prep this campaign.");
  }
}

async function requireSessionForCampaign(
  input: {
    campaignId: string;
    sessionId: string;
  },
  prisma: PrismaExecutor,
) {
  const session = await prisma.campaignSession.findFirst({
    select: {
      id: true,
    },
    where: {
      campaignId: input.campaignId,
      id: input.sessionId,
    },
  });

  if (!session) {
    throw new Error("Campaign session not found.");
  }

  return session;
}

async function requireSceneForCampaign(
  input: {
    campaignId: string;
    sceneId: string;
    sessionId?: string | null | undefined;
  },
  prisma: PrismaExecutor,
) {
  const scene = await prisma.sessionScene.findFirst({
    select: {
      id: true,
      sessionId: true,
      summary: true,
      title: true,
    },
    where: {
      id: input.sceneId,
      ...(input.sessionId ? { sessionId: input.sessionId } : {}),
      session: {
        campaignId: input.campaignId,
      },
    },
  });

  if (!scene) {
    throw new Error("Session scene not found.");
  }

  return scene;
}

async function requireEncounterForCampaign(
  input: {
    campaignId: string;
    encounterId: string;
  },
  prisma: PrismaExecutor,
) {
  const encounter = await prisma.encounter.findFirst({
    select: {
      activeCombatantId: true,
      id: true,
    },
    where: {
      campaignId: input.campaignId,
      id: input.encounterId,
    },
  });

  if (!encounter) {
    throw new Error("Encounter not found.");
  }

  return encounter;
}

async function requireEncounterWithActiveCombatant(
  input: {
    campaignId: string;
    encounterId: string;
  },
  prisma: PrismaExecutor,
) {
  const encounter = await prisma.encounter.findFirst({
    select: {
      activeCombatantId: true,
      currentRound: true,
      id: true,
    },
    where: {
      campaignId: input.campaignId,
      id: input.encounterId,
    },
  });

  if (!encounter) {
    throw new Error("Encounter not found.");
  }

  return encounter;
}

async function touchCampaignSession(sessionId: string, userId: string, prisma: PrismaExecutor) {
  await prisma.campaignSession.update({
    data: {
      updatedByUserId: userId,
    },
    where: {
      id: sessionId,
    },
  });
}

async function touchEncounter(encounterId: string, prisma: PrismaExecutor) {
  await prisma.encounter.update({
    data: {
      updatedAt: new Date(),
    },
    where: {
      id: encounterId,
    },
  });
}

function compareEncounterOrder(
  a: { initiative: number | null; sortOrder: number },
  b: { initiative: number | null; sortOrder: number },
) {
  const aInitiative = a.initiative ?? Number.NEGATIVE_INFINITY;
  const bInitiative = b.initiative ?? Number.NEGATIVE_INFINITY;

  if (aInitiative !== bInitiative) {
    return bInitiative - aInitiative;
  }

  return a.sortOrder - b.sortOrder;
}

function readCombatDefaultsFromFields(fields: Array<{ key: string; value: string }>) {
  const fieldMap = new Map(fields.map((field) => [field.key, field.value]));
  const dexScore = readInteger(fieldMap.get("dex"));
  const initiativeModifier = readInteger(fieldMap.get("initiativeModifier"))
    ?? (dexScore != null ? Math.floor((dexScore - 10) / 2) : null);

  return {
    armorClass: readInteger(fieldMap.get("armorClass")),
    hp: readInteger(fieldMap.get("currentHp")),
    initiativeModifier,
    maxHp: readInteger(fieldMap.get("maxHp")),
  };
}

async function ensureEntityCombatReady(
  input: {
    armorClass?: number | null | undefined;
    entityId: string;
    hp?: number | null | undefined;
    initiativeModifier?: number | null | undefined;
    maxHp?: number | null | undefined;
  },
  prisma: PrismaExecutor,
) {
  const fields = [
    { key: "combatReady", label: "Combat-ready", value: "true" },
    ...(input.hp != null ? [{ key: "currentHp", label: "Current HP", value: String(input.hp) }] : []),
    ...(input.maxHp != null ? [{ key: "maxHp", label: "Max HP", value: String(input.maxHp) }] : []),
    ...(input.armorClass != null ? [{ key: "armorClass", label: "AC", value: String(input.armorClass) }] : []),
    ...(input.initiativeModifier != null
      ? [{ key: "initiativeModifier", label: "Initiative", value: String(input.initiativeModifier) }]
      : []),
  ];

  for (const field of fields) {
    await prisma.entityField.upsert({
      create: {
        entityId: input.entityId,
        key: field.key,
        label: field.label,
        value: field.value,
      },
      update: {
        value: field.value,
      },
      where: {
        entityId_key: {
          entityId: input.entityId,
          key: field.key,
        },
      },
    });
  }
}

function readInteger(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const parsed = Number.parseInt(value, 10);

  return Number.isFinite(parsed) ? parsed : null;
}

function rollD20() {
  return Math.floor(Math.random() * 20) + 1;
}

function readInitiativeModifier(input: {
  entity?: { fields: Array<{ key: string; value: string }> } | null | undefined;
  initiativeModifier: number | null;
}) {
  if (input.initiativeModifier != null) {
    return input.initiativeModifier;
  }

  if (!input.entity) {
    return 0;
  }

  return readCombatDefaultsFromFields(input.entity.fields).initiativeModifier ?? 0;
}

function readConditionList(value: string) {
  return value
    .split(",")
    .map((condition) => condition.trim())
    .filter(Boolean);
}

function compareEncounterCombatants(a: EncounterCombatantSummary, b: EncounterCombatantSummary) {
  return compareEncounterOrder(a, b);
}

function isCombatReadyCharacter(entity: {
  fields: Array<{ key: string; value: string }>;
  type: { key: string };
}) {
  return (
    entity.type.key === "character" &&
    entity.fields.some(
      (field) => field.key === "combatReady" && field.value.trim().toLowerCase() === "true",
    )
  );
}

function buildEntityListWhere(input: {
  campaignId: string;
  prepStatus?: string;
  query?: string;
  relevantNextSession?: boolean;
  tag?: string;
  tags?: string[];
  typeKey?: EntityTypeKey;
  unresolvedOnly?: boolean;
}): Prisma.EntityWhereInput {
  const query = input.query?.trim();
  const tagLookupKey = input.tag ? normalizeEntityLookupKey(input.tag) : "";
  const filters: Prisma.EntityWhereInput[] = [];

  // Multi-tag filter (AND: entity must have ALL specified tags)
  if (input.tags && input.tags.length > 0) {
    for (const tag of input.tags) {
      const key = normalizeEntityLookupKey(tag);
      if (key) {
        filters.push({
          taggings: {
            some: {
              tag: { lookupKey: key },
            },
          },
        });
      }
    }
  } else if (tagLookupKey) {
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

function mapSessionContext(session: {
  id: string;
  references: SessionReferenceRecord[];
  scheduledAt: Date | null;
  scenes: Array<{
    id: string;
    status: string;
    title: string;
  }>;
  scratchpad: string;
  status: string;
  title: string;
}): SessionContextSummary {
  const activeScene = session.scenes[0];

  return {
    activeScene: activeScene
      ? {
          id: activeScene.id,
          status: activeScene.status,
          title: activeScene.title,
        }
      : null,
    id: session.id,
    references: session.references.map(mapSessionReference),
    scheduledAt: session.scheduledAt,
    scratchpad: session.scratchpad,
    status: session.status,
    title: session.title,
  };
}

function mapCampaignSessionSummary(session: CampaignSessionSummaryRecord): CampaignSessionSummary {
  return {
    activeSceneId: session.scenes[0]?.id ?? null,
    campaignId: session.campaignId,
    createdAt: session.createdAt,
    diceRollCount: session._count.diceRolls,
    encounterCount: session._count.encounters,
    id: session.id,
    sceneCount: session._count.scenes,
    scheduledAt: session.scheduledAt,
    sessionNumber: session.sessionNumber ?? null,
    status: session.status,
    summary: session.summary,
    title: session.title,
    updatedAt: session.updatedAt,
  };
}

function mapCampaignSessionDetail(session: CampaignSessionDetailRecord): CampaignSessionDetail {
  return {
    ...mapCampaignSessionSummary(session),
    diceRolls: session.diceRolls.map(mapDiceRoll),
    encounters: session.encounters.map(mapEncounterSummary),
    references: session.references.map(mapSessionReference),
    scenes: session.scenes.map(mapSessionScene),
    scratchpad: session.scratchpad,
    sections: session.sections,
  };
}

function mapSessionScene(scene: SessionSceneRecord): SessionSceneSummary {
  return {
    boxedText: scene.boxedText,
    createdAt: scene.createdAt,
    encounter: scene.encounter
      ? {
          combatantCount: scene.encounter._count.combatants,
          currentRound: scene.encounter.currentRound,
          id: scene.encounter.id,
          isTemplate: scene.encounter.isTemplate,
          title: scene.encounter.title,
        }
      : null,
    gmNotes: scene.gmNotes,
    id: scene.id,
    isActive: scene.isActive,
    references: scene.references.map(mapSessionReference),
    sections: scene.sections,
    sessionId: scene.sessionId,
    sortOrder: scene.sortOrder,
    status: scene.status,
    summary: scene.summary,
    title: scene.title,
    updatedAt: scene.updatedAt,
  };
}

function mapSessionReference(reference: SessionReferenceRecord): SessionReferenceSummary {
  return {
    createdAt: reference.createdAt,
    entity: mapEntitySummary(reference.entity),
    id: reference.id,
    note: reference.note,
    sceneId: reference.sceneId,
    sessionId: reference.sessionId,
    updatedAt: reference.updatedAt,
  };
}

function mapEncounterSummary(encounter: EncounterSummaryRecord): EncounterSummary {
  return {
    campaignId: encounter.campaignId,
    combatantCount: encounter._count.combatants,
    createdAt: encounter.createdAt,
    currentRound: encounter.currentRound,
    id: encounter.id,
    isTemplate: encounter.isTemplate,
    sceneId: encounter.sceneId,
    sessionId: encounter.sessionId,
    sourceTemplateId: encounter.sourceTemplateId,
    summary: encounter.summary,
    title: encounter.title,
    updatedAt: encounter.updatedAt,
  };
}

function mapEncounterDetail(encounter: EncounterDetailRecord): EncounterDetail {
  return {
    ...mapEncounterSummary(encounter),
    activeCombatantId: encounter.activeCombatantId,
    combatants: encounter.combatants.map(mapEncounterCombatant).toSorted(compareEncounterCombatants),
    prepNotes: encounter.prepNotes,
  };
}

function mapEncounterCombatant(combatant: EncounterCombatantRecord): EncounterCombatantSummary {
  return {
    armorClass: combatant.armorClass,
    conditions: combatant.conditions,
    createdAt: combatant.createdAt,
    encounterId: combatant.encounterId,
    entity: combatant.entity ? mapEntitySummary(combatant.entity) : null,
    entityId: combatant.entityId,
    faction: combatant.faction,
    hp: combatant.hp,
    id: combatant.id,
    initiative: combatant.initiative,
    initiativeModifier: combatant.initiativeModifier,
    isDead: combatant.isDead,
    isDefeated: combatant.isDefeated,
    isHidden: combatant.isHidden,
    label: combatant.label,
    maxHp: combatant.maxHp,
    notes: combatant.notes,
    sortOrder: combatant.sortOrder,
    updatedAt: combatant.updatedAt,
  };
}

function mapDiceRoll(roll: DiceRollRecord): DiceRollSummary {
  return {
    breakdown: roll.breakdown,
    createdAt: roll.createdAt,
    id: roll.id,
    label: roll.label,
    notation: roll.notation,
    rolledByUserId: roll.rolledByUserId,
    sessionId: roll.sessionId,
    total: roll.total,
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

type CampaignSessionSummaryRecord = {
  _count: {
    diceRolls: number;
    encounters: number;
    scenes: number;
  };
  campaignId: string;
  createdAt: Date;
  id: string;
  scenes: { id: string }[];
  scheduledAt: Date | null;
  sessionNumber: number | null;
  status: string;
  summary: string;
  title: string;
  updatedAt: Date;
};

type SessionSectionRecord = {
  content: string;
  id: string;
  isDefault: boolean;
  key: string;
  sortOrder: number;
  title: string;
};

type SceneSectionRecord = {
  content: string;
  id: string;
  isDefault: boolean;
  key: string;
  sortOrder: number;
  title: string;
};

type CampaignSessionDetailRecord = Omit<CampaignSessionSummaryRecord, "scenes"> & {
  diceRolls: DiceRollRecord[];
  encounters: EncounterSummaryRecord[];
  references: SessionReferenceRecord[];
  scenes: SessionSceneRecord[];
  scratchpad: string;
  sections: SessionSectionRecord[];
};

type SessionSceneRecord = {
  boxedText: string;
  createdAt: Date;
  encounter: {
    _count: {
      combatants: number;
    };
    currentRound: number;
    id: string;
    isTemplate: boolean;
    title: string;
  } | null;
  gmNotes: string;
  id: string;
  isActive: boolean;
  references: SessionReferenceRecord[];
  sections: SceneSectionRecord[];
  sessionId: string;
  sortOrder: number;
  status: string;
  summary: string;
  title: string;
  updatedAt: Date;
};

type SessionReferenceRecord = {
  createdAt: Date;
  entity: EntitySummaryRecord;
  id: string;
  note: string;
  sceneId: string | null;
  sessionId: string;
  updatedAt: Date;
};

type EncounterSummaryRecord = {
  _count: {
    combatants: number;
  };
  campaignId: string;
  createdAt: Date;
  currentRound: number;
  id: string;
  isTemplate: boolean;
  sceneId: string | null;
  sessionId: string | null;
  sourceTemplateId: string | null;
  summary: string;
  title: string;
  updatedAt: Date;
};

type EncounterCombatantRecord = {
  armorClass: number | null;
  conditions: string;
  createdAt: Date;
  encounterId: string;
  entity: EntitySummaryRecord | null;
  entityId: string | null;
  faction: string;
  hp: number | null;
  id: string;
  initiative: number | null;
  initiativeModifier: number | null;
  isDead: boolean;
  isDefeated: boolean;
  isHidden: boolean;
  label: string;
  maxHp: number | null;
  notes: string;
  sortOrder: number;
  updatedAt: Date;
};

type EncounterDetailRecord = EncounterSummaryRecord & {
  activeCombatantId: string | null;
  combatants: EncounterCombatantRecord[];
  prepNotes: string;
};

type DiceRollRecord = {
  breakdown: string;
  createdAt: Date;
  id: string;
  label: string;
  notation: string;
  rolledByUserId: string | null;
  sessionId: string | null;
  total: number;
};

type EntityFieldRecord = {
  key: string;
  label: string;
  sortOrder: number;
  value: string;
};
