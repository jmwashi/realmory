import { z } from "zod";

export type EnvInput = Record<string, string | undefined>;

function readEnv(input: EnvInput, key: string) {
  const value = input[key];
  return value === "" ? undefined : value;
}

const runtimeModeSchema = z.enum(["development", "test", "production"]);
const appEnvSchema = z.enum(["local", "preview", "production"]);

export const serverEnvSchema = z
  .object({
    APP_ENV: appEnvSchema.default("local"),
    AUTH_SECRET: z.string().min(32).optional(),
    DATABASE_URL: z.string().min(1).optional(),
    NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
    NODE_ENV: runtimeModeSchema.default("development"),
  })
  .superRefine((env, context) => {
    if (env.APP_ENV !== "production") {
      return;
    }

    if (!env.AUTH_SECRET) {
      context.addIssue({
        code: "custom",
        message: "AUTH_SECRET is required in production.",
        path: ["AUTH_SECRET"],
      });
    }

    if (!env.DATABASE_URL) {
      context.addIssue({
        code: "custom",
        message: "DATABASE_URL is required in production.",
        path: ["DATABASE_URL"],
      });
    }
  });

export const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type ClientEnv = z.infer<typeof clientEnvSchema>;

export function parseServerEnv(input: EnvInput): ServerEnv {
  return serverEnvSchema.parse({
    APP_ENV: readEnv(input, "APP_ENV"),
    AUTH_SECRET: readEnv(input, "AUTH_SECRET"),
    DATABASE_URL: readEnv(input, "DATABASE_URL"),
    NEXT_PUBLIC_APP_URL: readEnv(input, "NEXT_PUBLIC_APP_URL"),
    NODE_ENV: readEnv(input, "NODE_ENV"),
  });
}

export function parseClientEnv(input: EnvInput): ClientEnv {
  return clientEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: readEnv(input, "NEXT_PUBLIC_APP_URL"),
  });
}
