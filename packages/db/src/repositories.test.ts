import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  addSessionReferenceForUser,
  addEncounterCombatantForUser,
  advanceEncounterRunTurnForUser,
  advanceEncounterTurnForUser,
  applyEncounterCombatantHpDeltaForUser,
  attachEncounterToSceneForUser,
  archiveEntityForUser,
  createCampaignSessionForUser,
  createDiceRollLogForUser,
  createEncounterForUser,
  createEncounterRosterEntryForUser,
  createEntityForUser,
  createSessionSceneForUser,
  createWorkspaceWithCampaign,
  getEntityBacklinks,
  getEncounterForUser,
  getEncounterRunForUser,
  getEntityForUser,
  getCampaignSessionForUser,
  getCampaignForUser,
  getPrismaClient,
  getUnresolvedEntityLinks,
  listCampaignSessionsForUser,
  listEntitiesForUser,
  listEntityTypesForCampaign,
  listCampaignsForUser,
  resetPrismaClientForTests,
  searchEntitiesForUser,
  quickCreateEncounterCombatantForUser,
  rollEncounterRunInitiativeForUser,
  saveEncounterRunAsTemplateForUser,
  setActiveEncounterRosterEntryForUser,
  updateSessionScratchpadForUser,
  updateEntityFieldForUser,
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
    await prisma.diceRollLog.deleteMany();
    await prisma.encounterRun.updateMany({ data: { activeCombatantId: null } });
    await prisma.encounterCombatant.deleteMany();
    await prisma.encounterCombatantTemplate.deleteMany();
    await prisma.encounterRun.deleteMany();
    await prisma.encounter.deleteMany();
    await prisma.encounterRosterEntry.deleteMany();
    await prisma.sessionReference.deleteMany();
    await prisma.sessionScene.deleteMany();
    await prisma.campaignSession.deleteMany();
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
    expect(types.find((type) => type.key === "character")?.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          group: "identity",
          key: "role",
          kind: "select",
          label: "Role",
        }),
        expect.objectContaining({
          group: "combat",
          key: "currentHp",
          kind: "counter",
          label: "Current HP",
        }),
      ]),
    );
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
    expect(created?.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: "role",
          label: "Role",
          sortOrder: 0,
          value: "Keeper of forbidden ledgers",
        }),
      ]),
    );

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

  it("preserves numeric status and counter fields as portable values", async () => {
    const owner = await createUser("ops-fields@example.test");
    const { campaign } = await createWorkspaceWithCampaign({
      campaignName: "Operational Fields",
      ownerUserId: owner.id,
      workspaceName: "Ops Table",
    });

    const created = await createEntityForUser({
      campaignId: campaign.id,
      fields: [
        { key: "role", value: "NPC" },
        { key: "currentHp", value: "18" },
        { key: "maxHp", value: "24" },
        { key: "conditions", value: "Poisoned, Prone" },
        { key: "prepStatus", value: "Ready" },
        { key: "relevantNextSession", value: "true" },
      ],
      title: "Ser Kessa Thorn",
      typeKey: "character",
      userId: owner.id,
    });

    expect(created?.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: "role", kind: "select", value: "npc" }),
        expect.objectContaining({ key: "currentHp", kind: "counter", value: "18" }),
        expect.objectContaining({ key: "maxHp", kind: "number", value: "24" }),
        expect.objectContaining({
          key: "conditions",
          kind: "multiselect",
          value: "poisoned\nprone",
        }),
        expect.objectContaining({ key: "prepStatus", kind: "select", value: "ready" }),
        expect.objectContaining({ key: "relevantNextSession", kind: "checkbox", value: "true" }),
      ]),
    );

    const adjusted = await updateEntityFieldForUser({
      campaignId: campaign.id,
      delta: -5,
      entityId: created?.id ?? "",
      fieldKey: "currentHp",
      userId: owner.id,
    });

    expect(adjusted?.fields).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: "currentHp", value: "13" })]),
    );

    await updateEntityFieldForUser({
      campaignId: campaign.id,
      entityId: created?.id ?? "",
      fieldKey: "conditions",
      userId: owner.id,
      value: "prone",
    });

    const updated = await getEntityForUser({
      campaignId: campaign.id,
      entityId: created?.id ?? "",
      userId: owner.id,
    });

    expect(updated?.fields).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: "conditions", value: "prone" })]),
    );
  });

  it("creates portable wiki links for new relation field values", async () => {
    const owner = await createUser("relation-fields@example.test");
    const { campaign } = await createWorkspaceWithCampaign({
      campaignName: "Relation Fields",
      ownerUserId: owner.id,
      workspaceName: "Relation Table",
    });

    const item = await createEntityForUser({
      campaignId: campaign.id,
      fields: [{ key: "owner", value: "Alyra Moss" }],
      title: "Moonlit Compass",
      typeKey: "item",
      userId: owner.id,
    });

    expect(item?.fields).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: "owner", value: "[[Alyra Moss]]" })]),
    );

    const relatedEntities = await listEntitiesForUser({
      campaignId: campaign.id,
      query: "Alyra",
      userId: owner.id,
    });

    expect(relatedEntities.map((entity) => entity.title)).toContain("Alyra Moss");
    expect(relatedEntities.find((entity) => entity.title === "Alyra Moss")?.type.key).toBe(
      "character",
    );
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

  it("persists session cockpit scenes, references, roster state, and dice logs", async () => {
    const owner = await createUser("session-owner@example.test");
    const player = await createUser("session-player@example.test");
    const { campaign } = await createWorkspaceWithCampaign({
      campaignName: "Ash Gate",
      ownerUserId: owner.id,
      workspaceName: "Session Table",
    });

    await prisma.campaignMember.create({
      data: {
        campaignId: campaign.id,
        role: "PLAYER",
        userId: player.id,
      },
    });

    const captain = await createEntityForUser({
      campaignId: campaign.id,
      fields: [
        { key: "role", value: "NPC" },
        { key: "currentHp", value: "18" },
        { key: "maxHp", value: "24" },
        { key: "conditions", value: "poisoned" },
      ],
      title: "Captain Vale",
      typeKey: "character",
      userId: owner.id,
    });

    const createdSession = await createCampaignSessionForUser({
      campaignId: campaign.id,
      summary: "Open the ash gate and survive the ambush.",
      title: "Session 12",
      userId: owner.id,
    });
    expect(createdSession?.scenes.map((scene) => scene.title)).toContain("Opening scene");

    const scene = await createSessionSceneForUser({
      campaignId: campaign.id,
      sessionId: createdSession?.id ?? "",
      status: "active",
      title: "The Ash Gate Opens",
      userId: owner.id,
    });
    expect(scene?.isActive).toBe(true);

    await addSessionReferenceForUser({
      campaignId: campaign.id,
      entityId: captain?.id ?? "",
      sceneId: scene?.id ?? "",
      sessionId: createdSession?.id ?? "",
      userId: owner.id,
    });

    const captainRoster = await createEncounterRosterEntryForUser({
      campaignId: campaign.id,
      entityId: captain?.id ?? "",
      initiative: 18,
      sessionId: createdSession?.id ?? "",
      userId: owner.id,
    });
    const minionRoster = await createEncounterRosterEntryForUser({
      campaignId: campaign.id,
      entityId: captain?.id ?? "",
      initiative: 12,
      label: "Ash Minion",
      sessionId: createdSession?.id ?? "",
      userId: owner.id,
    });

    await setActiveEncounterRosterEntryForUser({
      campaignId: campaign.id,
      rosterEntryId: captainRoster?.id ?? "",
      sessionId: createdSession?.id ?? "",
      userId: owner.id,
    });
    await advanceEncounterTurnForUser({
      campaignId: campaign.id,
      sessionId: createdSession?.id ?? "",
      userId: owner.id,
    });
    await updateSessionScratchpadForUser({
      campaignId: campaign.id,
      scratchpad: "The table suspects the gate is alive.",
      sessionId: createdSession?.id ?? "",
      userId: owner.id,
    });
    await createDiceRollLogForUser({
      breakdown: "1d20+4: [17]+4 = 21",
      campaignId: campaign.id,
      notation: "1d20+4",
      sessionId: createdSession?.id ?? "",
      total: 21,
      userId: owner.id,
    });
    await updateEntityFieldForUser({
      campaignId: campaign.id,
      delta: -5,
      entityId: captain?.id ?? "",
      fieldKey: "currentHp",
      userId: owner.id,
    });

    const detail = await getCampaignSessionForUser({
      campaignId: campaign.id,
      sessionId: createdSession?.id ?? "",
      userId: owner.id,
    });
    expect(detail?.scratchpad).toBe("The table suspects the gate is alive.");
    expect(detail?.diceRolls[0]).toMatchObject({ notation: "1d20+4", total: 21 });
    expect(detail?.activeRosterEntryId).toBe(minionRoster?.id);
    expect(detail?.encounterRoster.map((entry) => entry.label)).toEqual([
      "Captain Vale",
      "Ash Minion",
    ]);
    expect(detail?.scenes.find((item) => item.id === scene?.id)?.references[0]?.entity.title).toBe(
      "Captain Vale",
    );

    const updatedCaptain = await getEntityForUser({
      campaignId: campaign.id,
      entityId: captain?.id ?? "",
      userId: owner.id,
    });
    expect(updatedCaptain?.fields).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: "currentHp", value: "13" })]),
    );
    await expect(
      listCampaignSessionsForUser({
        campaignId: campaign.id,
        userId: owner.id,
      }),
    ).resolves.toHaveLength(1);
    await expect(
      listCampaignSessionsForUser({
        campaignId: campaign.id,
        userId: player.id,
      }),
    ).rejects.toThrow("Not authorized");
  });

  it("creates scene-linked encounter runs with copied combat state and draft combatants", async () => {
    const owner = await createUser("encounter-owner@example.test");
    const { campaign } = await createWorkspaceWithCampaign({
      campaignName: "Bridge Fight",
      ownerUserId: owner.id,
      workspaceName: "Encounter Table",
    });

    const wolf = await createEntityForUser({
      campaignId: campaign.id,
      fields: [
        { key: "role", value: "monster" },
        { key: "combatReady", value: "true" },
        { key: "currentHp", value: "11" },
        { key: "maxHp", value: "11" },
        { key: "armorClass", value: "13" },
        { key: "initiativeModifier", value: "2" },
      ],
      title: "Ash Wolf",
      typeKey: "character",
      userId: owner.id,
    });
    const createdSession = await createCampaignSessionForUser({
      campaignId: campaign.id,
      summary: "Cross the bridge.",
      title: "Session 4",
      userId: owner.id,
    });
    const scene = await createSessionSceneForUser({
      campaignId: campaign.id,
      sceneType: "combat",
      sessionId: createdSession?.id ?? "",
      title: "Bridge Ambush",
      userId: owner.id,
    });
    const encounter = await createEncounterForUser({
      campaignId: campaign.id,
      summary: "Wolves on the bridge.",
      title: "Bridge Ambush",
      userId: owner.id,
    });

    await addEncounterCombatantForUser({
      campaignId: campaign.id,
      encounterId: encounter.id,
      entityId: wolf?.id,
      userId: owner.id,
    });
    const run = await attachEncounterToSceneForUser({
      campaignId: campaign.id,
      encounterId: encounter.id,
      sceneId: scene?.id ?? "",
      sessionId: createdSession?.id ?? "",
      userId: owner.id,
    });

    expect(run?.combatants).toHaveLength(1);
    expect(run?.combatants[0]).toMatchObject({ hp: 11, label: "Ash Wolf", maxHp: 11 });

    await applyEncounterCombatantHpDeltaForUser({
      campaignId: campaign.id,
      combatantId: run?.combatants[0]?.id ?? "",
      delta: -4,
      runId: run?.id ?? "",
      userId: owner.id,
    });
    await quickCreateEncounterCombatantForUser({
      armorClass: 12,
      campaignId: campaign.id,
      encounterId: encounter.id,
      hp: 7,
      maxHp: 7,
      runId: run?.id ?? "",
      title: "Draft Bandit",
      userId: owner.id,
    });
    await rollEncounterRunInitiativeForUser({
      campaignId: campaign.id,
      runId: run?.id ?? "",
      userId: owner.id,
    });
    await advanceEncounterRunTurnForUser({
      campaignId: campaign.id,
      runId: run?.id ?? "",
      userId: owner.id,
    });
    await saveEncounterRunAsTemplateForUser({
      campaignId: campaign.id,
      encounterId: encounter.id,
      runId: run?.id ?? "",
      userId: owner.id,
    });

    const updatedRun = await getEncounterRunForUser({
      campaignId: campaign.id,
      runId: run?.id ?? "",
      userId: owner.id,
    });
    const updatedWolf = await getEntityForUser({
      campaignId: campaign.id,
      entityId: wolf?.id ?? "",
      userId: owner.id,
    });
    const updatedEncounter = await getEncounterForUser({
      campaignId: campaign.id,
      encounterId: encounter.id,
      userId: owner.id,
    });

    expect(updatedRun?.combatants.map((combatant) => combatant.label)).toContain("Draft Bandit");
    expect(updatedRun?.combatants.find((combatant) => combatant.entityId === wolf?.id)?.hp).toBe(7);
    expect(updatedWolf?.fields).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: "currentHp", value: "11" })]),
    );
    expect(updatedEncounter?.templates.length).toBe(2);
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
