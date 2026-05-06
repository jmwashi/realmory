import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  createWorkspaceWithCampaign,
  getCampaignForUser,
  getPrismaClient,
  listCampaignsForUser,
  resetPrismaClientForTests,
  type RealmoryPrismaClient,
} from ".";

const describeWithDatabase = process.env.DATABASE_URL ? describe : describe.skip;

describeWithDatabase("campaign repositories", () => {
  let prisma: RealmoryPrismaClient;

  beforeAll(() => {
    prisma = getPrismaClient();
  });

  beforeEach(async () => {
    await prisma.campaignMember.deleteMany();
    await prisma.campaign.deleteMany();
    await prisma.workspaceMember.deleteMany();
    await prisma.workspace.deleteMany();
    await prisma.account.deleteMany();
    await prisma.session.deleteMany();
    await prisma.verification.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    resetPrismaClientForTests();
  });

  it("creates a workspace, campaign, and owner memberships transactionally", async () => {
    const user = await createUser("founder@example.test");

    const created = await createWorkspaceWithCampaign({
      campaignName: "Harbor of Ash",
      ownerUserId: user.id,
      workspaceName: "Founder's Table",
    });

    expect(created.workspace.name).toBe("Founder's Table");
    expect(created.campaign.workspaceId).toBe(created.workspace.id);

    await expect(prisma.workspaceMember.count()).resolves.toBe(1);
    await expect(prisma.campaignMember.count()).resolves.toBe(1);
  });

  it("lists only campaigns where the user has membership", async () => {
    const owner = await createUser("owner@example.test");
    const outsider = await createUser("outsider@example.test");

    await createWorkspaceWithCampaign({
      campaignName: "Moon Gate",
      ownerUserId: owner.id,
      workspaceName: "Owner Table",
    });

    await expect(listCampaignsForUser(owner.id)).resolves.toHaveLength(1);
    await expect(listCampaignsForUser(outsider.id)).resolves.toHaveLength(0);
  });

  it("returns null when a user is not a campaign member", async () => {
    const owner = await createUser("gm@example.test");
    const outsider = await createUser("guest@example.test");

    const { campaign } = await createWorkspaceWithCampaign({
      campaignName: "Blackwater Quay",
      ownerUserId: owner.id,
      workspaceName: "Private Table",
    });

    await expect(
      getCampaignForUser({
        campaignId: campaign.id,
        userId: outsider.id,
      }),
    ).resolves.toBeNull();
  });

  async function createUser(email: string) {
    return prisma.user.create({
      data: {
        email,
        emailVerified: true,
        name: email.split("@")[0] ?? "user",
        updatedAt: new Date(),
      },
    });
  }
});
