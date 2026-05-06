import {
  getCampaignForUser,
  getEntityBacklinks,
  getEntityForUser,
  getUnresolvedEntityLinks,
  type EntityFieldSummary,
  type EntityGraphLink,
} from "@realmory/db";
import {
  entityFieldGroups,
  normalizeEntityLookupKey,
  readEntityReferenceTarget,
} from "@realmory/domain";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../../../../app/app-topbar";
import { archiveEntityAction, updateEntityFieldAction } from "../actions";
import { buildResolvedLinksMap, WikiLinkedText } from "../wiki-linked-text";

type EntityPageProps = {
  params: Promise<{
    campaignId: string;
    entityId: string;
  }>;
};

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

export default async function EntityPage({ params }: EntityPageProps) {
  const { campaignId, entityId } = await params;
  const session = await requireCurrentSession();
  const [campaign, entity] = await Promise.all([
    getCampaignForUser({
      campaignId,
      userId: session.user.id,
    }),
    getEntityForUser({
      campaignId,
      entityId,
      userId: session.user.id,
    }),
  ]);

  if (!campaign || !entity) {
    notFound();
  }

  const [backlinks, unresolvedLinks] = await Promise.all([
    getEntityBacklinks({
      campaignId,
      entityId,
      userId: session.user.id,
    }),
    getUnresolvedEntityLinks({
      campaignId,
      sourceEntityId: entityId,
      userId: session.user.id,
    }),
  ]);

  const resolvedLinks = buildResolvedLinksMap(entity.outboundLinks);

  return (
    <main className="app-shell">
      <AppTopbar
        navItems={[
          { href: "/app", label: "Campaigns" },
          { href: `/campaigns/${campaignId}`, label: campaign.campaignName },
          {
            current: true,
            href: `/campaigns/${campaignId}/entities/${entity.id}`,
            label: entity.title,
          },
        ]}
        userEmail={session.user.email}
        userName={session.user.name}
      />

      <div className="workspace entity-detail-workspace">
        <article className="panel entity-detail-panel">
          <div className="entity-detail-header">
            <div>
              <span className="entity-type-pill">{entity.type.name}</span>
              <h1>{entity.title}</h1>
              <p>
                {entity.summary ? (
                  <WikiLinkedText
                    campaignId={campaignId}
                    resolvedLinks={resolvedLinks}
                    text={entity.summary}
                  />
                ) : (
                  "No summary yet."
                )}
              </p>
              <span className="entity-meta-timestamp">
                Created {formatRelativeTime(entity.createdAt)}
              </span>
            </div>

            <div className="entity-detail-actions">
              <Link
                className="realmory-button realmory-button--secondary"
                href={`/campaigns/${campaignId}/entities/${entity.id}/edit`}
              >
                Edit
              </Link>
              <Link
                className="realmory-button realmory-button--ghost"
                href={`/campaigns/${campaignId}`}
              >
                Back to {campaign.campaignName}
              </Link>
            </div>
          </div>

          <EntityChips title="Aliases" values={entity.aliases} />
          <EntityChips title="Tags" values={entity.tags.map((tag) => `#${tag}`)} />

          <EntityOperationalPanels
            campaignId={campaignId}
            entityId={entity.id}
            fields={entity.fields}
            outboundLinks={entity.outboundLinks}
            resolvedLinks={resolvedLinks}
          />

          <section className="entity-section">
            <p className="section-title">Private DM notes</p>
            <div className="entity-notes">
              {entity.dmNotes ? (
                <WikiLinkedText
                  campaignId={campaignId}
                  resolvedLinks={resolvedLinks}
                  text={entity.dmNotes}
                />
              ) : (
                "No private notes yet."
              )}
            </div>
          </section>
        </article>

        <aside className="side-stack">
          <section className="panel compact-panel">
            <p className="section-title">Outgoing links</p>
            {entity.outboundLinks.length > 0 ? (
              <div className="link-list">
                {entity.outboundLinks.map((link) =>
                  link.targetEntityId ? (
                    <Link
                      href={`/campaigns/${campaignId}/entities/${link.targetEntityId}`}
                      key={link.id}
                    >
                      <strong>{link.targetText}</strong>
                      <span>{link.sourceFieldKey}</span>
                    </Link>
                  ) : (
                    <div className="unresolved-link-row" key={link.id}>
                      <Link
                        className="wiki-link wiki-link--unresolved"
                        href={`/campaigns/${campaignId}/entities/new?title=${encodeURIComponent(link.targetText)}`}
                        title={`Create "${link.targetText}"`}
                      >
                        <strong>{link.targetText}</strong>
                      </Link>
                      <span>unresolved from {link.sourceFieldKey}</span>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <p className="quiet-copy">No wiki links from this entity yet.</p>
            )}
          </section>

          <section className="panel compact-panel">
            <p className="section-title">Backlinks</p>
            {backlinks.length > 0 ? (
              <div className="link-list">
                {backlinks.map((link) => (
                  <Link
                    href={`/campaigns/${campaignId}/entities/${link.sourceEntityId}`}
                    key={link.id}
                  >
                    <strong>{link.sourceEntityTitle}</strong>
                    <span>{link.sourceFieldKey}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="quiet-copy">No other entries point here yet.</p>
            )}
          </section>

          <section className="panel compact-panel">
            <p className="section-title">Unresolved from here</p>
            {unresolvedLinks.length > 0 ? (
              <div className="unresolved-list">
                {unresolvedLinks.map((link) => (
                  <div className="unresolved-list-row" key={link.id}>
                    <div>
                      <strong>{link.targetText}</strong>
                      <span>{link.sourceFieldKey}</span>
                    </div>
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
              <p className="quiet-copy">Every wiki link here resolves.</p>
            )}
          </section>

          <form action={archiveEntityAction} className="panel compact-panel archive-panel">
            <input name="campaignId" type="hidden" value={campaignId} />
            <input name="entityId" type="hidden" value={entity.id} />
            <p className="section-title">Archive</p>
            <p>Move this entry out of the active campaign index.</p>
            <button className="realmory-button realmory-button--ghost" type="submit">
              Archive entity
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
}

type ResolvedLinkInfo = {
  entityId: string;
  title: string;
};

const quickEditFieldKeys = new Set([
  "armorClass",
  "charges",
  "clock",
  "conditions",
  "currentHp",
  "influence",
  "prepStatus",
  "relevantNextSession",
  "tempHp",
]);

function EntityOperationalPanels({
  campaignId,
  entityId,
  fields,
  outboundLinks,
  resolvedLinks,
}: {
  campaignId: string;
  entityId: string;
  fields: EntityFieldSummary[];
  outboundLinks: EntityGraphLink[];
  resolvedLinks: Map<string, ResolvedLinkInfo>;
}) {
  const groups = entityFieldGroups
    .map((group) => ({
      ...group,
      fields: fields
        .filter((field) => field.group === group.key)
        .filter((field) => quickEditFieldKeys.has(field.key) || field.value.trim() !== "")
        .toSorted((a, b) => a.sortOrder - b.sortOrder),
    }))
    .filter((group) => group.fields.length > 0);

  if (groups.length === 0) {
    return null;
  }

  return (
    <section className="entity-section">
      <p className="section-title">Details</p>
      <div className="entity-operational-groups">
        {groups.map((group) => (
          <section className="entity-operational-group" key={group.key}>
            <h2>{group.name}</h2>
            <div className="entity-field-grid">
              {group.fields.map((field) => (
                <EntityFieldDisplay
                  campaignId={campaignId}
                  entityId={entityId}
                  field={field}
                  key={field.key}
                  outboundLinks={outboundLinks}
                  resolvedLinks={resolvedLinks}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function EntityFieldDisplay({
  campaignId,
  entityId,
  field,
  outboundLinks,
  resolvedLinks,
}: {
  campaignId: string;
  entityId: string;
  field: EntityFieldSummary;
  outboundLinks: EntityGraphLink[];
  resolvedLinks: Map<string, ResolvedLinkInfo>;
}) {
  if (quickEditFieldKeys.has(field.key)) {
    return <QuickEditField campaignId={campaignId} entityId={entityId} field={field} />;
  }

  if (field.kind === "entity") {
    return (
      <EntityReferenceField campaignId={campaignId} field={field} outboundLinks={outboundLinks} />
    );
  }

  const isWideField = field.kind === "textarea";
  const hasWikiLinks = field.value.includes("[[");

  return (
    <div className={isWideField ? "entity-field entity-field--wide" : "entity-field"}>
      <strong>{field.label}</strong>
      {hasWikiLinks ? (
        <WikiLinkedText campaignId={campaignId} resolvedLinks={resolvedLinks} text={field.value} />
      ) : (
        <span>{formatFieldValue(field) || "Not set"}</span>
      )}
    </div>
  );
}

function EntityReferenceField({
  campaignId,
  field,
  outboundLinks,
}: {
  campaignId: string;
  field: EntityFieldSummary;
  outboundLinks: EntityGraphLink[];
}) {
  const target = readEntityReferenceTarget(field.value);

  if (!target) {
    return (
      <div className="entity-field">
        <strong>{field.label}</strong>
        <span>Not set</span>
      </div>
    );
  }

  const lookupKey = normalizeEntityLookupKey(target);
  const matchedLink = outboundLinks.find(
    (link) => link.sourceFieldKey === `field:${field.key}` && link.targetLookupKey === lookupKey,
  );

  if (matchedLink?.targetEntityId) {
    return (
      <div className="entity-field">
        <strong>{field.label}</strong>
        <Link
          className="wiki-link wiki-link--resolved"
          href={`/campaigns/${campaignId}/entities/${matchedLink.targetEntityId}`}
        >
          {target}
        </Link>
      </div>
    );
  }

  return (
    <div className="entity-field">
      <strong>{field.label}</strong>
      <Link
        className="wiki-link wiki-link--unresolved"
        href={`/campaigns/${campaignId}/entities/new?title=${encodeURIComponent(target)}`}
        title={`Create "${target}"`}
      >
        {target}
      </Link>
    </div>
  );
}

function QuickEditField({
  campaignId,
  entityId,
  field,
}: {
  campaignId: string;
  entityId: string;
  field: EntityFieldSummary;
}) {
  return (
    <form action={updateEntityFieldAction} className="entity-field entity-quick-field">
      <input name="campaignId" type="hidden" value={campaignId} />
      <input name="entityId" type="hidden" value={entityId} />
      <input name="fieldKey" type="hidden" value={field.key} />
      <strong>{field.label}</strong>
      {renderQuickControl(field)}
      <button className="realmory-button realmory-button--secondary" type="submit">
        Save
      </button>
    </form>
  );
}

function renderQuickControl(field: EntityFieldSummary) {
  switch (field.kind) {
    case "counter":
    case "number":
      return (
        <div className="quick-counter">
          <button aria-label={`Decrease ${field.label}`} name="delta" type="submit" value="-1">
            -
          </button>
          <input
            aria-label={field.label}
            defaultValue={field.value}
            max={field.max}
            min={field.min}
            name="value"
            step={field.step ?? 1}
            type="number"
          />
          <button aria-label={`Increase ${field.label}`} name="delta" type="submit" value="1">
            +
          </button>
        </div>
      );
    case "multiselect":
      return (
        <select
          aria-label={field.label}
          defaultValue={splitFieldValues(field.value)}
          multiple
          name="value"
        >
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "select":
      return (
        <select aria-label={field.label} defaultValue={field.value} name="value">
          <option value="">Not set</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "checkbox":
      return (
        <label className="entity-inline-checkbox">
          <input
            defaultChecked={field.value === "true"}
            name="value"
            type="checkbox"
            value="true"
          />
          <span>{field.value === "true" ? "Yes" : "No"}</span>
        </label>
      );
    case "entity":
    case "textarea":
    case "text":
      return <input aria-label={field.label} defaultValue={field.value} name="value" type="text" />;
  }
}

function formatFieldValue(field: EntityFieldSummary) {
  switch (field.kind) {
    case "checkbox":
      return field.value === "true" ? "Yes" : "No";
    case "entity":
      return readEntityReferenceTarget(field.value);
    case "multiselect":
      return splitFieldValues(field.value)
        .map((value) => field.options?.find((option) => option.value === value)?.label ?? value)
        .join(", ");
    case "select":
      return field.options?.find((option) => option.value === field.value)?.label ?? field.value;
    case "counter":
    case "number":
    case "textarea":
    case "text":
      return field.value;
  }
}

function splitFieldValues(value: string) {
  return value
    .split("\n")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function EntityChips({ title, values }: { title: string; values: string[] }) {
  if (values.length === 0) {
    return null;
  }

  return (
    <section className="entity-chip-section">
      <p className="section-title">{title}</p>
      <div className="entity-chip-list">
        {values.map((value) => (
          <span key={value}>{value}</span>
        ))}
      </div>
    </section>
  );
}
