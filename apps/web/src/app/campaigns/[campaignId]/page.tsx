import { getCampaignForUser } from "@realmory/db";
import { databaseRoleToCampaignRole, roleCan } from "@realmory/domain";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../../app/app-topbar";

const commandSignals = [
  {
    copy: "Outline tonight's scenes, stage NPC cues, and line up your encounter notes.",
    title: "Session Prep",
    tone: "amber",
  },
  {
    copy: "Owner and co-DM permissions are live. Invite players when you are ready.",
    title: "Access & Roles",
    tone: "plum",
  },
  {
    copy: "Your system key is set. Future tools and packs will shape themselves to it.",
    title: "System Foundation",
    tone: "coral",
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
      <AppTopbar
        navItems={[
          { href: "/app", label: "Campaigns" },
          { current: true, href: `/campaigns/${campaign.campaignId}`, label: campaign.campaignName },
        ]}
        userEmail={session.user.email}
        userName={session.user.name}
      />

      <div className="workspace">
        <section aria-labelledby="campaign-title" className="panel command-panel">
          <p className="section-title">{campaign.workspaceName}</p>
          <h1 className="hero-title" id="campaign-title">
            {campaign.campaignName}
          </h1>
          <p className="hero-copy">
            This is your campaign&rsquo;s command table. Session prep, world state, and player reveals will grow from
            here.
          </p>

          <div className="hero-actions">
            <Link className="realmory-button realmory-button--primary" href="/app">
              Back to campaigns
            </Link>
          </div>

          <div aria-label="Campaign readiness" className="session-board">
            {commandSignals.map((signal) => (
              <article className="signal" data-tone={signal.tone} key={signal.title}>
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
                <span className="status">{roleCan(role, "campaign:manage") ? "Manage" : "Member"}</span>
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
            <p className="section-title">Coming soon</p>
            <div className="map-grid">
              <div className="map-cell">
                <strong>Campaign Entities</strong>
                <span>Characters, locations, factions, and every thread in your world.</span>
              </div>
              <div className="map-cell">
                <strong>The Web</strong>
                <span>Links between entries, backlinks, mentions, and the connections you haven&rsquo;t made yet.</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
