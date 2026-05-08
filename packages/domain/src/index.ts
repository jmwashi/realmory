import { z } from "zod";

export const campaignRoles = ["owner", "co-dm", "player"] as const;

export type CampaignRole = (typeof campaignRoles)[number];

export const databaseMembershipRoles = ["OWNER", "CO_DM", "PLAYER"] as const;

export type DatabaseMembershipRole = (typeof databaseMembershipRoles)[number];

export type CampaignPermission =
  | "campaign:manage"
  | "campaign:prep"
  | "entity:edit"
  | "entity:view"
  | "player-portal:view"
  | "reveal:publish";

const permissionsByRole: Record<CampaignRole, ReadonlySet<CampaignPermission>> = {
  owner: new Set([
    "campaign:manage",
    "campaign:prep",
    "entity:edit",
    "entity:view",
    "player-portal:view",
    "reveal:publish",
  ]),
  "co-dm": new Set([
    "campaign:prep",
    "entity:edit",
    "entity:view",
    "player-portal:view",
    "reveal:publish",
  ]),
  player: new Set(["player-portal:view"]),
};

export function roleCan(role: CampaignRole, permission: CampaignPermission) {
  return permissionsByRole[role].has(permission);
}

export function canPublishReveal(role: CampaignRole) {
  return roleCan(role, "reveal:publish");
}

export function canPrepCampaign(role: CampaignRole) {
  return roleCan(role, "campaign:prep");
}

export const createWorkspaceInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
});

export const createCampaignInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  systemKey: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9][a-z0-9._-]*$/)
    .default("system-agnostic"),
  workspaceId: z.uuid(),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceInputSchema>;
export type CreateCampaignInput = z.infer<typeof createCampaignInputSchema>;

export function campaignRoleToDatabaseRole(role: CampaignRole): DatabaseMembershipRole {
  switch (role) {
    case "owner":
      return "OWNER";
    case "co-dm":
      return "CO_DM";
    case "player":
      return "PLAYER";
  }
}

export function databaseRoleToCampaignRole(role: DatabaseMembershipRole): CampaignRole {
  switch (role) {
    case "OWNER":
      return "owner";
    case "CO_DM":
      return "co-dm";
    case "PLAYER":
      return "player";
  }
}

export function canManageWorkspace(role: CampaignRole) {
  return role === "owner";
}

export function canCreateCampaignInWorkspace(role: CampaignRole) {
  return role === "owner" || role === "co-dm";
}

export const systemKeyPresets = [
  { label: "D&D 5e Compatible", value: "dnd-5e-compatible" },
  { label: "Pathfinder 2e", value: "pathfinder-2e" },
  { label: "OSR / Classic", value: "osr-classic" },
  { label: "Fate Core", value: "fate-core" },
  { label: "System Agnostic", value: "system-agnostic" },
] as const;

export const coreEntityTypeKeys = [
  "character",
  "location",
  "faction",
  "item",
  "lore",
  "document",
  "rule",
  "note",
] as const;

/** @deprecated Use `coreEntityTypeKeys` instead. */
export const entityTypeKeys = coreEntityTypeKeys;

export type CoreEntityTypeKey = (typeof coreEntityTypeKeys)[number];

/**
 * Entity type keys are arbitrary lowercase slugs. Core types use well-known
 * keys like "character" or "location"; custom types use DM-chosen slugs.
 */
export type EntityTypeKey = string;

export const coreEntityTypeKeySchema = z.enum(coreEntityTypeKeys);

/** Validates any well-formed entity type key (core or custom). */
export const entityTypeKeySchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z][a-z0-9-]*$/, "Must be lowercase letters, digits, and hyphens.");

/** Convert a human-readable type name into a valid entity type key slug. */
export function slugifyEntityTypeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const entityFieldControlTypes = [
  "text",
  "textarea",
  "number",
  "select",
  "multiselect",
  "checkbox",
  "counter",
  "entity",
] as const;

export type EntityFieldControlType = (typeof entityFieldControlTypes)[number];

export const entityFieldGroupKeys = [
  "identity",
  "description",
  "combat",
  "sessionOps",
  "secrets",
  "playerFacing",
] as const;

export const entityFieldGroups = [
  { key: "identity", name: "Identity", sortOrder: 0 },
  { key: "description", name: "Description", sortOrder: 5 },
  { key: "combat", name: "Combat", sortOrder: 10 },
  { key: "sessionOps", name: "Session Ops", sortOrder: 20 },
  { key: "secrets", name: "Secrets", sortOrder: 30 },
  { key: "playerFacing", name: "Player-Facing", sortOrder: 40 },
] as const;

export type EntityFieldGroupKey = (typeof entityFieldGroupKeys)[number];

export type EntityFieldOption = {
  label: string;
  value: string;
};

export type EntityFieldDefinition = {
  aiHint?: string | undefined;
  allowCreate?: boolean | undefined;
  defaultValue?: string | undefined;
  description?: string | undefined;
  group: EntityFieldGroupKey;
  importKey?: string | undefined;
  key: string;
  kind: EntityFieldControlType;
  label: string;
  max?: number | undefined;
  min?: number | undefined;
  options?: readonly EntityFieldOption[] | undefined;
  referenceTypes?: readonly EntityTypeKey[] | undefined;
  sortOrder: number;
  step?: number | undefined;
};

export type CoreEntityTypeDefinition = {
  description: string;
  fields: readonly EntityFieldDefinition[];
  key: CoreEntityTypeKey;
  name: string;
};

const fieldKeySchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-zA-Z][a-zA-Z0-9._-]*$/);

const entityFieldOptionSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9._:/-]*$/),
});

export const entityFieldDefinitionSchema = z
  .object({
    aiHint: z.string().trim().max(500).optional(),
    allowCreate: z.boolean().optional(),
    defaultValue: z.string().trim().max(20_000).optional(),
    description: z.string().trim().max(500).optional(),
    group: z.enum(entityFieldGroupKeys).default("identity"),
    importKey: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .regex(/^[a-zA-Z][a-zA-Z0-9._:/-]*$/)
      .optional(),
    key: fieldKeySchema,
    kind: z.enum(entityFieldControlTypes).default("text"),
    label: z.string().trim().min(1).max(80),
    max: z.number().optional(),
    min: z.number().optional(),
    options: z.array(entityFieldOptionSchema).max(50).optional(),
    referenceTypes: z.array(entityTypeKeySchema).max(50).optional(),
    sortOrder: z.number().int().min(0).max(1_000),
    step: z.number().positive().optional(),
  })
  .superRefine((field, ctx) => {
    if (field.min !== undefined && field.max !== undefined && field.min > field.max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Minimum value must be less than or equal to maximum value.",
        path: ["min"],
      });
    }

    if ((field.kind === "select" || field.kind === "multiselect") && !field.options?.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select fields require at least one option.",
        path: ["options"],
      });
    }

    if (field.kind === "entity" && !field.referenceTypes?.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Entity reference fields require at least one reference type.",
        path: ["referenceTypes"],
      });
    }

    addDuplicateIssuesToValues("option", field.options?.map((option) => option.value) ?? [], ctx, [
      "options",
    ]);
  });

