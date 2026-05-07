import {
  getCampaignForUser,
  getEntityForUser,
  listEntitiesForUser,
  listEntityTypesForCampaign,
} from "@realmory/db";
import { X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppShell } from "../../../../../app/app-shell";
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
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        userEmail={session.user.email}
        userName={session.user.name}
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        crumbs={[
          { label: "Library", href: `/campaigns/${campaignId}` },
          { label: entity.title, href: `/campaigns/${campaignId}/entities/${entity.id}` },
          "Edit",
        ]}
      >
        <div style={{ padding: "24px 32px 48px", maxWidth: 900, margin: "0 auto" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h1 className="display" style={{ margin: 0, fontSize: 32, lineHeight: 1.1 }}>
                Edit <em>{entity.title}</em>
              </h1>
              <p style={{ margin: "4px 0 0", color: "var(--ink-2)", fontSize: 13 }}>
                Update fields, aliases, tags, and wiki links.
              </p>
            </div>
            <Link
              href={`/campaigns/${campaignId}/entities/${entity.id}`}
              className="btn ghost sm"
              style={{ textDecoration: "none" }}
            >
              <X size={13} /> Cancel
            </Link>
          </div>

          <EntityForm
            action={updateEntityAction}
            campaignId={campaignId}
            entity={entity}
            entityOptions={entityOptions.filter((option) => option.id !== entity.id)}
            entityTypes={entityTypes}
          />
        </div>
      </AppShell>
    </div>
  );
}
