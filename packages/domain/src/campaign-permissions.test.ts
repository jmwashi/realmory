import { describe, expect, it } from "vitest";

import {
  campaignRoleToDatabaseRole,
  canCreateCampaignInWorkspace,
  canEditCampaignEntities,
  canManageWorkspace,
  canPrepCampaign,
  canPublishReveal,
  canViewCampaignEntities,
  coreEntityTypeDefinitions,
  createCampaignSessionInputSchema,
  createDiceRollLogInputSchema,
  addEncounterCombatantInputSchema,
  attachEncounterToSceneInputSchema,
  createEncounterInputSchema,
  quickCreateEncounterCombatantInputSchema,
  createEncounterRosterEntryInputSchema,
  createCampaignInputSchema,
  createEntityInputSchema,
  createSessionSceneInputSchema,
  databaseRoleToCampaignRole,
  diceNotationSchema,
  normalizeEntityFieldValue,
  normalizeEntityLookupKey,
  parseWikiLinks,
  roleCan,
  updateSessionScratchpadInputSchema,
  validateEntityFieldDefinitions,
} from ".";

describe("campaign role permissions", () => {
  it("allows owners to manage campaigns", () => {
    expect(roleCan("owner", "campaign:manage")).toBe(true);
  });

  it("allows co-DMs to publish player-safe reveals", () => {
    expect(canPublishReveal("co-dm")).toBe(true);
  });

  it("keeps players out of private prep permissions", () => {
    expect(roleCan("player", "campaign:prep")).toBe(false);
    expect(canPrepCampaign("player")).toBe(false);
    expect(canViewCampaignEntities("player")).toBe(false);
    expect(canEditCampaignEntities("player")).toBe(false);
    expect(canPublishReveal("player")).toBe(false);
  });

  it("allows owners and co-DMs to use the session cockpit", () => {
    expect(canPrepCampaign("owner")).toBe(true);
    expect(canPrepCampaign("co-dm")).toBe(true);
  });

  it("allows owners and co-DMs to use private campaign entities", () => {
    expect(canViewCampaignEntities("owner")).toBe(true);
    expect(canEditCampaignEntities("owner")).toBe(true);
    expect(canViewCampaignEntities("co-dm")).toBe(true);
    expect(canEditCampaignEntities("co-dm")).toBe(true);
  });

  it("maps database roles at the domain boundary", () => {
    expect(campaignRoleToDatabaseRole("owner")).toBe("OWNER");
    expect(campaignRoleToDatabaseRole("co-dm")).toBe("CO_DM");
    expect(databaseRoleToCampaignRole("PLAYER")).toBe("player");
  });

  it("keeps workspace management owner-only", () => {
    expect(canManageWorkspace("owner")).toBe(true);
    expect(canManageWorkspace("co-dm")).toBe(false);
    expect(canManageWorkspace("player")).toBe(false);
  });

  it("allows owners and co-DMs to create campaigns", () => {
    expect(canCreateCampaignInWorkspace("owner")).toBe(true);
    expect(canCreateCampaignInWorkspace("co-dm")).toBe(true);
    expect(canCreateCampaignInWorkspace("player")).toBe(false);
  });

  it("validates campaign creation inputs", () => {
    expect(
      createCampaignInputSchema.parse({
        name: "Harbor of Ash",
        workspaceId: "2f6eb2f6-534d-49f7-821e-780d838ad4d2",
      }),
    ).toMatchObject({
      name: "Harbor of Ash",
      systemKey: "system-agnostic",
    });
  });

  it("normalizes entity lookup keys for deterministic matching", () => {
    expect(normalizeEntityLookupKey("  The   Brass  Gate ")).toBe("the brass gate");
  });

  it("parses wiki links with optional labels", () => {
    expect(parseWikiLinks("Meet [[Captain Vale]] at [[Brass Gate|the gate]].")).toEqual([
      {
        lookupKey: "captain vale",
        raw: "[[Captain Vale]]",
        target: "Captain Vale",
      },
      {
        label: "the gate",
        lookupKey: "brass gate",
        raw: "[[Brass Gate|the gate]]",
        target: "Brass Gate",
      },
    ]);
  });

  it("validates entity inputs and rejects duplicate aliases", () => {
    expect(
      createEntityInputSchema.parse({
        aliases: ["The Sage"],
        campaignId: "2f6eb2f6-534d-49f7-821e-780d838ad4d2",
        fields: [{ key: "role", value: "Oracle" }],
        tags: ["npc", "seer"],
        title: "Maribel Ash",
        typeKey: "character",
      }),
    ).toMatchObject({
      summary: "",
      typeKey: "character",
    });

    expect(() =>
      createEntityInputSchema.parse({
        aliases: ["The Sage", "the  sage"],
        campaignId: "2f6eb2f6-534d-49f7-821e-780d838ad4d2",
        title: "Maribel Ash",
        typeKey: "character",
      }),
    ).toThrow();
  });

  it("rejects aliases that duplicate the entity title", () => {
    expect(() =>
      createEntityInputSchema.parse({
        aliases: ["maribel  ash"],
        campaignId: "2f6eb2f6-534d-49f7-821e-780d838ad4d2",
        title: "Maribel Ash",
        typeKey: "character",
      }),
    ).toThrow();
  });

  it("validates operational field definitions", () => {
    expect(
      validateEntityFieldDefinitions([
        {
          group: "combat",
          key: "currentHp",
          kind: "counter",
          label: "Current HP",
          min: 0,
          sortOrder: 0,
        },
        {
          group: "combat",
          key: "conditions",
          kind: "multiselect",
          label: "Conditions",
          options: [
            { label: "Poisoned", value: "poisoned" },
            { label: "Prone", value: "prone" },
          ],
          sortOrder: 1,
        },
      ]),
    ).toHaveLength(2);

    expect(() =>
      validateEntityFieldDefinitions([
        {
          group: "combat",
          key: "conditions",
          kind: "multiselect",
          label: "Conditions",
          sortOrder: 1,
        },
      ]),
    ).toThrow();
  });

  it("ships complete D&D/fantasy-d20 operational defaults", () => {
    for (const definition of coreEntityTypeDefinitions) {
      expect(() => validateEntityFieldDefinitions(definition.fields)).not.toThrow();
    }

    const character = coreEntityTypeDefinitions.find(
      (definition) => definition.key === "character",
    );
    const location = coreEntityTypeDefinitions.find((definition) => definition.key === "location");
    const faction = coreEntityTypeDefinitions.find((definition) => definition.key === "faction");
    const item = coreEntityTypeDefinitions.find((definition) => definition.key === "item");
    const rule = coreEntityTypeDefinitions.find((definition) => definition.key === "rule");

    expect(character?.fields.map((field) => field.key)).toEqual(
      expect.arrayContaining([
        "species",
        "occupation",
        "appearance",
        "personality",
        "backstory",
        "currentHp",
        "maxHp",
        "armorClass",
        "conditions",
        "tactics",
        "secrets",
        "hooks",
      ]),
    );
    expect(location?.fields.map((field) => field.key)).toEqual(
      expect.arrayContaining([
        "description",
        "history",
        "hazards",
        "encounters",
        "treasure",
        "clues",
      ]),
    );
    expect(faction?.fields.map((field) => field.key)).toEqual(
      expect.arrayContaining([
        "description",
        "goals",
        "leader",
        "influence",
        "currentMoves",
        "clock",
        "secrets",
      ]),
    );
    expect(item?.fields.map((field) => field.key)).toEqual(
      expect.arrayContaining(["owner", "rarity", "value", "charges", "attunement", "curseSecret"]),
    );
    expect(rule?.fields.map((field) => field.key)).toEqual(
      expect.arrayContaining(["trigger", "ruling", "source", "tableSummary"]),
    );
  });

  it("normalizes portable operational field values", () => {
    const character = coreEntityTypeDefinitions.find(
      (definition) => definition.key === "character",
    );
    const currentHp = character?.fields.find((field) => field.key === "currentHp");
    const conditions = character?.fields.find((field) => field.key === "conditions");
    const location = character?.fields.find((field) => field.key === "location");

    expect(currentHp ? normalizeEntityFieldValue(currentHp, "-4") : "").toBe("0");
    expect(
      conditions ? normalizeEntityFieldValue(conditions, "Poisoned, prone, Poisoned") : "",
    ).toBe("poisoned\nprone");
    expect(location ? normalizeEntityFieldValue(location, "Brass Gate") : "").toBe(
      "[[Brass Gate]]",
    );
  });

  it("validates session cockpit inputs", () => {
    const campaignId = "2f6eb2f6-534d-49f7-821e-780d838ad4d2";
    const sessionId = "7ebf8d4e-e71b-43a5-b9fd-e064b1c93c5f";
    const sceneId = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";
    const entityId = "8a0b786a-6f77-47fd-829d-15f3ec90ca13";

    expect(
      createCampaignSessionInputSchema.parse({
        campaignId,
        title: "Session 12",
      }),
    ).toMatchObject({
      summary: "",
      title: "Session 12",
    });
    expect(
      createSessionSceneInputSchema.parse({
        campaignId,
        sessionId,
        title: "The Ash Gate",
      }),
    ).toMatchObject({
      status: "planned",
      title: "The Ash Gate",
    });
    expect(
      createEncounterRosterEntryInputSchema.parse({
        campaignId,
        entityId,
        initiative: 17,
        label: "Ash Knight",
        sessionId,
      }),
    ).toMatchObject({
      isHidden: false,
      label: "Ash Knight",
    });
    expect(
      createEncounterInputSchema.parse({
        campaignId,
        title: "Ash Gate Ambush",
      }),
    ).toMatchObject({
      prepNotes: "",
      status: "draft",
      title: "Ash Gate Ambush",
    });
    expect(
      attachEncounterToSceneInputSchema.parse({
        campaignId,
        sceneId,
        sessionId,
        title: "Ash Gate Ambush",
      }),
    ).toMatchObject({
      sceneId,
      sessionId,
      title: "Ash Gate Ambush",
    });
    expect(
      addEncounterCombatantInputSchema.parse({
        campaignId,
        encounterId: entityId,
        entityId,
        runId: sessionId,
      }),
    ).toMatchObject({
      faction: "hostile",
      makeCombatReady: false,
    });
    expect(
      quickCreateEncounterCombatantInputSchema.parse({
        campaignId,
        encounterId: entityId,
        runId: sessionId,
        title: "Ash Wolf",
      }),
    ).toMatchObject({
      role: "monster",
      title: "Ash Wolf",
    });
    expect(
      updateSessionScratchpadInputSchema.parse({
        campaignId,
        scratchpad: "Party spent too long arguing with the door.",
        sessionId,
      }),
    ).toMatchObject({
      scratchpad: "Party spent too long arguing with the door.",
    });
    expect(
      createDiceRollLogInputSchema.parse({
        breakdown: "1d20: [17] = 17",
        campaignId,
        notation: "1d20+4",
        sessionId,
        total: 21,
      }),
    ).toMatchObject({
      notation: "1d20+4",
      total: 21,
    });
    expect(diceNotationSchema.parse("2d6+3")).toBe("2d6+3");
    expect(diceNotationSchema.parse("round(4d10/3)")).toBe("round(4d10/3)");
    expect(() =>
      createEncounterRosterEntryInputSchema.parse({
        campaignId,
        sessionId,
      }),
    ).toThrow();
    expect(() => diceNotationSchema.parse("1d20\n1d6")).toThrow();
  });
});
