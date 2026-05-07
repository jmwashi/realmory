import { getCampaignForUser, listEntitiesForUser, listEntityTypesForCampaign } from "@realmory/db";
import { entityTypeKeySchema } from "@realmory/domain";
import { X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppShell } from "../../../../app/app-shell";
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
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        userEmail={session.user.email}
        userName={session.user.name}
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        crumbs={[{ label: "Library", href: `/campaigns/${campaignId}` }, "New entry"]}
      >
        <div style={{ padding: "24px 32px 48px", maxWidth: 900, margin: "0 auto" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h1 className="display" style={{ margin: 0, fontSize: 32, lineHeight: 1.1 }}>
                New <em>entry</em>
              </h1>
              <p style={{ margin: "4px 0 0", color: "var(--ink-2)", fontSize: 13 }}>
                Add a person, place, faction, item, or note. Use [[wiki links]] to connect the world.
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

          <EntityForm
            action={createEntityAction}
            campaignId={campaignId}
            entityOptions={entityOptions}
            entityTypes={entityTypes}
            initialTitle={initialTitle}
            initialTypeKey={initialTypeKey}
          />
        </div>
      </AppShell>
    </div>
  );
}
