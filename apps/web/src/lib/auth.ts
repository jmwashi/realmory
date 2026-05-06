import { createRealmoryAuth, requireAuthenticatedSession } from "@realmory/auth";
import { parseServerEnv } from "@realmory/config";
import { getPrismaClient } from "@realmory/db";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import type { RealmoryAuth } from "@realmory/auth";

let auth: RealmoryAuth | undefined;

export function getAuth() {
  if (!auth) {
    const env = parseServerEnv(process.env);

    auth = createRealmoryAuth({
      env,
      plugins: [nextCookies()],
      prisma: getPrismaClient(env.DATABASE_URL),
    });
  }

  return auth;
}

export async function getCurrentSession() {
  return getAuth().api.getSession({
    headers: await headers(),
  });
}

export async function requireCurrentSession() {
  const session = await getCurrentSession();

  try {
    return requireAuthenticatedSession(session);
  } catch {
    redirect("/sign-in");
  }
}
