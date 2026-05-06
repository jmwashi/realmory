import { getCampaignForUser } from "@realmory/db";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppTopbar } from "../../../../app/app-topbar";
import { createCustomEntityTypeAction } from "../../entities/actions";
import { EntityTypeForm } from "../entity-type-form";

type NewEntityTypePageProps = {
  params: Promise<{
    campaignId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function NewEntityTypePage({ params }: NewEntityTypePageProps) {
  const { campaignId } = await params;
  const session = await requireCurrentSession();
  const campaign = await getCampaignForUser({
    campaignId,
    userId: session.user.id,
  });

  if (!campaign) {
    notFound();
  }

  return (
    <main className="app-shell">
      <AppTopbar
        navItems={[
          { href: "/app", label: "Campaigns" },
          { href: `/campaigns/${campaignId}`, label: campaign.campaignName },
          { current: true, href: `/campaigns/${campaignId}/entity-types/new`, label: "New type" },
        ]}
        userEmail={session.user.email}
        userName={session.user.name}
      />

      <section className="panel entity-editor-panel">
        <div className="entity-editor-header">
          <div>
            <p className="section-title">Custom entity type</p>
            <h1>Create a new type</h1>
            <p>
              Define a custom entity type for your campaign. Add fields to shape what data entries of
              this type hold.
            </p>
          </div>
          <Link
            className="realmory-button realmory-button--secondary"
            href={`/campaigns/${campaignId}`}
          >
            Cancel
          </Link>
        </div>

        <EntityTypeForm action={createCustomEntityTypeAction} campaignId={campaignId} />
      </section>
    </main>
  );
}
