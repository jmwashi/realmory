import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  archiveEntityForUser,
  createEntityForUser,
  createWorkspaceWithCampaign,
  getEntityBacklinks,
  getEntityForUser,
  getCampaignForUser,
  getPrismaClient,
  getUnresolvedEntityLinks,
  listEntitiesForUser,
  listEntityTypesForCampaign,
  listCampaignsForUser,
  resetPrismaClientForTests,
  searchEntitiesForUser,
  updateEntityForUser,
  type RealmoryPrismaClient,
} from ".";

const describeWithDatabase = process.env.DATABASE_URL ? describe : describe.skip;

describeWithDatabase("campaign repositories", () => {
  let prisma: RealmoryPrismaClient;

  beforeAll(() => {
    prisma = getPrismaClient();
  });

  beforeEach(async () => {
    await prisma.entityLink.deleteMany();
    await prisma.entityTagging.deleteMany();
    await prisma.entityTag.deleteMany();
    await prisma.entityAlias.deleteMany();
    await prisma.entityField.deleteMany();
    await prisma.entity.deleteMany();
    await prisma.entityType.deleteMany();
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

  it("creates the core entity type set for new campaigns", async () => {
    const user = await createUser("types@example.test");
    const { campaign } = await createWorkspaceWithCampaign({
      campaignName: "Lantern Road",
      ownerUserId: user.id,
      workspaceName: "Type Table",
    });

    const types = await listEntityTypesForCampaign({
      campaignId: campaign.id,
      userId: user.id,
    });

    expect(types.map((type) => type.key)).toEqual([
      "character",
      "location",
      "faction",
      "item",
      "lore",
      "document",
      "rule",
      "note",
    ]);
    expect(types.find((type) => type.key === "character")?.fields).toContainEqual({
      key: "role",
      label: "Role",
    });
  });

  it("creates, updates, searches, and archives campaign entities", async () => {
    const owner = await createUser("entity-owner@example.test");
    const { campaign } = await createWorkspaceWithCampaign({
      campaignName: "Silver Archive",
      ownerUserId: owner.id,
      workspaceName: "Entity Table",
    });

    const created = await createEntityForUser({
      aliases: ["The Archivist"],
      campaignId: campaign.id,
      fields: [{ key: "role", value: "Keeper of forbidden ledgers" }],
      summary: "Keeps the keys to [[Vault Nine]].",
      tags: ["NPC", "Mystery"],
      title: "Maribel Ash",
      typeKey: "character",
      userId: owner.id,
    });

    expect(created?.aliases).toEqual(["The Archivist"]);
    expect(created?.tags).toEqual(["Mystery", "NPC"]);
    expect(created?.fields).toContainEqual({
      key: "role",
      label: "Role",
      sortOrder: 0,
      value: "Keeper of forbidden ledgers",
    });

    await expect(
      searchEntitiesForUser({
        campaignId: campaign.id,
        query: "archivist",
        userId: owner.id,
      }),
    ).resolves.toHaveLength(1);

    const updated = await updateEntityForUser({
      aliases: ["The Keywarden"],
      campaignId: campaign.id,
      entityId: created?.id ?? "",
      fields: [{ key: "role", value: "Reluctant ally" }],
      summary: "Now trusts the party.",
      tags: ["Ally"],
      title: "Maribel Ash",
      typeKey: "character",
      userId: owner.id,
    });

    expect(updated?.aliases).toEqual(["The Keywarden"]);
    expect(updated?.tags).toEqual(["Ally"]);

    await expect(
      archiveEntityForUser({
        campaignId: campaign.id,
        entityId: created?.id ?? "",
        userId: owner.id,
      }),
    ).resolves.toBe(true);
    await expect(
      listEntitiesForUser({
        campaignId: campaign.id,
        userId: owner.id,
      }),
    ).resolves.toHaveLength(0);
  });

  it("keeps entities isolated by campaign membership and private from players", async () => {
    const owner = await createUser("private-owner@example.test");
    const player = await createUser("player@example.test");
    const outsider = await createUser("entity-outsider@example.test");
    const { campaign } = await createWorkspaceWithCampaign({
      campaignName: "Hidden Vale",
      ownerUserId: owner.id,
      workspaceName: "Private Entity Table",
    });

    await prisma.campaignMember.create({
      data: {
        campaignId: campaign.id,
        role: "PLAYER",
        userId: player.id,
      },
    });

    const entity = await createEntityForUser({
      campaignId: campaign.id,
      title: "Secret Shrine",
      typeKey: "location",
      userId: owner.id,
    });

    await expect(
      getEntityForUser({
        campaignId: campaign.id,
        entityId: entity?.id ?? "",
        userId: outsider.id,
      }),
    ).rejects.toThrow("Not authorized");
    await expect(
      listEntitiesForUser({
        campaignId: campaign.id,
        userId: player.id,
      }),
    ).rejects.toThrow("Not authorized");
  });

  it("tracks resolved backlinks and unresolved wiki links", async () => {
    const owner = await createUser("links@example.test");
    const { campaign } = await createWorkspaceWithCampaign({
      campaignName: "Brass Harbor",
      ownerUserId: owner.id,
      workspaceName: "Link Table",
    });

    const gate = await createEntityForUser({
      campaignId: campaign.id,
      summary: "A guarded old gate.",
      title: "Brass Gate",
      typeKey: "location",
      userId: owner.id,
    });
    const captain = await createEntityForUser({
      campaignId: campaign.id,
      dmNotes: "She owes a favor to [[Missing Relic|the relic]].",
      summary: "Meet her at [[Brass Gate]].",
      title: "Captain Vale",
      typeKey: "character",
      userId: owner.id,
    });

    const backlinks = await getEntityBacklinks({
      campaignId: campaign.id,
      entityId: gate?.id ?? "",
      userId: owner.id,
    });
    expect(backlinks).toMatchObject([
      {
        sourceEntityId: captain?.id,
        sourceEntityTitle: "Captain Vale",
        targetEntityId: gate?.id,
        targetEntityTitle: "Brass Gate",
      },
    ]);

    const unresolved = await getUnresolvedEntityLinks({
      campaignId: campaign.id,
      sourceEntityId: captain?.id ?? "",
      userId: owner.id,
    });
    expect(unresolved).toMatchObject([
      {
        label: "the relic",
        sourceFieldKey: "dmNotes",
        targetText: "Missing Relic",
      },
    ]);

    const relic = await createEntityForUser({
      aliases: ["Missing Relic"],
      campaignId: campaign.id,
      title: "Relic of Tides",
      typeKey: "item",
      userId: owner.id,
    });

    await expect(
      getUnresolvedEntityLinks({
        campaignId: campaign.id,
        sourceEntityId: captain?.id ?? "",
        userId: owner.id,
      }),
    ).resolves.toHaveLength(0);

    const relicBacklinks = await getEntityBacklinks({
      campaignId: campaign.id,
      entityId: relic?.id ?? "",
      userId: owner.id,
    });
    expect(relicBacklinks).toHaveLength(1);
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
