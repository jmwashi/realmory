import { PrismaPg } from "@prisma/adapter-pg";
import { createCampaignInputSchema, createWorkspaceInputSchema } from "@realmory/domain";

import { PrismaClient, type MembershipRole } from "./generated/prisma/client";

export type DatabaseConfig = {
  poolSize: number;
  url: string;
};

export type RealmoryPrismaClient = PrismaClient;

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

const globalForPrisma = globalThis as unknown as {
  realmoryPrisma: PrismaClient | undefined;
};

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
