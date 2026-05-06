import { z } from "zod";

const packIdSchema = z
  .string()
  .min(3)
  .max(80)
  .regex(
    /^[a-z0-9][a-z0-9._-]*$/,
    "Use lowercase letters, numbers, dots, underscores, or hyphens.",
  );

const semverSchema = z
  .string()
  .regex(/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/, "Use semantic versioning.");

export const contentPackManifestSchema = z.object({
  formatVersion: z.literal("realmory.pack.v1"),
  id: packIdSchema,
  license: z.object({
    name: z.string().min(1),
    url: z.string().url().optional(),
  }),
  name: z.string().min(1),
  provenance: z
    .object({
      author: z.string().min(1),
      sourceUrl: z.string().url().optional(),
    })
    .optional(),
  version: semverSchema,
});

export type ContentPackManifest = z.infer<typeof contentPackManifestSchema>;

export function parseContentPackManifest(input: unknown): ContentPackManifest {
  return contentPackManifestSchema.parse(input);
}
