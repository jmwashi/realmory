import { describe, expect, it } from "vitest";

import { parseContentPackManifest } from ".";

describe("content pack manifest", () => {
  it("validates required portability and provenance fields", () => {
    expect(
      parseContentPackManifest({
        formatVersion: "realmory.pack.v1",
        id: "sample-harbor",
        license: {
          name: "CC-BY-4.0",
          url: "https://creativecommons.org/licenses/by/4.0/",
        },
        name: "Sample Harbor",
        provenance: {
          author: "Realmory",
          sourceUrl: "https://realmory.example/packs/sample-harbor",
        },
        version: "0.1.0",
      }),
    ).toMatchObject({
      id: "sample-harbor",
      version: "0.1.0",
    });
  });
});
