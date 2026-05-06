"use client";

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
      <div className="settings-card">
        <h2>Profile</h2>
        <p>How you appear across your campaigns.</p>
        <form className="auth-form" onSubmit={(e) => void handleNameSubmit(e)}>
          <label>
            <span>Display name</span>
            <input name="name" onChange={(e) => setName(e.target.value)} type="text" value={name} />
          </label>
          <label>
            <span>Email</span>
            <input disabled name="email" type="email" value={currentEmail} />
          </label>
          <button
            className="realmory-button realmory-button--primary"
            disabled={nameStatus === "saving"}
            type="submit"
          >
            {nameStatus === "saving"
              ? "Saving..."
              : nameStatus === "saved"
                ? "Saved"
                : "Update profile"}
          </button>
        </form>
      </div>

      <div className="settings-card">
        <h2>Password</h2>
        <p>Change the password for your account.</p>
        <form className="auth-form" onSubmit={(e) => void handlePasswordSubmit(e)}>
          <label>
            <span>Current password</span>
            <input
              autoComplete="current-password"
              minLength={8}
              name="currentPassword"
              required
              type="password"
            />
          </label>
          <label>
            <span>New password</span>
            <input
              autoComplete="new-password"
              minLength={8}
              name="newPassword"
              required
              type="password"
            />
          </label>
          {passwordError ? (
            <p aria-live="polite" className="form-error">
              {passwordError}
            </p>
          ) : null}
          <button
            className="realmory-button realmory-button--primary"
            disabled={passwordStatus === "saving"}
            type="submit"
          >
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
