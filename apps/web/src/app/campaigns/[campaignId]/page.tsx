import { databaseRoleToCampaignRole, roleCan } from "@realmory/domain";
import { getCampaignForUser } from "@realmory/db";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

const commandSignals = [
  {
    copy: "Session prep is ready to grow into scenes, handouts, and live table tools.",
    title: "Prep Surface",
  },
  {
    copy: "Owner and co-DM roles can publish reveals; player visibility comes next.",
    title: "Permission Core",
  },
  {
    copy: "The system key is stored now so future system packs can shape fields and tools.",
    title: "System-Agnostic Base",
  },
] as const;

type CampaignPageProps = {
  params: Promise<{
    campaignId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function CampaignPage({ params }: CampaignPageProps) {
  const { campaignId } = await params;
  const session = await requireCurrentSession();
  const campaign = await getCampaignForUser({
    campaignId,
    userId: session.user.id,
  });

  if (!campaign) {
    notFound();
  }

  const role = databaseRoleToCampaignRole(campaign.memberRole);

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link aria-label="Realmory campaigns" className="brand" href="/app">
          <span aria-hidden="true" className="brand-mark">
            R
          </span>
          <span>Realmory</span>
        </Link>

        <nav aria-label="Primary navigation" className="main-nav">
          <Link href="/app">Campaigns</Link>
          <Link aria-current="page" href={`/campaigns/${campaign.campaignId}`}>
            Command
          </Link>
          <Link href={`/campaigns/${campaign.campaignId}`}>Players</Link>
        </nav>

        <span className="user-chip">{role}</span>
      </header>

      <div className="workspace">
        <section aria-labelledby="campaign-title" className="panel command-panel">
          <p className="section-title">{campaign.workspaceName}</p>
          <h1 className="hero-title" id="campaign-title">
            {campaign.campaignName}
          </h1>
          <p className="hero-copy">
            The first persisted command view is live. Auth, campaign membership, and workspace
            ownership now gate this screen before entity work begins.
          </p>

          <div className="hero-actions">
            <Link className="realmory-button realmory-button--primary" href="/app">
              Back to campaigns
            </Link>
            <button className="realmory-button realmory-button--secondary" type="button">
              Import pack
            </button>
          </div>

          <div aria-label="Command readiness" className="session-board">
            {commandSignals.map((signal) => (
              <article className="signal" key={signal.title}>
                <strong>{signal.title}</strong>
                <p>{signal.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <aside className="side-stack">
          <section className="panel compact-panel">
            <p className="section-title">Access</p>
            <div className="list">
              <div className="list-row">
                <div>
                  <strong>Current role</strong>
                  <span>{role}</span>
                </div>
                <span className="status">
                  {roleCan(role, "campaign:manage") ? "Manage" : "Member"}
                </span>
              </div>
              <div className="list-row">
                <div>
                  <strong>System pack</strong>
                  <span>{campaign.systemKey}</span>
                </div>
                <span className="status">Ready</span>
              </div>
            </div>
          </section>

          <section className="panel compact-panel">
            <p className="section-title">Next branch</p>
            <div className="map-grid">
              <div className="map-cell">
                <strong>Entities</strong>
                <span>Characters, locations, factions, items, lore, and notes.</span>
              </div>
              <div className="map-cell">
                <strong>Graph</strong>
                <span>Wiki links, backlinks, aliases, and unresolved mentions.</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