export const entityFieldDefinitionsSchema = z
  .array(entityFieldDefinitionSchema)
  .max(96)
  .superRefine((fields, ctx) => {
    addDuplicateIssuesToValues(
      "field",
      fields.map((field) => field.key),
      ctx,
    );
  });

export const prepStatusFieldOptions = [
  { label: "Seed", value: "seed" },
  { label: "Needs prep", value: "needs-prep" },
  { label: "Ready", value: "ready" },
  { label: "Live", value: "live" },
  { label: "Resolved", value: "resolved" },
] as const satisfies EntityFieldOption[];

const relevanceFieldOptions = [
  { label: "Background", value: "background" },
  { label: "Soon", value: "soon" },
  { label: "Next session", value: "next-session" },
  { label: "Active thread", value: "active-thread" },
] as const satisfies EntityFieldOption[];

const revealStateOptions = [
  { label: "Secret", value: "secret" },
  { label: "Rumored", value: "rumored" },
  { label: "Known", value: "known" },
  { label: "Revealed", value: "revealed" },
] as const satisfies EntityFieldOption[];

const attitudeOptions = [
  { label: "Friendly", value: "friendly" },
  { label: "Helpful", value: "helpful" },
  { label: "Neutral", value: "neutral" },
  { label: "Wary", value: "wary" },
  { label: "Hostile", value: "hostile" },
] as const satisfies EntityFieldOption[];

const conditionOptions = [
  { label: "Blinded", value: "blinded" },
  { label: "Charmed", value: "charmed" },
  { label: "Concentrating", value: "concentrating" },
  { label: "Deafened", value: "deafened" },
  { label: "Exhausted", value: "exhausted" },
  { label: "Frightened", value: "frightened" },
  { label: "Grappled", value: "grappled" },
  { label: "Incapacitated", value: "incapacitated" },
  { label: "Invisible", value: "invisible" },
  { label: "Paralyzed", value: "paralyzed" },
  { label: "Petrified", value: "petrified" },
  { label: "Poisoned", value: "poisoned" },
  { label: "Prone", value: "prone" },
  { label: "Restrained", value: "restrained" },
  { label: "Stunned", value: "stunned" },
  { label: "Unconscious", value: "unconscious" },
] as const satisfies EntityFieldOption[];

const characterRoleOptions = [
  { label: "NPC", value: "npc" },
  { label: "Monster", value: "monster" },
  { label: "Ally", value: "ally" },
  { label: "Villain", value: "villain" },
  { label: "Patron", value: "patron" },
  { label: "Player character", value: "player-character" },
] as const satisfies EntityFieldOption[];

const encounterRoleOptions = [
  { label: "Frontline", value: "frontline" },
  { label: "Controller", value: "controller" },
  { label: "Skirmisher", value: "skirmisher" },
  { label: "Support", value: "support" },
  { label: "Leader", value: "leader" },
  { label: "Noncombatant", value: "noncombatant" },
] as const satisfies EntityFieldOption[];

const locationKindOptions = [
  { label: "Settlement", value: "settlement" },
  { label: "Dungeon", value: "dungeon" },
  { label: "Room", value: "room" },
  { label: "Region", value: "region" },
  { label: "Landmark", value: "landmark" },
  { label: "Route", value: "route" },
  { label: "Plane", value: "plane" },
] as const satisfies EntityFieldOption[];

const itemRarityOptions = [
  { label: "Mundane", value: "mundane" },
  { label: "Common", value: "common" },
  { label: "Uncommon", value: "uncommon" },
  { label: "Rare", value: "rare" },
  { label: "Very rare", value: "very-rare" },
  { label: "Legendary", value: "legendary" },
  { label: "Artifact", value: "artifact" },
] as const satisfies EntityFieldOption[];

