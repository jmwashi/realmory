"use client";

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
    <section aria-labelledby={`${mode}-title`} className="auth-card">
      <div>
        <p className="section-title">Realmory</p>
        <h1 className="auth-title" id={`${mode}-title`}>
          {copy.heading}
        </h1>
        <p className="auth-copy">{copy.subheading}</p>
      </div>

      {socialProviders.length > 0 ? (
        <div className="social-stack">
          {socialProviders.map((provider) => (
            <button
              className="realmory-button realmory-button--secondary full-width-button"
              disabled={isDisabled}
              key={provider.id}
              onClick={() => void signInWithSocial(provider.id)}
              type="button"
            >
              Continue with {provider.label}
            </button>
          ))}
        </div>
      ) : null}

      <form className="auth-form" onSubmit={(event) => void submitAuthForm(event)}>
        {mode === "sign-up" ? (
          <label>
            <span>Name</span>
            <input autoComplete="name" name="name" required type="text" />
          </label>
        ) : null}

        <label>
          <span>Email</span>
          <input autoComplete="email" name="email" required type="email" />
        </label>

        <label>
          <span>Password</span>
          <input
            autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
            minLength={8}
            name="password"
            required
            type="password"
          />
        </label>

        {error ? (
          <p aria-live="polite" className="form-error">
            {error}
          </p>
        ) : null}

        <button
          className="realmory-button realmory-button--primary full-width-button"
          disabled={isDisabled}
          type="submit"
        >
          {isPending ? "One moment..." : copy.action}
        </button>
      </form>

      <p className="auth-footer">
        {copy.footerLead} <a href={copy.footerHref}>{copy.footerAction}</a>
      </p>
    </section>
  );
}

function readFormValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}
