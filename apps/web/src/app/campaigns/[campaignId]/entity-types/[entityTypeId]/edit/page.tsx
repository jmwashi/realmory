import { getCampaignForUser, getEntityTypeForCampaign } from "@realmory/db";
import { X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppShell } from "../../../../../app/app-shell";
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
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        userEmail={session.user.email}
        userName={session.user.name}
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        crumbs={[{ label: "Library", href: `/campaigns/${campaignId}` }, "Types", entityType.name, "Edit"]}
      >
        <div style={{ padding: "24px 32px 48px", maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h1 className="display" style={{ margin: 0, fontSize: 32, lineHeight: 1.1 }}>
                Edit <em>{entityType.name}</em>
              </h1>
              <p style={{ margin: "4px 0 0", color: "var(--ink-2)", fontSize: 13 }}>
                Update the name, description, and field definitions.
              </p>
            </div>
            <Link
              href={`/campaigns/${campaignId}`}
              className="btn ghost sm"
              style={{ textDecoration: "none" }}
            >
              <X size={13} /> Cancel
            </Link>
          </div>

          <EntityTypeForm
            action={updateCustomEntityTypeAction}
            campaignId={campaignId}
            entityType={entityType}
          />
        </div>
      </AppShell>
    </div>
  );
}
