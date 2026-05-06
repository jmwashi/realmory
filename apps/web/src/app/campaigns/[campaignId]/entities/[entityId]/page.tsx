import {
  getCampaignForUser,
  getEntityBacklinks,
  getEntityForUser,
  getUnresolvedEntityLinks,
} from "@realmory/db";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../../../../app/app-topbar";
import { archiveEntityAction } from "../actions";

type EntityPageProps = {
  params: Promise<{
    campaignId: string;
    entityId: string;
  }>;
};

export const dynamic = "force-dynamic";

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
              <p>{entity.summary || "No summary yet."}</p>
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
                Back
              </Link>
            </div>
          </div>

          <EntityChips title="Aliases" values={entity.aliases} />
          <EntityChips title="Tags" values={entity.tags.map((tag) => `#${tag}`)} />

          {entity.fields.length > 0 ? (
            <section className="entity-section">
              <p className="section-title">{entity.type.name} fields</p>
              <div className="entity-field-grid">
                {entity.fields.map((field) => (
                  <div className="entity-field" key={field.key}>
                    <strong>{field.label}</strong>
                    <span>{field.value || "Not set"}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="entity-section">
            <p className="section-title">Private DM notes</p>
            <div className="entity-notes">{entity.dmNotes || "No private notes yet."}</div>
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
                      <strong>{link.targetText}</strong>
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
                  <div key={link.id}>
                    <strong>{link.targetText}</strong>
                    <span>{link.sourceFieldKey}</span>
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
