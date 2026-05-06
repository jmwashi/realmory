import {
  getCampaignForUser,
  getUnresolvedEntityLinks,
  listEntitiesForUser,
  listEntityTypesForCampaign,
} from "@realmory/db";
import { databaseRoleToCampaignRole, roleCan } from "@realmory/domain";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../../app/app-topbar";

type CampaignPageProps = {
  params: Promise<{
    campaignId: string;
  }>;
  searchParams?: Promise<{
    q?: string;
    type?: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function CampaignPage({ params, searchParams }: CampaignPageProps) {
  const { campaignId } = await params;
  const search = searchParams ? await searchParams : {};
  const session = await requireCurrentSession();
  const campaign = await getCampaignForUser({
    campaignId,
    userId: session.user.id,
  });

  if (!campaign) {
    notFound();
  }

  const role = databaseRoleToCampaignRole(campaign.memberRole);
  const entityTypes = await listEntityTypesForCampaign({
    campaignId,
    userId: session.user.id,
  });
  const selectedType = entityTypes.find((type) => type.key === search.type)?.key;
  const query = search.q?.trim() ?? "";
  const [entities, unresolvedLinks] = await Promise.all([
    listEntitiesForUser({
      campaignId,
      query,
      ...(selectedType ? { typeKey: selectedType } : {}),
      userId: session.user.id,
    }),
    getUnresolvedEntityLinks({
      campaignId,
      userId: session.user.id,
    }),
  ]);

  return (
    <main className="app-shell">
      <AppTopbar
        navItems={[
          { href: "/app", label: "Campaigns" },
          {
            current: true,
            href: `/campaigns/${campaign.campaignId}`,
            label: campaign.campaignName,
          },
        ]}
        userEmail={session.user.email}
        userName={session.user.name}
      />

      <section aria-labelledby="campaign-title" className="campaign-command">
        <div>
          <p className="section-title">{campaign.workspaceName}</p>
          <h1 className="hero-title" id="campaign-title">
            {campaign.campaignName}
          </h1>
          <p className="hero-copy">
            Build the private campaign memory: entries, aliases, tags, wiki links, backlinks, and
            loose threads.
          </p>
        </div>

        <div className="hero-actions">
          <Link
            className="realmory-button realmory-button--primary"
            href={`/campaigns/${campaignId}/entities/new`}
          >
            New entity
          </Link>
          <Link className="realmory-button realmory-button--secondary" href="/app">
            Back to campaigns
          </Link>
        </div>
      </section>

      <div className="workspace entity-workspace">
        <section aria-labelledby="entity-library-title" className="panel entity-library-panel">
          <div className="entity-library-header">
            <div>
              <p className="section-title">Campaign entities</p>
              <h2 id="entity-library-title">The world index</h2>
            </div>

            <form action={`/campaigns/${campaignId}`} className="entity-search" method="get">
              <input
                aria-label="Search entities"
                defaultValue={query}
                name="q"
                placeholder="Search titles, tags, notes"
              />
              <select
                aria-label="Filter by entity type"
                defaultValue={selectedType ?? ""}
                name="type"
              >
                <option value="">All types</option>
                {entityTypes.map((type) => (
                  <option key={type.key} value={type.key}>
                    {type.name}
                  </option>
                ))}
              </select>
              <button className="realmory-button realmory-button--secondary" type="submit">
                Search
              </button>
            </form>
          </div>

          {entities.length > 0 ? (
            <div className="entity-grid">
              {entities.map((entity) => (
                <Link
                  className="entity-card"
                  href={`/campaigns/${campaignId}/entities/${entity.id}`}
                  key={entity.id}
                >
                  <span className="entity-type-pill">{entity.type.name}</span>
                  <strong>{entity.title}</strong>
                  <p>{entity.summary || "No summary yet."}</p>
                  <EntityMeta aliases={entity.aliases} tags={entity.tags} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty-state-title">No matching entities</p>
              <p className="empty-state-copy">
                Create the first character, location, clue, rule, or private note for this campaign.
              </p>
              <Link
                className="realmory-button realmory-button--primary"
                href={`/campaigns/${campaignId}/entities/new`}
              >
                New entity
              </Link>
            </div>
          )}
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
            <p className="section-title">Entity types</p>
            <div className="type-list">
              {entityTypes.map((type) => (
                <Link
                  aria-current={selectedType === type.key ? "page" : undefined}
                  href={`/campaigns/${campaignId}?type=${type.key}`}
                  key={type.key}
                >
                  <strong>{type.name}</strong>
                  <span>{type.description}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="panel compact-panel">
            <p className="section-title">Unresolved links</p>
            {unresolvedLinks.length > 0 ? (
              <div className="unresolved-list">
                {unresolvedLinks.slice(0, 6).map((link) => (
                  <Link
                    href={`/campaigns/${campaignId}/entities/${link.sourceEntityId}`}
                    key={link.id}
                  >
                    <strong>{link.targetText}</strong>
                    <span>from {link.sourceEntityTitle}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="quiet-copy">No loose wiki links yet.</p>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}

function EntityMeta({ aliases, tags }: { aliases: string[]; tags: string[] }) {
  const meta = [...tags.map((tag) => `#${tag}`), ...aliases.map((alias) => alias)];

  if (meta.length === 0) {
    return <span className="entity-card-meta">No aliases or tags</span>;
  }

  return <span className="entity-card-meta">{meta.slice(0, 4).join(" · ")}</span>;
}