export const coreEntityTypeDefinitions = [
  {
    description: "People, monsters, patrons, rivals, and recurring faces.",
    fields: [
      {
        group: "identity",
        key: "role",
        kind: "select",
        label: "Role",
        options: [...characterRoleOptions],
        sortOrder: 0,
      },
      {
        allowCreate: true,
        group: "identity",
        key: "location",
        kind: "entity",
        label: "Current location",
        referenceTypes: ["location"],
        sortOrder: 1,
      },
      {
        allowCreate: true,
        group: "identity",
        key: "faction",
        kind: "entity",
        label: "Faction",
        referenceTypes: ["faction"],
        sortOrder: 2,
      },
      {
        defaultValue: "false",
        group: "identity",
        key: "combatReady",
        kind: "checkbox",
        label: "Combat-ready",
        sortOrder: 3,
      },
      {
        group: "description",
        key: "species",
        kind: "text",
        label: "Species",
        sortOrder: 0,
      },
      {
        group: "description",
        key: "occupation",
        kind: "text",
        label: "Occupation",
        sortOrder: 1,
      },
      {
        group: "description",
        key: "attitude",
        kind: "select",
        label: "Attitude",
        options: [...attitudeOptions],
        sortOrder: 2,
      },
      {
        group: "description",
        key: "appearance",
        kind: "textarea",
        label: "Appearance",
        sortOrder: 3,
      },
      {
        group: "description",
        key: "personality",
        kind: "textarea",
        label: "Personality",
        sortOrder: 4,
      },
      {
        group: "description",
        key: "backstory",
        kind: "textarea",
        label: "Backstory",
        sortOrder: 5,
      },
      {
        group: "combat",
        key: "str",
        kind: "number",
        label: "STR",
        max: 30,
        min: 1,
        sortOrder: 0,
        step: 1,
      },
      {
        group: "combat",
        key: "dex",
        kind: "number",
        label: "DEX",
        max: 30,
        min: 1,
        sortOrder: 1,
        step: 1,
      },
      {
        group: "combat",
        key: "con",
        kind: "number",
        label: "CON",
        max: 30,
        min: 1,
        sortOrder: 2,
        step: 1,
      },
      {
        group: "combat",
        key: "int",
        kind: "number",
        label: "INT",
        max: 30,
        min: 1,
        sortOrder: 3,
        step: 1,
      },
      {
        group: "combat",
        key: "wis",
        kind: "number",
        label: "WIS",
        max: 30,
        min: 1,
        sortOrder: 4,
        step: 1,
      },
      {
        group: "combat",
        key: "cha",
        kind: "number",
        label: "CHA",
        max: 30,
        min: 1,
        sortOrder: 5,
        step: 1,
      },
      {
        group: "combat",
        key: "savingThrows",
        kind: "text",
        label: "Saving throws",
        sortOrder: 6,
      },
      {
        group: "combat",
        key: "skills",
        kind: "text",
        label: "Skills",
        sortOrder: 7,
      },
      {
        group: "combat",
        key: "languages",
        kind: "text",
        label: "Languages",
        sortOrder: 8,
      },
      {
        group: "combat",
        key: "challengeRating",
        kind: "text",
        label: "CR",
        sortOrder: 9,
      },
      {
        group: "combat",
        key: "currentHp",
        kind: "counter",
        label: "Current HP",
        min: 0,
        sortOrder: 10,
        step: 1,
      },
      {
        group: "combat",
        key: "maxHp",
        kind: "number",
        label: "Max HP",
        min: 0,
        sortOrder: 11,
        step: 1,
      },
      {
        defaultValue: "0",
        group: "combat",
        key: "tempHp",
        kind: "counter",
        label: "Temp HP",
        min: 0,
        sortOrder: 12,
        step: 1,
      },
      {
        group: "combat",
        key: "armorClass",
        kind: "number",
        label: "AC",
        min: 0,
        sortOrder: 13,
        step: 1,
      },
      {
        group: "combat",
        key: "initiativeModifier",
        kind: "number",
        label: "Initiative",
        sortOrder: 14,
        step: 1,
      },
      {
        group: "combat",
        key: "speed",
        kind: "text",
        label: "Speed",
        sortOrder: 15,
      },
      {
        group: "combat",
        key: "senses",
        kind: "text",
        label: "Senses",
        sortOrder: 16,
      },
      {
        group: "combat",
        key: "conditions",
        kind: "multiselect",
        label: "Conditions",
        options: [...conditionOptions],
        sortOrder: 17,
      },
      {
        group: "combat",
        key: "resources",
        kind: "textarea",
        label: "Resources",
        sortOrder: 18,
      },
      {
        group: "combat",
        key: "spellcasting",
        kind: "textarea",
        label: "Spellcasting",
        sortOrder: 19,
      },
      {
        group: "sessionOps",
        key: "encounterRole",
        kind: "select",
        label: "Encounter role",
        options: [...encounterRoleOptions],
        sortOrder: 30,
      },
      {
        group: "sessionOps",
        key: "tactics",
        kind: "textarea",
        label: "Tactics",
        sortOrder: 31,
      },
      {
        group: "sessionOps",
        key: "hooks",
        kind: "textarea",
        label: "Hooks",
        sortOrder: 32,
      },
      {
        defaultValue: "seed",
        group: "sessionOps",
        key: "prepStatus",
        kind: "select",
        label: "Prep status",
        options: [...prepStatusFieldOptions],
        sortOrder: 33,
      },
      {
        defaultValue: "false",
        group: "sessionOps",
        key: "relevantNextSession",
        kind: "checkbox",
        label: "Relevant next session",
        sortOrder: 34,
      },
      {
        group: "secrets",
        key: "secrets",
        kind: "textarea",
        label: "Secrets",
        sortOrder: 40,
      },
      {
        group: "playerFacing",
        key: "playerDescription",
        kind: "textarea",
        label: "Player-facing description",
        sortOrder: 50,
      },
    ],
    key: "character",
    name: "Character",
  },
  {
    description: "Settlements, rooms, regions, landmarks, and planes.",
    fields: [
      {
        group: "identity",
        key: "kind",
        kind: "select",
        label: "Kind",
        options: [...locationKindOptions],
        sortOrder: 0,
      },
      {
        allowCreate: true,
        group: "identity",
        key: "region",
        kind: "entity",
        label: "Region",
        referenceTypes: ["location"],
        sortOrder: 1,
      },
      {
        group: "description",
        key: "description",
        kind: "textarea",
        label: "Description",
        sortOrder: 0,
      },
      {
        group: "description",
        key: "mood",
        kind: "text",
        label: "Mood",
        sortOrder: 1,
      },
      {
        group: "description",
        key: "history",
        kind: "textarea",
        label: "History",
        sortOrder: 2,
      },
      {
        group: "description",
        key: "notableFeatures",
        kind: "text",
        label: "Notable features",
        sortOrder: 3,
      },
      {
        defaultValue: "seed",
        group: "sessionOps",
        key: "prepStatus",
        kind: "select",
        label: "Prep status",
        options: [...prepStatusFieldOptions],
        sortOrder: 10,
      },
      {
        defaultValue: "false",
        group: "sessionOps",
        key: "relevantNextSession",
        kind: "checkbox",
        label: "Relevant next session",
        sortOrder: 11,
      },
      {
        group: "sessionOps",
        key: "hazards",
        kind: "textarea",
        label: "Hazards",
        sortOrder: 12,
      },
      {
        group: "sessionOps",
        key: "encounters",
        kind: "textarea",
        label: "Encounters",
        sortOrder: 13,
      },
      {
        group: "sessionOps",
        key: "treasure",
        kind: "textarea",
        label: "Treasure",
        sortOrder: 14,
      },
      {
        group: "sessionOps",
        key: "clues",
        kind: "textarea",
        label: "Clues",
        sortOrder: 15,
      },
      {
        group: "playerFacing",
        key: "playerDescription",
        kind: "textarea",
        label: "Player description",
        sortOrder: 30,
      },
      {
        group: "secrets",
        key: "secrets",
        kind: "textarea",
        label: "Secrets",
        sortOrder: 40,
      },
    ],
    key: "location",
    name: "Location",
  },
  {
    description: "Guilds, houses, cults, crews, governments, and alliances.",
    fields: [
      {
        allowCreate: true,
        group: "identity",
        key: "leader",
        kind: "entity",
        label: "Leader",
        referenceTypes: ["character"],
        sortOrder: 0,
      },
      {
        group: "description",
        key: "description",
        kind: "textarea",
        label: "Description",
        sortOrder: 0,
      },
      {
        group: "description",
        key: "goals",
        kind: "textarea",
        label: "Goals",
        sortOrder: 1,
      },
      {
        group: "description",
        key: "reputation",
        kind: "text",
        label: "Reputation",
        sortOrder: 2,
      },
      {
        group: "description",
        key: "motto",
        kind: "text",
        label: "Motto / symbol",
        sortOrder: 3,
      },
      {
        group: "sessionOps",
        key: "influence",
        kind: "counter",
        label: "Influence",
        min: 0,
        sortOrder: 10,
        step: 1,
      },
      {
        group: "sessionOps",
        key: "alliesEnemies",
        kind: "textarea",
        label: "Allies / enemies",
        sortOrder: 11,
      },
      {
        group: "sessionOps",
        key: "currentMoves",
        kind: "textarea",
        label: "Current moves",
        sortOrder: 12,
      },
      {
        group: "sessionOps",
        key: "clock",
        kind: "counter",
        label: "Clock / timer",
        min: 0,
        sortOrder: 13,
        step: 1,
      },
      {
        defaultValue: "seed",
        group: "sessionOps",
        key: "prepStatus",
        kind: "select",
        label: "Prep status",
        options: [...prepStatusFieldOptions],
        sortOrder: 14,
      },
      {
        defaultValue: "false",
        group: "sessionOps",
        key: "relevantNextSession",
        kind: "checkbox",
        label: "Relevant next session",
        sortOrder: 15,
      },
      {
        group: "secrets",
        key: "secrets",
        kind: "textarea",
        label: "Secrets",
        sortOrder: 30,
      },
    ],
    key: "faction",
    name: "Faction",
  },
  {
    description: "Objects, relics, equipment, treasure, and strange devices.",
    fields: [
      {
        group: "identity",
        key: "kind",
        kind: "text",
        label: "Kind",
        sortOrder: 0,
      },
      {
        allowCreate: true,
        group: "identity",
        key: "owner",
        kind: "entity",
        label: "Owner",
        referenceTypes: ["character", "faction"],
        sortOrder: 1,
      },
      {
        allowCreate: true,
        group: "identity",
        key: "location",
        kind: "entity",
        label: "Location",
        referenceTypes: ["location"],
        sortOrder: 2,
      },
      {
        group: "identity",
        key: "rarity",
        kind: "select",
        label: "Rarity",
        options: [...itemRarityOptions],
        sortOrder: 3,
      },
      {
        group: "identity",
        key: "value",
        kind: "text",
        label: "Value",
        sortOrder: 4,
      },
      {
        group: "description",
        key: "description",
        kind: "textarea",
        label: "Description",
        sortOrder: 0,
      },
      {
        group: "description",
        key: "history",
        kind: "textarea",
        label: "History",
        sortOrder: 1,
      },
      {
        group: "combat",
        key: "charges",
        kind: "counter",
        label: "Charges / uses",
        min: 0,
        sortOrder: 10,
        step: 1,
      },
      {
        group: "combat",
        key: "maxCharges",
        kind: "number",
        label: "Max charges",
        min: 0,
        sortOrder: 11,
        step: 1,
      },
      {
        defaultValue: "false",
        group: "combat",
        key: "attunement",
        kind: "checkbox",
        label: "Attunement",
        sortOrder: 12,
      },
      {
        group: "combat",
        key: "effectSummary",
        kind: "textarea",
        label: "Effect summary",
        sortOrder: 13,
      },
      {
        defaultValue: "secret",
        group: "playerFacing",
        key: "revealState",
        kind: "select",
        label: "Reveal state",
        options: [...revealStateOptions],
        sortOrder: 20,
      },
      {
        group: "playerFacing",
        key: "playerDescription",
        kind: "textarea",
        label: "Player description",
        sortOrder: 21,
      },
      {
        group: "secrets",
        key: "curseSecret",
        kind: "textarea",
        label: "Curse / secret",
        sortOrder: 30,
      },
      {
        defaultValue: "false",
        group: "sessionOps",
        key: "relevantNextSession",
        kind: "checkbox",
        label: "Relevant next session",
        sortOrder: 40,
      },
    ],
    key: "item",
    name: "Item",
  },
  {
    description: "History, rumors, mysteries, prophecies, and setting canon.",
    fields: [
      { group: "identity", key: "topic", kind: "text", label: "Topic", sortOrder: 0 },
      { group: "identity", key: "source", kind: "text", label: "Source", sortOrder: 1 },
      {
        allowCreate: false,
        group: "identity",
        key: "linkedEntity",
        kind: "entity",
        label: "Linked entity",
        referenceTypes: [...entityTypeKeys],
        sortOrder: 2,
      },
      {
        group: "description",
        key: "content",
        kind: "textarea",
        label: "Content",
        sortOrder: 0,
      },
      {
        group: "sessionOps",
        key: "relevance",
        kind: "select",
        label: "Relevance",
        options: [...relevanceFieldOptions],
        sortOrder: 10,
      },
      {
        defaultValue: "false",
        group: "sessionOps",
        key: "relevantNextSession",
        kind: "checkbox",
        label: "Relevant next session",
        sortOrder: 11,
      },
      {
        group: "playerFacing",
        key: "tableSummary",
        kind: "textarea",
        label: "Table-facing summary",
        sortOrder: 20,
      },
      {
        group: "secrets",
        key: "truth",
        kind: "textarea",
        label: "Known truth",
        sortOrder: 30,
      },
    ],
    key: "lore",
    name: "Lore",
  },
  {
    description: "Handouts, letters, journals, contracts, and in-world text.",
    fields: [
      {
        group: "identity",
        key: "documentType",
        kind: "text",
        label: "Document type",
        sortOrder: 0,
      },
      {
        allowCreate: true,
        group: "identity",
        key: "author",
        kind: "entity",
        label: "Author",
        referenceTypes: ["character", "faction"],
        sortOrder: 1,
      },
      {
        allowCreate: false,
        group: "identity",
        key: "linkedEntity",
        kind: "entity",
        label: "Linked entity",
        referenceTypes: [...entityTypeKeys],
        sortOrder: 2,
      },
      {
        group: "description",
        key: "description",
        kind: "textarea",
        label: "Description",
        sortOrder: 0,
      },
      {
        group: "sessionOps",
        key: "relevance",
        kind: "select",
        label: "Relevance",
        options: [...relevanceFieldOptions],
        sortOrder: 10,
      },
      {
        defaultValue: "false",
        group: "sessionOps",
        key: "relevantNextSession",
        kind: "checkbox",
        label: "Relevant next session",
        sortOrder: 11,
      },
      {
        defaultValue: "secret",
        group: "playerFacing",
        key: "revealState",
        kind: "select",
        label: "Reveal state",
        options: [...revealStateOptions],
        sortOrder: 20,
      },
      {
        group: "playerFacing",
        key: "handoutSummary",
        kind: "textarea",
        label: "Handout summary",
        sortOrder: 21,
      },
      {
        group: "playerFacing",
        key: "text",
        kind: "textarea",
        label: "Text",
        sortOrder: 22,
      },
      {
        group: "secrets",
        key: "secrets",
        kind: "textarea",
        label: "Secrets",
        sortOrder: 30,
      },
    ],
    key: "document",
    name: "Document",
  },
  {
    description: "Table rulings, system notes, safety tools, and procedures.",
    fields: [
      { group: "identity", key: "category", kind: "text", label: "Category", sortOrder: 0 },
      { group: "identity", key: "source", kind: "text", label: "Source", sortOrder: 1 },
      { group: "sessionOps", key: "trigger", kind: "textarea", label: "Trigger", sortOrder: 10 },
      { group: "sessionOps", key: "ruling", kind: "textarea", label: "Ruling", sortOrder: 11 },
      {
        group: "playerFacing",
        key: "tableSummary",
        kind: "textarea",
        label: "Table-facing summary",
        sortOrder: 20,
      },
    ],
    key: "rule",
    name: "Rule",
  },
  {
    description: "Loose prep, reminders, session fragments, and scratch ideas.",
    fields: [
      { group: "identity", key: "topic", kind: "text", label: "Topic", sortOrder: 0 },
      {
        allowCreate: false,
        group: "identity",
        key: "linkedEntity",
        kind: "entity",
        label: "Linked entity",
        referenceTypes: [...entityTypeKeys],
        sortOrder: 1,
      },
      {
        group: "sessionOps",
        key: "relevance",
        kind: "select",
        label: "Relevance",
        options: [...relevanceFieldOptions],
        sortOrder: 10,
      },
      {
        defaultValue: "false",
        group: "sessionOps",
        key: "relevantNextSession",
        kind: "checkbox",
        label: "Relevant next session",
        sortOrder: 11,
      },
      { group: "sessionOps", key: "nextStep", kind: "text", label: "Next step", sortOrder: 12 },
      {
        group: "secrets",
        key: "privateScratch",
        kind: "textarea",
        label: "Private scratch",
        sortOrder: 30,
      },
    ],
    key: "note",
    name: "Note",
  },
] as const satisfies CoreEntityTypeDefinition[];

