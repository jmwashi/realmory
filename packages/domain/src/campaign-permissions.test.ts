import { describe, expect, it } from "vitest";

import { canPublishReveal, roleCan } from ".";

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
});
