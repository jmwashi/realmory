import { describe, expect, it } from "vitest";

import {
  campaignRoleToDatabaseRole,
  canCreateCampaignInWorkspace,
  canManageWorkspace,
  canPublishReveal,
  createCampaignInputSchema,
  databaseRoleToCampaignRole,
  roleCan,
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
    expect(canPublishReveal("player")).toBe(false);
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
});
