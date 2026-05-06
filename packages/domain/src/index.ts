import { z } from "zod";

export const campaignRoles = ["owner", "co-dm", "player"] as const;

export type CampaignRole = (typeof campaignRoles)[number];

export const databaseMembershipRoles = ["OWNER", "CO_DM", "PLAYER"] as const;

export type DatabaseMembershipRole = (typeof databaseMembershipRoles)[number];

export type CampaignPermission =
  | "campaign:manage"
  | "campaign:prep"
  | "entity:edit"
  | "player-portal:view"
  | "reveal:publish";

const permissionsByRole: Record<CampaignRole, ReadonlySet<CampaignPermission>> = {
  owner: new Set([
    "campaign:manage",
    "campaign:prep",
    "entity:edit",
    "player-portal:view",
    "reveal:publish",
  ]),
  "co-dm": new Set(["campaign:prep", "entity:edit", "player-portal:view", "reveal:publish"]),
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
