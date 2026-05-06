import { describe, expect, it } from "vitest";

import { parseServerEnv } from "./env";

const productionBase = {
  APP_ENV: "production",
  AUTH_SECRET: "realmory-production-secret-with-enough-length",
  DATABASE_URL: "postgresql://realmory:realmory@localhost:5432/realmory",
  NEXT_PUBLIC_APP_URL: "https://realmory.example",
  NODE_ENV: "production",
} as const;

describe("server environment parsing", () => {
  it("requires database and auth secrets in production", () => {
    expect(() =>
      parseServerEnv({
        APP_ENV: "production",
        NEXT_PUBLIC_APP_URL: "https://realmory.example",
        NODE_ENV: "production",
      }),
    ).toThrow();
  });

  it("allows social providers to be omitted", () => {
    expect(parseServerEnv(productionBase)).toMatchObject({
      APP_ENV: "production",
      GOOGLE_CLIENT_ID: undefined,
    });
  });

  it("requires Google OAuth credentials as a pair", () => {
    expect(() =>
      parseServerEnv({
        ...productionBase,
        GOOGLE_CLIENT_ID: "google-client",
      }),
    ).toThrow(/GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET/);
  });

  it("requires Discord OAuth credentials as a pair", () => {
    expect(() =>
      parseServerEnv({
        ...productionBase,
        DISCORD_CLIENT_SECRET: "discord-secret",
      }),
    ).toThrow(/DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET/);
  });
});
