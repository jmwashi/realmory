"use client";

import { LogIn, UserPlus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import type { EnabledSocialProvider } from "@realmory/auth";
import type { FormEvent } from "react";

type AuthMode = "sign-in" | "sign-up";

type AuthFormProps = {
  mode: AuthMode;
  socialProviders: EnabledSocialProvider[];
};

const authCopy = {
  "sign-in": {
    action: "Enter the realm",
    endpoint: "/api/auth/sign-in/email",
    footerAction: "Create an account",
    footerHref: "/sign-up",
    footerLead: "First time at the table?",
    heading: "Welcome back, Game Master",
    subheading: "Your campaigns are waiting where you left them.",
  },
  "sign-up": {
    action: "Claim your table",
    endpoint: "/api/auth/sign-up/email",
    footerAction: "Sign in",
    footerHref: "/sign-in",
    footerLead: "Already have an account?",
    heading: "Claim your table",
    subheading: "Set up your corner of the realm. All your worlds start here.",
  },
} as const;

export function AuthForm({ mode, socialProviders }: AuthFormProps) {
  const copy = authCopy[mode];
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const callbackURL = searchParams.get("callbackURL") ?? "/app";
  const isDisabled = isPending || !isHydrated;

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  async function submitAuthForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsPending(true);

    const formData = new FormData(event.currentTarget);
    const body =
      mode === "sign-up"
        ? {
            callbackURL,
            email: readFormValue(formData, "email"),
            name: readFormValue(formData, "name"),
            password: readFormValue(formData, "password"),
          }
        : {
            callbackURL,
            email: readFormValue(formData, "email"),
            password: readFormValue(formData, "password"),
          };

    const response = await fetch(copy.endpoint, {
      body: JSON.stringify(body),
      credentials: "include",
      headers: {
        "content-type": "application/json",
      },
      method: "POST",
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      setError(payload?.message ?? "Authentication failed. Check your details and try again.");
      setIsPending(false);
      return;
    }

    router.push(callbackURL);
    router.refresh();
  }

  async function signInWithSocial(providerId: EnabledSocialProvider["id"]) {
    setError(null);
    setIsPending(true);

    const response = await fetch("/api/auth/sign-in/social", {
      body: JSON.stringify({
        callbackURL,
        provider: providerId,
      }),
      credentials: "include",
      headers: {
        "content-type": "application/json",
      },
      method: "POST",
    });

    const payload = (await response.json().catch(() => null)) as {
      message?: string;
      url?: string;
    } | null;

    if (!response.ok || !payload?.url) {
      setError(payload?.message ?? "Social sign-in is not available right now.");
      setIsPending(false);
      return;
    }

    window.location.href = payload.url;
  }

  return (
    <section aria-labelledby={`${mode}-title`} className="panel" style={{ maxWidth: 420, margin: "80px auto", padding: 32 }}>
      <div style={{ marginBottom: 24 }}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>Realmory</div>
        <h1 className="display" id={`${mode}-title`} style={{ margin: 0, fontSize: 28, lineHeight: 1.1 }}>
          {copy.heading}
        </h1>
        <p style={{ margin: "6px 0 0", color: "var(--ink-2)", fontSize: 13.5 }}>{copy.subheading}</p>
      </div>

      {socialProviders.length > 0 ? (
        <div style={{ display: "grid", gap: 8, marginBottom: 20 }}>
          {socialProviders.map((provider) => (
            <button
              className="btn"
              disabled={isDisabled}
              key={provider.id}
              onClick={() => void signInWithSocial(provider.id)}
              style={{ width: "100%" }}
              type="button"
            >
              Continue with {provider.label}
            </button>
          ))}
        </div>
      ) : null}

      <form onSubmit={(event) => void submitAuthForm(event)} style={{ display: "grid", gap: 14 }}>
        {mode === "sign-up" ? (
          <div className="form-group">
            <label className="form-label">Name</label>
            <input autoComplete="name" name="name" required type="text" />
          </div>
        ) : null}

        <div className="form-group">
          <label className="form-label">Email</label>
          <input autoComplete="email" name="email" required type="email" />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input
            autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
            minLength={8}
            name="password"
            required
            type="password"
          />
        </div>

        {error ? (
          <p aria-live="polite" style={{ margin: 0, fontSize: 12.5, color: "var(--rust)", fontWeight: 500 }}>
            {error}
          </p>
        ) : null}

        <button
          className="btn primary"
          disabled={isDisabled}
          style={{ width: "100%", marginTop: 4 }}
          type="submit"
        >
          {mode === "sign-up" ? (
            <UserPlus aria-hidden="true" size={14} />
          ) : (
            <LogIn aria-hidden="true" size={14} />
          )}
          {isPending ? "One moment..." : copy.action}
        </button>
      </form>

      <p style={{ margin: "20px 0 0", fontSize: 12.5, color: "var(--ink-3)", textAlign: "center" }}>
        {copy.footerLead}{" "}
        <a href={copy.footerHref} style={{ color: "var(--accent)", textDecoration: "underline", textUnderlineOffset: 2 }}>
          {copy.footerAction}
        </a>
      </p>
    </section>
  );
}

function readFormValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}
