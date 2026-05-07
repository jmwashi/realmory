"use client";

import { KeyRound, Save } from "lucide-react";
import { useState } from "react";

import { authClient } from "@/lib/auth-client";

type SettingsFormProps = {
  currentEmail: string;
  currentName: string;
};

export function SettingsForm({ currentEmail, currentName }: SettingsFormProps) {
  const [name, setName] = useState(currentName);
  const [nameStatus, setNameStatus] = useState<"idle" | "saved" | "saving">("idle");
  const [passwordStatus, setPasswordStatus] = useState<"error" | "idle" | "saved" | "saving">(
    "idle",
  );
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function handleNameSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNameStatus("saving");
    await authClient.updateUser({ name });
    setNameStatus("saved");
    setTimeout(() => setNameStatus("idle"), 2000);
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordStatus("saving");
    setPasswordError(null);

    const form = e.target as HTMLFormElement;
    const currentPassword = (form.elements.namedItem("currentPassword") as HTMLInputElement).value;
    const newPassword = (form.elements.namedItem("newPassword") as HTMLInputElement).value;

    const result = await authClient.changePassword({
      currentPassword,
      newPassword,
    });

    if (result.error) {
      setPasswordError(result.error.message || "Could not update password.");
      setPasswordStatus("error");
    } else {
      setPasswordStatus("saved");
      form.reset();
      setTimeout(() => setPasswordStatus("idle"), 2000);
    }
  }

  return (
    <>
      <div className="panel" style={{ padding: 24, marginBottom: 16 }}>
        <div className="eyebrow" style={{ marginBottom: 6 }}>Profile</div>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--ink-2)" }}>How you appear across your campaigns.</p>
        <form onSubmit={(e) => void handleNameSubmit(e)} style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Display name</label>
            <input name="name" onChange={(e) => setName(e.target.value)} type="text" value={name} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input disabled name="email" type="email" value={currentEmail} />
          </div>
          <button
            className="btn primary"
            disabled={nameStatus === "saving"}
            type="submit"
          >
            <Save aria-hidden="true" size={12} />
            {nameStatus === "saving"
              ? "Saving..."
              : nameStatus === "saved"
                ? "Saved"
                : "Update profile"}
          </button>
        </form>
      </div>

      <div className="panel" style={{ padding: 24 }}>
        <div className="eyebrow" style={{ marginBottom: 6 }}>Password</div>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--ink-2)" }}>Change the password for your account.</p>
        <form onSubmit={(e) => void handlePasswordSubmit(e)} style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Current password</label>
            <input
              autoComplete="current-password"
              minLength={8}
              name="currentPassword"
              required
              type="password"
            />
          </div>
          <div className="form-group">
            <label className="form-label">New password</label>
            <input
              autoComplete="new-password"
              minLength={8}
              name="newPassword"
              required
              type="password"
            />
          </div>
          {passwordError ? (
            <p aria-live="polite" style={{ margin: 0, fontSize: 12.5, color: "var(--rust)", fontWeight: 500 }}>
              {passwordError}
            </p>
          ) : null}
          <button
            className="btn primary"
            disabled={passwordStatus === "saving"}
            type="submit"
          >
            <KeyRound aria-hidden="true" size={12} />
            {passwordStatus === "saving"
              ? "Updating..."
              : passwordStatus === "saved"
                ? "Updated"
                : "Change password"}
          </button>
        </form>
      </div>
    </>
  );
}
