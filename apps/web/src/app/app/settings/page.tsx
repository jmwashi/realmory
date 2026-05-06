import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../app-topbar";

import { SettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await requireCurrentSession();

  return (
    <main className="app-shell">
      <AppTopbar
        navItems={[
          { href: "/app", label: "Campaigns" },
          { current: true, href: "/app/settings", label: "Settings" },
        ]}
        userEmail={session.user.email}
        userName={session.user.name}
      />

      <div className="settings-layout">
        <nav aria-label="Settings navigation" className="settings-nav">
          <a aria-current="page" href="/app/settings">
            Profile
          </a>
        </nav>

        <div className="settings-section">
          <SettingsForm currentEmail={session.user.email} currentName={session.user.name || ""} />
        </div>
      </div>
    </main>
  );
}