const entityTextFieldValueSchema = z.object({
  key: fieldKeySchema,
  value: z.string().trim().max(20_000).default(""),
});

const entityInputBaseSchema = z
  .object({
    aliases: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
    dmNotes: z.string().trim().max(20_000).default(""),
    fields: z.array(entityTextFieldValueSchema).max(96).default([]),
    summary: z.string().trim().max(5_000).default(""),
    tags: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
    title: z.string().trim().min(2).max(160),
    typeKey: entityTypeKeySchema,
  })
  .superRefine((input, ctx) => {
    addDuplicateIssues("aliases", input.aliases, ctx);
    addDuplicateIssues("tags", input.tags, ctx);

    const titleLookupKey = normalizeEntityLookupKey(input.title);

    input.aliases.forEach((alias, index) => {
      if (normalizeEntityLookupKey(alias) === titleLookupKey) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "An alias must be different from the entity title.",
          path: ["aliases", index],
        });
      }
    });
  });

export const createEntityInputSchema = entityInputBaseSchema.extend({
  campaignId: z.uuid(),
});

export const updateEntityInputSchema = entityInputBaseSchema.extend({
  campaignId: z.uuid(),
  entityId: z.uuid(),
});

export type CreateEntityInput = z.input<typeof createEntityInputSchema>;
export type UpdateEntityInput = z.input<typeof updateEntityInputSchema>;
export type EntityTextFieldValue = z.infer<typeof entityTextFieldValueSchema>;

