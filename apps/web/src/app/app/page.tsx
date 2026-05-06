import { listCampaignsForUser } from "@realmory/db";
import Link from "next/link";

import { requireCurrentSession } from "@/lib/auth";

import { createFirstCampaignAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AppPage() {
  const session = await requireCurrentSession();
  const campaigns = await listCampaignsForUser(session.user.id);

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link aria-label="Realmory home" className="brand" href="/app">
          <span aria-hidden="true" className="brand-mark">
            R
          </span>
          <span>Realmory</span>
        </Link>

        <nav aria-label="Primary navigation" className="main-nav">
          <Link aria-current="page" href="/app">
            Campaigns
          </Link>
          <Link href="/app">Library</Link>
          <Link href="/app">Players</Link>
        </nav>

        <span className="user-chip">{session.user.email}</span>
      </header>

      <section className="panel command-panel setup-panel">
        <div>
          <p className="section-title">Campaign workspace</p>
          <h1 className="hero-title">Start your table memory.</h1>
          <p className="hero-copy">
            Create the first workspace and campaign. Realmory will keep the workspace, campaign, and
            owner membership together as one transaction.
          </p>
        </div>

        <form action={createFirstCampaignAction} className="setup-form">
          <label>
            <span>Workspace name</span>
            <input
              defaultValue={`${session.user.name || "My"}'s Table`}
              name="workspaceName"
              required
              type="text"
            />
          </label>

          <label>
            <span>Campaign name</span>
            <input
              autoFocus
              defaultValue="Harbor of Ash"
              name="campaignName"
              required
              type="text"
            />
          </label>

          <button className="realmory-button realmory-button--primary" type="submit">
            Create campaign
          </button>
        </form>
      </section>

      {campaigns.length > 0 ? (
        <section aria-labelledby="campaign-list-title" className="campaign-list">
          <p className="section-title" id="campaign-list-title">
            Existing campaigns
          </p>
          <div className="campaign-grid">
            {campaigns.map((campaign) => (
              <Link
                className="campaign-card"
                href={`/campaigns/${campaign.campaignId}`}
                key={campaign.campaignId}
              >
                <strong>{campaign.campaignName}</strong>
                <span>{campaign.workspaceName}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
