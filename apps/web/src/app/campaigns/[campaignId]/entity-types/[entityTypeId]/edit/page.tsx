import { getCampaignForUser, getEntityTypeForCampaign } from "@realmory/db";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../../../../../app/app-topbar";
import { updateCustomEntityTypeAction } from "../../../entities/actions";
import { EntityTypeForm } from "../../entity-type-form";

type EditEntityTypePageProps = {
  params: Promise<{
    campaignId: string;
    entityTypeId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function EditEntityTypePage({ params }: EditEntityTypePageProps) {
  const { campaignId, entityTypeId } = await params;
  const session = await requireCurrentSession();
  const [campaign, entityType] = await Promise.all([
    getCampaignForUser({
      campaignId,
      userId: session.user.id,
    }),
    getEntityTypeForCampaign({
      campaignId,
      entityTypeId,
      userId: session.user.id,
    }),
  ]);

  if (!campaign || !entityType || entityType.isCore) {
    notFound();
  }

  return (
    <main className="app-shell">
      <AppTopbar
        navItems={[
          { href: "/app", label: "Campaigns" },
          { href: `/campaigns/${campaignId}`, label: campaign.campaignName },
          {
            current: true,
            href: `/campaigns/${campaignId}/entity-types/${entityTypeId}/edit`,
            label: `Edit ${entityType.name}`,
          },
        ]}
        userEmail={session.user.email}
        userName={session.user.name}
      />

      <section className="panel entity-editor-panel">
        <div className="entity-editor-header">
          <div>
            <p className="section-title">Edit custom type</p>
            <h1>{entityType.name}</h1>
            <p>Update the name, description, and field definitions for this custom entity type.</p>
          </div>
          <Link
            className="realmory-button realmory-button--secondary"
            href={`/campaigns/${campaignId}`}
          >
            Cancel
          </Link>
        </div>

        <EntityTypeForm
          action={updateCustomEntityTypeAction}
          campaignId={campaignId}
          entityType={entityType}
        />
      </section>
    </main>
  );
}