export const createCustomEntityTypeInputSchema = z.object({
  campaignId: z.uuid(),
  description: z.string().trim().max(500).default(""),
  fields: entityFieldDefinitionsSchema.default([]),
  name: z.string().trim().min(2).max(80),
});

export const updateCustomEntityTypeInputSchema = z.object({
  campaignId: z.uuid(),
  description: z.string().trim().max(500).default(""),
  entityTypeId: z.uuid(),
  fields: entityFieldDefinitionsSchema.default([]),
  name: z.string().trim().min(2).max(80),
});

export type CreateCustomEntityTypeInput = z.input<typeof createCustomEntityTypeInputSchema>;
export type UpdateCustomEntityTypeInput = z.input<typeof updateCustomEntityTypeInputSchema>;

export const campaignSessionStatusValues = ["planned", "live", "completed"] as const;
export const sessionSceneStatusValues = ["planned", "active", "resolved", "skipped"] as const;
export const encounterTurnDirections = ["next", "previous"] as const;
export const encounterFactions = ["hostile", "friendly", "neutral"] as const;
export type EncounterFaction = (typeof encounterFactions)[number];

export const D5E_CONDITIONS = [
  "Blinded", "Charmed", "Deafened", "Exhaustion", "Frightened",
  "Grappled", "Incapacitated", "Invisible", "Paralyzed", "Petrified",
  "Poisoned", "Prone", "Restrained", "Stunned", "Unconscious",
] as const;
export type D5eCondition = (typeof D5E_CONDITIONS)[number];

export const defaultSessionSectionKeys = ["goals", "plotHooks", "keyNpcs", "preparedEncounters"] as const;
export type SessionSectionKey = (typeof defaultSessionSectionKeys)[number];

export const defaultSessionSections: ReadonlyArray<{ key: SessionSectionKey; title: string }> = [
  { key: "goals", title: "Session Goals" },
  { key: "plotHooks", title: "Plot Hooks" },
  { key: "keyNpcs", title: "Key NPCs" },
  { key: "preparedEncounters", title: "Prepared Encounters" },
];

