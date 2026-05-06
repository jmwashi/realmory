import { prismaAdapter } from "@better-auth/prisma-adapter";
import type { ServerEnv } from "@realmory/config";
import type { RealmoryPrismaClient } from "@realmory/db";
import { betterAuth, type Auth, type BetterAuthPlugin } from "better-auth";

export type AuthSession = {
  expiresAt: Date;
  sessionId: string;
  userId: string;
};

export type SocialProviderId = "discord" | "google";

export type EnabledSocialProvider = {
  id: SocialProviderId;
  label: string;
};

export type CreateRealmoryAuthOptions = {
  env: ServerEnv;
  plugins?: BetterAuthPlugin[];
  prisma: RealmoryPrismaClient;
};

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("Authentication is required.");
    this.name = "AuthenticationRequiredError";
  }
}

export function requireAuthenticatedSession<TSession>(
  session: TSession | null | undefined,
): TSession {
  if (!session) {
    throw new AuthenticationRequiredError();
  }

  return session;
}

export function getEnabledSocialProviders(env: ServerEnv): EnabledSocialProvider[] {
  const providers: EnabledSocialProvider[] = [];

  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    providers.push({
      id: "google",
      label: "Google",
    });
  }

  if (env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET) {
    providers.push({
      id: "discord",
      label: "Discord",
    });
  }

  return providers;
}

export function createRealmoryAuth({ env, plugins = [], prisma }: CreateRealmoryAuthOptions) {
  return betterAuth({
    appName: "Realmory",
    baseURL: env.NEXT_PUBLIC_APP_URL,
    database: prismaAdapter(prisma, {
      provider: "postgresql",
      transaction: true,
    }),
    emailAndPassword: {
      autoSignIn: true,
      enabled: true,
      minPasswordLength: 8,
    },
    plugins,
    secret: env.AUTH_SECRET ?? "realmory-local-development-secret-000000",
    socialProviders: buildSocialProviders(env),
    trustedOrigins: [env.NEXT_PUBLIC_APP_URL],
  });
}

export type RealmoryAuth = ReturnType<typeof createRealmoryAuth>;
export type RealmoryAuthSession = Auth["$Infer"]["Session"];

function buildSocialProviders(env: ServerEnv) {
  const providers: Partial<
    Record<
      SocialProviderId,
      {
        clientId: string;
        clientSecret: string;
      }
    >
  > = {};

  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    providers.google = {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    };
  }

  if (env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET) {
    providers.discord = {
      clientId: env.DISCORD_CLIENT_ID,
      clientSecret: env.DISCORD_CLIENT_SECRET,
    };
  }

  return providers;
}
