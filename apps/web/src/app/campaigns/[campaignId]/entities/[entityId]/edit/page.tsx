import {
  getCampaignForUser,
  getEntityForUser,
  listEntitiesForUser,
  listEntityTypesForCampaign,
} from "@realmory/db";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../../../../../app/app-topbar";
import { updateEntityAction } from "../../actions";
import { EntityForm } from "../../entity-form";

type EditEntityPageProps = {
  params: Promise<{
    campaignId: string;
    entityId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function EditEntityPage({ params }: EditEntityPageProps) {
  const { campaignId, entityId } = await params;
  const session = await requireCurrentSession();
  const [campaign, entity, entityTypes, entityOptions] = await Promise.all([
    getCampaignForUser({
      campaignId,
      userId: session.user.id,
    }),
    getEntityForUser({
      campaignId,
      entityId,
      userId: session.user.id,
    }),
    listEntityTypesForCampaign({
      campaignId,
      userId: session.user.id,
    }),
    listEntitiesForUser({
      campaignId,
      userId: session.user.id,
    }),
  ]);

  if (!campaign || !entity) {
    notFound();
  }

  return (
    <main className="app-shell">
      <AppTopbar
        navItems={[
          { href: "/app", label: "Campaigns" },
          { href: `/campaigns/${campaignId}`, label: campaign.campaignName },
          { href: `/campaigns/${campaignId}/entities/${entity.id}`, label: entity.title },
          {
            current: true,
            href: `/campaigns/${campaignId}/entities/${entity.id}/edit`,
            label: "Edit",
          },
        ]}
        userEmail={session.user.email}
        userName={session.user.name}
      />

      <section className="panel entity-editor-panel">
        <div className="entity-editor-header">
          <div>
            <p className="section-title">Edit entity</p>
            <h1>{entity.title}</h1>
            <p>
              Update fields, aliases, tags, private notes, and wiki links for this campaign entry.
            </p>
          </div>
          <Link
            className="realmory-button realmory-button--secondary"
            href={`/campaigns/${campaignId}/entities/${entity.id}`}
          >
            Cancel
          </Link>
        </div>

        <EntityForm
          action={updateEntityAction}
          campaignId={campaignId}
          entity={entity}
          entityOptions={entityOptions.filter((option) => option.id !== entity.id)}
          entityTypes={entityTypes}
        />
      </section>
    </main>
  );
}
