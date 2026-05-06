import { listCampaignsForUser } from "@realmory/db";
import { systemKeyPresets } from "@realmory/domain";
import Link from "next/link";

import { requireCurrentSession } from "@/lib/auth";

import { createFirstCampaignAction } from "./actions";
import { AppTopbar } from "./app-topbar";

export const dynamic = "force-dynamic";

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "today";
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
}

function roleBadgeClass(role: string): string {
  switch (role) {
    case "OWNER":
      return "role-badge role-badge--owner";
    case "CO_DM":
      return "role-badge role-badge--co-dm";
    default:
      return "role-badge role-badge--player";
  }
}

function roleLabel(role: string): string {
  switch (role) {
    case "OWNER":
      return "Owner";
    case "CO_DM":
      return "Co-DM";
    default:
      return "Player";
  }
}

export default async function AppPage() {
  const session = await requireCurrentSession();
  const campaigns = await listCampaignsForUser(session.user.id);

  return (
    <main className="app-shell">
      <AppTopbar
        navItems={[{ current: true, href: "/app", label: "Campaigns" }]}
        userEmail={session.user.email}
        userName={session.user.name}
      />

      <section className="panel command-panel setup-panel">
        <div>
          <p className="section-title">Your table</p>
          <h1 className="hero-title">Begin a new campaign.</h1>
          <p className="hero-copy">
            Every great campaign starts with a name and a place to keep it. Realmory handles the
            workspace &mdash; you bring the world.
          </p>
        </div>

        <form action={createFirstCampaignAction} className="setup-form">
          <label>
            <span>Workspace name</span>
            <input
              defaultValue={`${session.user.name || "My"}'s Realm`}
              name="workspaceName"
              required
              type="text"
            />
          </label>

          <label>
            <span>Campaign name</span>
            <input
              autoFocus
              name="campaignName"
              placeholder="e.g. The Shattered Coast"
              required
              type="text"
            />
          </label>

          <details className="setup-more-options">
            <summary>More options</summary>
            <label>
              <span>Description</span>
              <textarea
                name="description"
                placeholder="A sentence or two about your campaign world"
                rows={3}
              />
            </label>

            <label>
              <span>System</span>
              <select defaultValue="dnd-5e-compatible" name="systemKey">
                {systemKeyPresets.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </label>
          </details>

          <button className="realmory-button realmory-button--primary" type="submit">
            Create campaign
          </button>
        </form>
      </section>

      {campaigns.length > 0 ? (
        <section aria-labelledby="campaign-list-title" className="campaign-list">
          <p className="section-title" id="campaign-list-title">
            Your campaigns
          </p>
          <div className="campaign-grid">
            {campaigns.map((c) => (
              <Link
                className="campaign-card"
                href={`/campaigns/${c.campaignId}`}
                key={c.campaignId}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <strong>{c.campaignName}</strong>
                  <span className={roleBadgeClass(c.memberRole)}>{roleLabel(c.memberRole)}</span>
                </div>
                {c.description ? (
                  <span className="campaign-card-description">{c.description}</span>
                ) : null}
                <span className="campaign-card-system">{c.systemKey}</span>
                <span className="campaign-card-meta">
                  <span>{c.workspaceName}</span>
                  <span>&middot;</span>
                  <span>Updated {formatRelativeTime(c.updatedAt)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <section className="empty-state">
          <p className="empty-state-title">No campaigns yet</p>
          <p className="empty-state-copy">
            Every world needs a first page. Create a campaign above and start building the realm
            your players will remember.
          </p>
        </section>
      )}
    </main>
  );
}
