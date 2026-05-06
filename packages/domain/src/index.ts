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

export const entityTypeKeys = [
  "character",
  "location",
  "faction",
  "item",
  "lore",
  "document",
  "rule",
  "note",
] as const;

export type EntityTypeKey = (typeof entityTypeKeys)[number];

export type EntityFieldDefinition = {
  description?: string;
  key: string;
  label: string;
  multiline?: boolean;
};

export type CoreEntityTypeDefinition = {
  description: string;
  fields: EntityFieldDefinition[];
  key: EntityTypeKey;
  name: string;
};

export const coreEntityTypeDefinitions = [
  {
    description: "People, monsters, patrons, rivals, and recurring faces.",
    fields: [
      { key: "role", label: "Role" },
      { key: "status", label: "Status" },
      { key: "location", label: "Current location" },
    ],
    key: "character",
    name: "Character",
  },
  {
    description: "Settlements, rooms, regions, landmarks, and planes.",
    fields: [
      { key: "kind", label: "Kind" },
      { key: "region", label: "Region" },
      { key: "mood", label: "Mood" },
    ],
    key: "location",
    name: "Location",
  },
  {
    description: "Guilds, houses, cults, crews, governments, and alliances.",
    fields: [
      { key: "agenda", label: "Agenda", multiline: true },
      { key: "influence", label: "Influence" },
      { key: "leader", label: "Leader" },
    ],
    key: "faction",
    name: "Faction",
  },
  {
    description: "Objects, relics, equipment, treasure, and strange devices.",
    fields: [
      { key: "kind", label: "Kind" },
      { key: "owner", label: "Owner" },
      { key: "properties", label: "Properties", multiline: true },
    ],
    key: "item",
    name: "Item",
  },
  {
    description: "History, rumors, mysteries, prophecies, and setting canon.",
    fields: [
      { key: "topic", label: "Topic" },
      { key: "source", label: "Source" },
      { key: "truth", label: "Known truth", multiline: true },
    ],
    key: "lore",
    name: "Lore",
  },
  {
    description: "Handouts, letters, journals, contracts, and in-world text.",
    fields: [
      { key: "documentType", label: "Document type" },
      { key: "author", label: "Author" },
      { key: "text", label: "Text", multiline: true },
    ],
    key: "document",
    name: "Document",
  },
  {
    description: "Table rulings, system notes, safety tools, and procedures.",
    fields: [
      { key: "category", label: "Category" },
      { key: "trigger", label: "When it applies" },
      { key: "ruling", label: "Ruling", multiline: true },
    ],
    key: "rule",
    name: "Rule",
  },
  {
    description: "Loose prep, reminders, session fragments, and scratch ideas.",
    fields: [
      { key: "topic", label: "Topic" },
      { key: "nextStep", label: "Next step" },
    ],
    key: "note",
    name: "Note",
  },
] as const satisfies CoreEntityTypeDefinition[];

export const entityTypeKeySchema = z.enum(entityTypeKeys);

const entityTextFieldValueSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-zA-Z][a-zA-Z0-9._-]*$/),
  value: z.string().trim().max(4_000).default(""),
});

const entityInputBaseSchema = z
  .object({
    aliases: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
    dmNotes: z.string().trim().max(20_000).default(""),
    fields: z.array(entityTextFieldValueSchema).max(32).default([]),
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