/** Palette of pre-built section templates users can add to any scene. */
export const sceneSectionTemplates = [
  { key: "boxedText", title: "Read Aloud" },
  { key: "gmNotes", title: "GM Notes" },
  { key: "tactics", title: "Tactics" },
  { key: "terrainNotes", title: "Terrain Notes" },
  { key: "dramaticQuestion", title: "Dramatic Question" },
  { key: "npcDialogue", title: "NPC Dialogue Notes" },
  { key: "decisionPoints", title: "Decision Points" },
  { key: "explorationNotes", title: "Exploration Notes" },
  { key: "discoveries", title: "Discoveries" },
  { key: "ambientDescriptions", title: "Ambient Descriptions" },
  { key: "encounterSetup", title: "Encounter Setup" },
] as const;

export type CampaignSessionStatus = (typeof campaignSessionStatusValues)[number];
export type SessionSceneStatus = (typeof sessionSceneStatusValues)[number];
export type EncounterTurnDirection = (typeof encounterTurnDirections)[number];

const sessionTitleSchema = z.string().trim().min(2).max(160);
const sessionSummarySchema = z.string().trim().max(5_000).default("");
const sessionNotesSchema = z.string().trim().max(30_000).default("");
const encounterTitleSchema = z.string().trim().min(2).max(160);
const encounterSummarySchema = z.string().trim().max(5_000).default("");
const encounterNotesSchema = z.string().trim().max(10_000).default("");
const encounterInitiativeSchema = z.number().int().min(-99).max(999).nullable().optional();
const encounterHpSchema = z.number().int().min(0).max(9999).nullable().optional();
const encounterArmorClassSchema = z.number().int().min(0).max(99).nullable().optional();
const encounterModifierSchema = z.number().int().min(-20).max(30).nullable().optional();
const encounterConditionsSchema = z.string().trim().max(500).default("");

export const createCampaignSessionInputSchema = z.object({
  campaignId: z.uuid(),
  scheduledAt: z.date().nullable().optional(),
  sessionNumber: z.number().int().min(0).max(9999).nullable().optional(),
  summary: sessionSummarySchema,
  title: sessionTitleSchema,
});

export const updateCampaignSessionInputSchema = z.object({
  campaignId: z.uuid(),
  scheduledAt: z.date().nullable().optional(),
  sessionId: z.uuid(),
  status: z.enum(campaignSessionStatusValues).default("planned"),
  summary: sessionSummarySchema,
  title: sessionTitleSchema,
});

export const updateSessionScratchpadInputSchema = z.object({
  campaignId: z.uuid(),
  scratchpad: sessionNotesSchema,
  sessionId: z.uuid(),
});

export const createSessionSceneInputSchema = z.object({
  campaignId: z.uuid(),
  boxedText: z.string().trim().max(20_000).default(""),
  gmNotes: sessionNotesSchema,
  sessionId: z.uuid(),
  status: z.enum(sessionSceneStatusValues).default("planned"),
  summary: sessionSummarySchema,
  title: sessionTitleSchema,
});

export const updateSessionSceneInputSchema = createSessionSceneInputSchema.extend({
  isActive: z.boolean().default(false),
  sceneId: z.uuid(),
});

export const setActiveSessionSceneInputSchema = z.object({
  campaignId: z.uuid(),
  sceneId: z.uuid(),
  sessionId: z.uuid(),
});

export const addSessionReferenceInputSchema = z.object({
  campaignId: z.uuid(),
  entityId: z.uuid(),
  note: z.string().trim().max(2_000).default(""),
  sceneId: z.uuid().nullable().optional(),
  sessionId: z.uuid(),
});

export const createEncounterInputSchema = z.object({
  campaignId: z.uuid(),
  isTemplate: z.boolean().default(false),
  prepNotes: encounterNotesSchema,
  sessionId: z.uuid().nullable().optional(),
  sceneId: z.uuid().nullable().optional(),
  summary: encounterSummarySchema,
  title: encounterTitleSchema,
});

export const updateEncounterInputSchema = z.object({
  campaignId: z.uuid(),
  encounterId: z.uuid(),
  prepNotes: encounterNotesSchema,
  summary: encounterSummarySchema,
  title: encounterTitleSchema,
});

export const deleteEncounterInputSchema = z.object({
  campaignId: z.uuid(),
  encounterId: z.uuid(),
});

export const cloneEncounterFromTemplateInputSchema = z.object({
  campaignId: z.uuid(),
  templateEncounterId: z.uuid(),
  sessionId: z.uuid().nullable().optional(),
  sceneId: z.uuid().nullable().optional(),
});

export const addEncounterCombatantInputSchema = z.object({
  armorClass: encounterArmorClassSchema,
  campaignId: z.uuid(),
  conditions: encounterConditionsSchema,
  encounterId: z.uuid(),
  entityId: z.uuid().nullable().optional(),
  faction: z.enum(encounterFactions).default("hostile"),
  hp: encounterHpSchema,
  initiative: encounterInitiativeSchema,
  initiativeModifier: encounterModifierSchema,
  isHidden: z.boolean().default(false),
  label: z.string().trim().max(160).default(""),
  makeCombatReady: z.boolean().default(false),
  maxHp: encounterHpSchema,
  notes: encounterNotesSchema,
});

export const quickCreateEncounterCombatantInputSchema = z.object({
  armorClass: encounterArmorClassSchema,
  campaignId: z.uuid(),
  encounterId: z.uuid(),
  faction: z.enum(encounterFactions).default("hostile"),
  hp: encounterHpSchema,
  initiative: encounterInitiativeSchema,
  initiativeModifier: encounterModifierSchema,
  maxHp: encounterHpSchema,
  notes: encounterNotesSchema,
  role: z.enum(["npc", "monster", "ally", "villain", "patron", "player-character"]).default("monster"),
  title: encounterTitleSchema,
});

export const updateEncounterCombatantInputSchema = z.object({
  armorClass: encounterArmorClassSchema,
  campaignId: z.uuid(),
  combatantId: z.uuid(),
  conditions: encounterConditionsSchema,
  encounterId: z.uuid(),
  faction: z.enum(encounterFactions).default("hostile"),
  hp: encounterHpSchema,
  initiative: encounterInitiativeSchema,
  initiativeModifier: encounterModifierSchema,
  isDead: z.boolean().default(false),
  isDefeated: z.boolean().default(false),
  isHidden: z.boolean().default(false),
  label: z.string().trim().min(1).max(160),
  maxHp: encounterHpSchema,
  notes: encounterNotesSchema,
});

