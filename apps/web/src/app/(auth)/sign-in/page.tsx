import { redirect } from "next/navigation";

import { getCurrentSession } from "@/lib/auth";
import { getConfiguredSocialProviders } from "@/lib/social-providers";

import { AuthForm } from "../auth-form";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const session = await getCurrentSession();

  if (session) {
    redirect("/app");
  }

  return (
    <main className="auth-shell">
      <AuthForm mode="sign-in" socialProviders={getConfiguredSocialProviders()} />
    </main>
  );
}
