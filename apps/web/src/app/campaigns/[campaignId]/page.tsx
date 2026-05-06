import {
  countEntitiesByType,
  getCampaignForUser,
  getUnresolvedEntityLinks,
  listEntitiesForUser,
  listEntityTagsForCampaign,
  listEntityTypesForCampaign,
  type EntityFieldSummary,
  type EntitySummary,
} from "@realmory/db";
import { databaseRoleToCampaignRole, prepStatusFieldOptions, roleCan } from "@realmory/domain";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../../app/app-topbar";

type CampaignPageProps = {
  params: Promise<{
    campaignId: string;
  }>;
  searchParams?: Promise<{
    next?: string;
    prep?: string;
    q?: string;
    tag?: string;
    type?: string;
    unresolved?: string;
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
  const selectedPrepStatus = prepStatusFieldOptions.find((option) => option.value === search.prep);
  const selectedTag = search.tag?.trim() ?? "";
  const onlyUnresolved = search.unresolved === "true";
  const relevantNextSession = search.next === "true";
  const [entities, unresolvedLinks, tags, entityCounts] = await Promise.all([
    listEntitiesForUser({
      campaignId,
      ...(selectedPrepStatus ? { prepStatus: selectedPrepStatus.value } : {}),
      query,
      ...(relevantNextSession ? { relevantNextSession: true } : {}),
      ...(selectedTag ? { tag: selectedTag } : {}),
      ...(selectedType ? { typeKey: selectedType } : {}),
      ...(onlyUnresolved ? { unresolvedOnly: true } : {}),
      userId: session.user.id,
    }),
    getUnresolvedEntityLinks({
      campaignId,
      userId: session.user.id,
    }),
    listEntityTagsForCampaign({
      campaignId,
      userId: session.user.id,
    }),
    countEntitiesByType({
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
            {campaign.description ||
              "Build the private campaign memory: entries, aliases, tags, wiki links, backlinks, and loose threads."}
          </p>
        </div>

        <div className="hero-actions">
          <Link
            className="realmory-button realmory-button--primary"
            href={`/campaigns/${campaignId}/entities/new${selectedType ? `?type=${selectedType}` : ""}`}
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
              <select aria-label="Filter by tag" defaultValue={selectedTag} name="tag">
                <option value="">All tags</option>
                {tags.map((tag) => (
                  <option key={tag.id} value={tag.name}>
                    #{tag.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by prep status"
                defaultValue={selectedPrepStatus?.value ?? ""}
                name="prep"
              >
                <option value="">Any prep</option>
                {prepStatusFieldOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <label className="entity-search-toggle">
                <input
                  defaultChecked={relevantNextSession}
                  name="next"
                  type="checkbox"
                  value="true"
                />
                <span>Next session</span>
              </label>
              <label className="entity-search-toggle">
                <input
                  defaultChecked={onlyUnresolved}
                  name="unresolved"
                  type="checkbox"
                  value="true"
                />
                <span>Unresolved</span>
              </label>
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
                  <p>{entity.summary ? stripWikiLinks(entity.summary) : "No summary yet."}</p>
                  <EntityOperationalMeta entity={entity} />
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
            <div className="type-list-header">
              <p className="section-title">Entity types</p>
              <Link
                className="type-create-button"
                href={`/campaigns/${campaignId}/entity-types/new`}
                title="Create custom type"
              >
                +
              </Link>
            </div>
            <div className="type-list">
              {entityTypes.map((type) => {
                const count = entityCounts.get(type.key) ?? 0;
                return (
                  <div className="type-list-row" key={type.key}>
                    <Link
                      aria-current={selectedType === type.key ? "page" : undefined}
                      className="type-list-link"
                      href={`/campaigns/${campaignId}?type=${type.key}`}
                    >
                      <strong>
                        {type.name}
                        {count > 0 ? <span className="type-count">{count}</span> : null}
                        {!type.isCore ? <span className="type-custom-badge">custom</span> : null}
                      </strong>
                      <span>{type.description}</span>
                    </Link>
                    <div className="type-list-actions">
                      {!type.isCore && (
                        <Link
                          aria-label={`Edit ${type.name}`}
                          className="type-create-button"
                          href={`/campaigns/${campaignId}/entity-types/${type.id}/edit`}
                          title={`Edit ${type.name}`}
                        >
                          &#9998;
                        </Link>
                      )}
                      <Link
                        aria-label={`Create ${type.name}`}
                        className="type-create-button"
                        href={`/campaigns/${campaignId}/entities/new?type=${type.key}`}
                        title={`Create ${type.name}`}
                      >
                        +
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel compact-panel">
            <p className="section-title">Unresolved links</p>
            {unresolvedLinks.length > 0 ? (
              <div className="unresolved-list">
                {unresolvedLinks.slice(0, 6).map((link) => (
                  <div className="unresolved-list-row" key={link.id}>
                    <Link href={`/campaigns/${campaignId}/entities/${link.sourceEntityId}`}>
                      <strong>{link.targetText}</strong>
                      <span>from {link.sourceEntityTitle}</span>
                    </Link>
                    <Link
                      aria-label={`Create ${link.targetText}`}
                      className="type-create-button"
                      href={`/campaigns/${campaignId}/entities/new?title=${encodeURIComponent(link.targetText)}`}
                      title={`Create ${link.targetText}`}
                    >
                      +
                    </Link>
                  </div>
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

function EntityOperationalMeta({ entity }: { entity: EntitySummary }) {
  const chips = buildOperationalChips(entity.fields);

  if (chips.length === 0) {
    return null;
  }

  return (
    <span className="entity-operation-chips">
      {chips.map((chip) => (
        <span key={chip}>{chip}</span>
      ))}
    </span>
  );
}

function buildOperationalChips(fields: EntityFieldSummary[]) {
  const fieldByKey = new Map(fields.map((field) => [field.key, field]));
  const currentHp = fieldByKey.get("currentHp")?.value;
  const maxHp = fieldByKey.get("maxHp")?.value;
  const tempHp = fieldByKey.get("tempHp")?.value;
  const armorClass = fieldByKey.get("armorClass")?.value;
  const charges = fieldByKey.get("charges")?.value;
  const maxCharges = fieldByKey.get("maxCharges")?.value;
  const prepStatus = getOptionLabel(fieldByKey.get("prepStatus"));
  const conditions = formatMultiselectValue(fieldByKey.get("conditions"));
  const chips: string[] = [];

  if (currentHp || maxHp) {
    chips.push(`HP ${currentHp || "?"}${maxHp ? `/${maxHp}` : ""}`);
  }

  if (tempHp && tempHp !== "0") {
    chips.push(`Temp ${tempHp}`);
  }

  if (armorClass) {
    chips.push(`AC ${armorClass}`);
  }

  if (conditions) {
    chips.push(conditions);
  }

  if (charges || maxCharges) {
    chips.push(`Uses ${charges || "?"}${maxCharges ? `/${maxCharges}` : ""}`);
  }

  if (prepStatus) {
    chips.push(prepStatus);
  }

  if (fieldByKey.get("relevantNextSession")?.value === "true") {
    chips.push("Next session");
  }

  return chips.slice(0, 5);
}

function getOptionLabel(field: EntityFieldSummary | undefined) {
  if (!field?.value) {
    return "";
  }

  return field.options?.find((option) => option.value === field.value)?.label ?? field.value;
}

function formatMultiselectValue(field: EntityFieldSummary | undefined) {
  if (!field?.value) {
    return "";
  }

  const labels = field.value
    .split("\n")
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => field.options?.find((option) => option.value === value)?.label ?? value);

  return labels.join(", ");
}

function EntityMeta({ aliases, tags }: { aliases: string[]; tags: string[] }) {
  const meta = [...tags.map((tag) => `#${tag}`), ...aliases.map((alias) => alias)];

  if (meta.length === 0) {
    return <span className="entity-card-meta">No aliases or tags</span>;
  }

  return <span className="entity-card-meta">{meta.slice(0, 4).join(" · ")}</span>;
}

function stripWikiLinks(text: string): string {
  return text.replace(
    /\[\[([^\]\n|]+?)(?:\|([^\]\n]+?))?\]\]/g,
    (_match: string, target: string, label: string | undefined) => label ?? target,
  );
}