export const applyEncounterCombatantHpDeltaInputSchema = z.object({
  campaignId: z.uuid(),
  combatantId: z.uuid(),
  delta: z.number().int().min(-9999).max(9999),
  encounterId: z.uuid(),
});

export const removeEncounterCombatantInputSchema = z.object({
  campaignId: z.uuid(),
  combatantId: z.uuid(),
  encounterId: z.uuid(),
});

export const setActiveEncounterCombatantInputSchema = z.object({
  campaignId: z.uuid(),
  combatantId: z.uuid().nullable(),
  encounterId: z.uuid(),
});

export const advanceEncounterTurnInputSchema = z.object({
  campaignId: z.uuid(),
  direction: z.enum(encounterTurnDirections).default("next"),
  encounterId: z.uuid(),
});

export const updateEncounterRoundInputSchema = z.object({
  campaignId: z.uuid(),
  delta: z.number().int().min(-20).max(20),
  encounterId: z.uuid(),
});

export const rollEncounterInitiativeInputSchema = z.object({
  campaignId: z.uuid(),
  encounterId: z.uuid(),
});

export const rollEncounterCombatantInitiativeInputSchema = z.object({
  campaignId: z.uuid(),
  combatantId: z.uuid(),
  encounterId: z.uuid(),
});

export const toggleEncounterCombatantConditionInputSchema = z.object({
  campaignId: z.uuid(),
  combatantId: z.uuid(),
  condition: z.enum(D5E_CONDITIONS),
  encounterId: z.uuid(),
});

export const saveEncounterAsTemplateInputSchema = z.object({
  campaignId: z.uuid(),
  encounterId: z.uuid(),
});

export const removeSessionReferenceInputSchema = z.object({
  campaignId: z.uuid(),
  referenceId: z.uuid(),
  sessionId: z.uuid(),
});


export const diceNotationSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .refine((value) => !/[\r\n]/.test(value), "Use a single dice expression.");

export const createDiceRollLogInputSchema = z.object({
  breakdown: z.string().trim().min(1).max(2_000),
  campaignId: z.uuid(),
  label: z.string().trim().max(160).default(""),
  notation: diceNotationSchema,
  sessionId: z.uuid().optional(),
  total: z.number().min(-100_000).max(100_000),
});

export const deleteCampaignSessionInputSchema = z.object({
  campaignId: z.uuid(),
  sessionId: z.uuid(),
});

export const createSessionSectionInputSchema = z.object({
  campaignId: z.uuid(),
  sessionId: z.uuid(),
  title: z.string().trim().min(1).max(160),
  content: z.string().trim().max(30_000).default(""),
});

export const updateSessionSectionInputSchema = z.object({
  campaignId: z.uuid(),
  sessionId: z.uuid(),
  sectionId: z.uuid(),
  title: z.string().trim().min(1).max(160),
  content: z.string().trim().max(30_000).default(""),
});

export const deleteSessionSectionInputSchema = z.object({
  campaignId: z.uuid(),
  sessionId: z.uuid(),
  sectionId: z.uuid(),
});

export const createSceneSectionInputSchema = z.object({
  campaignId: z.uuid(),
  sessionId: z.uuid(),
  sceneId: z.uuid(),
  title: z.string().trim().min(1).max(160),
  content: z.string().trim().max(30_000).default(""),
});

export const updateSceneSectionInputSchema = z.object({
  campaignId: z.uuid(),
  sessionId: z.uuid(),
  sceneId: z.uuid(),
  sectionId: z.uuid(),
  title: z.string().trim().min(1).max(160),
  content: z.string().trim().max(30_000).default(""),
});

export const deleteSceneSectionInputSchema = z.object({
  campaignId: z.uuid(),
  sessionId: z.uuid(),
  sceneId: z.uuid(),
  sectionId: z.uuid(),
});


export const setActiveCampaignSessionInputSchema = z.object({
  campaignId: z.uuid(),
  sessionId: z.uuid().nullable(),
});

export type CreateCampaignSessionInput = z.input<typeof createCampaignSessionInputSchema>;
export type UpdateCampaignSessionInput = z.input<typeof updateCampaignSessionInputSchema>;
export type UpdateSessionScratchpadInput = z.input<typeof updateSessionScratchpadInputSchema>;
export type CreateSessionSceneInput = z.input<typeof createSessionSceneInputSchema>;
export type UpdateSessionSceneInput = z.input<typeof updateSessionSceneInputSchema>;
export type AddSessionReferenceInput = z.input<typeof addSessionReferenceInputSchema>;
export type CreateEncounterInput = z.input<typeof createEncounterInputSchema>;
export type UpdateEncounterInput = z.input<typeof updateEncounterInputSchema>;
export type DeleteEncounterInput = z.input<typeof deleteEncounterInputSchema>;
export type CloneEncounterFromTemplateInput = z.input<typeof cloneEncounterFromTemplateInputSchema>;
export type AddEncounterCombatantInput = z.input<typeof addEncounterCombatantInputSchema>;
export type QuickCreateEncounterCombatantInput = z.input<typeof quickCreateEncounterCombatantInputSchema>;
export type UpdateEncounterCombatantInput = z.input<typeof updateEncounterCombatantInputSchema>;
export type ApplyEncounterCombatantHpDeltaInput = z.input<typeof applyEncounterCombatantHpDeltaInputSchema>;
export type RemoveEncounterCombatantInput = z.input<typeof removeEncounterCombatantInputSchema>;
export type SetActiveEncounterCombatantInput = z.input<typeof setActiveEncounterCombatantInputSchema>;
export type AdvanceEncounterTurnInput = z.input<typeof advanceEncounterTurnInputSchema>;
export type UpdateEncounterRoundInput = z.input<typeof updateEncounterRoundInputSchema>;
export type RollEncounterInitiativeInput = z.input<typeof rollEncounterInitiativeInputSchema>;
export type RollEncounterCombatantInitiativeInput = z.input<typeof rollEncounterCombatantInitiativeInputSchema>;
export type ToggleEncounterCombatantConditionInput = z.input<typeof toggleEncounterCombatantConditionInputSchema>;
export type SaveEncounterAsTemplateInput = z.input<typeof saveEncounterAsTemplateInputSchema>;
export type CreateDiceRollLogInput = z.input<typeof createDiceRollLogInputSchema>;
export type DeleteCampaignSessionInput = z.input<typeof deleteCampaignSessionInputSchema>;
export type SetActiveCampaignSessionInput = z.input<typeof setActiveCampaignSessionInputSchema>;
export type CreateSessionSectionInput = z.input<typeof createSessionSectionInputSchema>;
export type UpdateSessionSectionInput = z.input<typeof updateSessionSectionInputSchema>;
export type DeleteSessionSectionInput = z.input<typeof deleteSessionSectionInputSchema>;
export type CreateSceneSectionInput = z.input<typeof createSceneSectionInputSchema>;
export type UpdateSceneSectionInput = z.input<typeof updateSceneSectionInputSchema>;
export type DeleteSceneSectionInput = z.input<typeof deleteSceneSectionInputSchema>;

