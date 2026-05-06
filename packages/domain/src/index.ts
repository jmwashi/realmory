export const campaignRoles = ["owner", "co-dm", "player"] as const;

export type CampaignRole = (typeof campaignRoles)[number];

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
