import { getCampaignForUser, listEntitiesForUser, listEntityTypesForCampaign } from "@realmory/db";
import { entityTypeKeySchema } from "@realmory/domain";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../../../../app/app-topbar";
import { createEntityAction } from "../actions";
import { EntityForm } from "../entity-form";

type NewEntityPageProps = {
  params: Promise<{
    campaignId: string;
  }>;
  searchParams?: Promise<{
    title?: string;
    type?: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function NewEntityPage({ params, searchParams }: NewEntityPageProps) {
  const { campaignId } = await params;
  const search = searchParams ? await searchParams : {};
  const initialTypeKey = entityTypeKeySchema.safeParse(search.type).data;
  const initialTitle = search.title?.trim() || undefined;
  const session = await requireCurrentSession();
  const campaign = await getCampaignForUser({
    campaignId,
    userId: session.user.id,
  });

  if (!campaign) {
    notFound();
  }

  const [entityTypes, entityOptions] = await Promise.all([
    listEntityTypesForCampaign({
      campaignId,
      userId: session.user.id,
    }),
    listEntitiesForUser({
      campaignId,
      userId: session.user.id,
    }),
  ]);

  return (
    <main className="app-shell">
      <AppTopbar
        navItems={[
          { href: "/app", label: "Campaigns" },
          { href: `/campaigns/${campaignId}`, label: campaign.campaignName },
          { current: true, href: `/campaigns/${campaignId}/entities/new`, label: "New entity" },
        ]}
        userEmail={session.user.email}
        userName={session.user.name}
      />

      <section className="panel entity-editor-panel">
        <div className="entity-editor-header">
          <div>
            <p className="section-title">New campaign entity</p>
            <h1>Create an entry</h1>
            <p>
              Add a person, place, faction, item, rule, note, or mystery. Use wiki links like
              [[Brass Gate]] to connect the world.
            </p>
          </div>
          <Link
            className="realmory-button realmory-button--secondary"
            href={`/campaigns/${campaignId}`}
          >
            Cancel
          </Link>
        </div>

        <EntityForm
          action={createEntityAction}
          campaignId={campaignId}
          entityOptions={entityOptions}
          entityTypes={entityTypes}
          initialTitle={initialTitle}
          initialTypeKey={initialTypeKey}
        />
      </section>
    </main>
  );
}