export type WikiLink = {
  label?: string;
  lookupKey: string;
  raw: string;
  target: string;
};

const wikiLinkPattern = /\[\[([^\]\n|]+?)(?:\|([^\]\n]+?))?\]\]/g;

export function normalizeEntityLookupKey(input: string) {
  return input.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

export function parseWikiLinks(input: string): WikiLink[] {
  const links: WikiLink[] = [];

  for (const match of input.matchAll(wikiLinkPattern)) {
    const raw = match[0] ?? "";
    const target = match[1]?.trim() ?? "";
    const label = match[2]?.trim();
    const lookupKey = normalizeEntityLookupKey(target);

    if (!target || !lookupKey) {
      continue;
    }

    links.push({
      ...(label ? { label } : {}),
      lookupKey,
      raw,
      target,
    });
  }

  return links;
}

export function validateEntityFieldDefinitions(fields: readonly EntityFieldDefinition[]) {
  return entityFieldDefinitionsSchema.parse(fields);
}

export function normalizeEntityFieldValue(
  definition: EntityFieldDefinition,
  value: string | undefined,
) {
  const rawValue = value?.trim() ?? "";

  switch (definition.kind) {
    case "checkbox":
      return isTruthyFieldValue(rawValue) ? "true" : "false";
    case "counter":
    case "number":
      return normalizeNumericFieldValue(definition, rawValue);
    case "entity":
      return normalizeEntityReferenceValue(rawValue);
    case "multiselect":
      return normalizeMultiselectFieldValue(definition, rawValue);
    case "select":
      return normalizeSelectFieldValue(definition, rawValue);
    case "textarea":
    case "text":
      return rawValue || definition.defaultValue || "";
  }
}

export function normalizeEntityReferenceValue(input: string) {
  const trimmed = input.trim();

  if (!trimmed) {
    return "";
  }

  const firstLink = parseWikiLinks(trimmed)[0];
  const target = firstLink?.target ?? trimmed.replace(/^\[\[/, "").replace(/\]\]$/, "").trim();

  return target ? `[[${target}]]` : "";
}

export function readEntityReferenceTarget(input: string) {
  const trimmed = input.trim();

  if (!trimmed) {
    return "";
  }

  return (
    parseWikiLinks(trimmed)[0]?.target ?? trimmed.replace(/^\[\[/, "").replace(/\]\]$/, "").trim()
  );
}

export function canViewCampaignEntities(role: CampaignRole) {
  return roleCan(role, "entity:view");
}

export function canEditCampaignEntities(role: CampaignRole) {
  return roleCan(role, "entity:edit");
}

function addDuplicateIssues(path: "aliases" | "tags", values: string[], ctx: z.RefinementCtx) {
  const seen = new Map<string, number>();

  values.forEach((value, index) => {
    const lookupKey = normalizeEntityLookupKey(value);
    const existingIndex = seen.get(lookupKey);

    if (existingIndex !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Duplicate ${path.slice(0, -1)}.`,
        path: [path, index],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Duplicate ${path.slice(0, -1)}.`,
        path: [path, existingIndex],
      });
      return;
    }

    seen.set(lookupKey, index);
  });
}

function addDuplicateIssuesToValues(
  label: string,
  values: string[],
  ctx: z.RefinementCtx,
  basePath?: Array<string | number>,
) {
  const seen = new Map<string, number>();

  values.forEach((value, index) => {
    const lookupKey = normalizeEntityLookupKey(value);
    const existingIndex = seen.get(lookupKey);

    if (existingIndex !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Duplicate ${label}.`,
        path: basePath ? [...basePath, index] : [index, "key"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Duplicate ${label}.`,
        path: basePath ? [...basePath, existingIndex] : [existingIndex, "key"],
      });
      return;
    }

    seen.set(lookupKey, index);
  });
}

function normalizeNumericFieldValue(definition: EntityFieldDefinition, value: string) {
  if (!value) {
    return definition.defaultValue ?? "";
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return definition.defaultValue ?? "";
  }

  let normalized = definition.kind === "counter" ? Math.trunc(parsed) : parsed;

  if (definition.min !== undefined) {
    normalized = Math.max(definition.min, normalized);
  }

  if (definition.max !== undefined) {
    normalized = Math.min(definition.max, normalized);
  }

  return String(normalized);
}

function normalizeSelectFieldValue(definition: EntityFieldDefinition, value: string) {
  if (!value) {
    return definition.defaultValue ?? "";
  }

  const matchingOption = findMatchingFieldOption(definition, value);

  return matchingOption?.value ?? value;
}

function normalizeMultiselectFieldValue(definition: EntityFieldDefinition, value: string) {
  if (!value) {
    return definition.defaultValue ?? "";
  }

  const normalizedValues: string[] = [];
  const seen = new Set<string>();

  for (const entry of value.split(/[\n,]+/)) {
    const trimmed = entry.trim();

    if (!trimmed) {
      continue;
    }

    const optionValue = findMatchingFieldOption(definition, trimmed)?.value ?? trimmed;
    const lookupKey = normalizeEntityLookupKey(optionValue);

    if (seen.has(lookupKey)) {
      continue;
    }

    seen.add(lookupKey);
    normalizedValues.push(optionValue);
  }

  return normalizedValues.join("\n");
}

function findMatchingFieldOption(definition: EntityFieldDefinition, value: string) {
  const lookupKey = normalizeEntityLookupKey(value);

  return definition.options?.find(
    (option) =>
      normalizeEntityLookupKey(option.value) === lookupKey ||
      normalizeEntityLookupKey(option.label) === lookupKey,
  );
}

function isTruthyFieldValue(value: string) {
  return ["1", "on", "true", "yes"].includes(value.toLocaleLowerCase());
}
