import {
  countEntitiesByType,
  getCampaignForUser,
  getUnresolvedEntityLinks,
  listCampaignsForUser,
  listEntitiesForUser,
  listEntityTagsForCampaign,
  listEntityTypesForCampaign,
  type EntityFieldSummary,
  type EntitySummary,
} from "@realmory/db";
import { prepStatusFieldOptions } from "@realmory/domain";
import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";
import { FlairDropCapFrame, FlairFleuron } from "@/components/flair";

import { AppShell } from "../../app/app-shell";
import { TagFilter } from "./tag-filter";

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

const TYPE_TONES: Record<string, string> = {
  character: "brass",
  location: "slate",
  item: "",
  faction: "rust",
  lore: "brass",
  note: "slate",
};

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

  const entityTypes = await listEntityTypesForCampaign({
    campaignId,
    userId: session.user.id,
  });
  const selectedType = entityTypes.find((type) => type.key === search.type)?.key;
  const query = search.q?.trim() ?? "";
  const selectedPrepStatus = prepStatusFieldOptions.find((option) => option.value === search.prep);
  const selectedTags = (search.tag ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const onlyUnresolved = search.unresolved === "true";
  const relevantNextSession = search.next === "true";
  const [entities, , tags, entityCounts, allCampaigns] = await Promise.all([
    listEntitiesForUser({
      campaignId,
      ...(selectedPrepStatus ? { prepStatus: selectedPrepStatus.value } : {}),
      query,
      ...(relevantNextSession ? { relevantNextSession: true } : {}),
      ...(selectedTags.length > 0 ? { tags: selectedTags } : {}),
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
    listCampaignsForUser(session.user.id),
  ]);
  const totalEntities = Array.from(entityCounts.values()).reduce(
    (total, count) => total + count,
    0,
  );

  return (
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        userEmail={session.user.email}
        userName={session.user.name}
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        campaigns={allCampaigns.map((c) => ({ id: c.campaignId, name: c.campaignName }))}
        crumbs={["Library"]}
      >
        <div style={{ padding: "24px 32px 48px", maxWidth: 1280, margin: "0 auto", position: "relative" }}>
          {/* Watermark */}
          <div className="flair-watermark" style={{ top: 120, right: 80, color: "var(--brass)", opacity: 0.06 }}>
            <FlairDropCapFrame size={110} />
          </div>

          {/* Header */}
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h1 className="display" style={{ margin: 0, fontSize: 46, lineHeight: 1.02, color: "var(--ink)", letterSpacing: "-0.015em" }}>
                The <em>Library</em>
              </h1>
              <div style={{ margin: "8px 0 4px", color: "var(--brass)" }}>
                <FlairFleuron width={140} />
              </div>
              <p style={{ margin: "4px 0 0", color: "var(--ink-2)", fontSize: 13.5 }}>
                {totalEntities} {totalEntities === 1 ? "entry" : "entries"} · linked, tagged, and ready to recall.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <Link href={`/campaigns/${campaignId}/entities/new`} className="btn primary" style={{ textDecoration: "none" }}>
                <Plus size={13} /> New entry
              </Link>
            </div>
          </div>

          {/* Toolbar */}
          <div className="panel" style={{ padding: "10px 12px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {/* Type tabs */}
            <div style={{ display: "flex", gap: 4, padding: 3, border: "1px solid var(--line)", borderRadius: 7, background: "var(--bg-2)" }}>
              <TypeTab href={`/campaigns/${campaignId}`} active={!selectedType} label="All" count={totalEntities} />
              {entityTypes.slice(0, 6).map((type) => (
                <TypeTab
                  key={type.key}
                  href={`/campaigns/${campaignId}?type=${type.key}`}
                  active={selectedType === type.key}
                  label={type.name}
                  count={entityCounts.get(type.key) ?? 0}
                />
              ))}
            </div>

            <div style={{ flex: 1 }} />

            {/* Tag filter popover */}
            <TagFilter allTags={tags} campaignId={campaignId} />

            {/* Search */}
            <form action={`/campaigns/${campaignId}`} method="get" style={{ display: "flex", gap: 4, alignItems: "center" }}>
              {selectedType && <input type="hidden" name="type" value={selectedType} />}
              {selectedTags.length > 0 && <input type="hidden" name="tag" value={selectedTags.join(",")} />}
              <div style={{ position: "relative" }}>
                <Search size={12} style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", color: "var(--ink-4)" }} />
                <input
                  type="text"
                  name="q"
                  defaultValue={query}
                  placeholder="Search…"
                  style={{ width: 150, height: 28, fontSize: 12, paddingLeft: 26 }}
                />
              </div>
            </form>
          </div>

          {/* Active filters feedback */}
          {(query || selectedTags.length > 0 || onlyUnresolved || relevantNextSession) && (
            <div style={{ display: "flex", gap: 6, marginBottom: 12, alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "var(--ink-3)" }}>
                Showing {entities.length} result{entities.length !== 1 ? "s" : ""}
              </span>
              {query && <span className="chip" style={{ fontSize: 10 }}>&ldquo;{query}&rdquo;</span>}
              {selectedTags.map((t) => (
                <span key={t} className="chip" style={{ fontSize: 10 }}>{t}</span>
              ))}
              <Link
                href={`/campaigns/${campaignId}${selectedType ? `?type=${selectedType}` : ""}`}
                style={{ fontSize: 11, color: "var(--accent)", marginLeft: 4 }}
              >
                Clear filters
              </Link>
            </div>
          )}

          {/* Entity Grid */}
          {entities.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {entities.map((entity) => (
                <EntityCard key={entity.id} entity={entity} campaignId={campaignId} />
              ))}
            </div>
          ) : (
            <div className="panel" style={{ padding: 32, textAlign: "center" }}>
              <div className="eyebrow" style={{ marginBottom: 8 }}>No matching entries</div>
              <p style={{ margin: "0 0 16px", color: "var(--ink-2)", fontSize: 13.5 }}>
                {query || selectedTags.length > 0
                  ? "No entries match your current filters."
                  : "Create the first character, location, or note for this campaign."}
              </p>
              <Link href={`/campaigns/${campaignId}/entities/new`} className="btn primary" style={{ textDecoration: "none" }}>
                <Plus size={13} /> New entry
              </Link>
            </div>
          )}
        </div>
      </AppShell>
    </div>
  );
}

function TypeTab({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      className="btn ghost sm"
      style={{
        background: active ? "var(--panel)" : "transparent",
        borderColor: active ? "var(--line-2)" : "transparent",
        color: active ? "var(--ink)" : "var(--ink-2)",
        textTransform: "capitalize" as const,
        height: 24,
        padding: "0 10px",
        fontSize: 11.5,
        textDecoration: "none",
      }}
    >
      {label}
      <span className="mono" style={{ marginLeft: 6, color: "var(--ink-3)", fontSize: 10.5 }}>
        {count}
      </span>
    </Link>
  );
}

function EntityCard({ entity, campaignId }: { entity: EntitySummary; campaignId: string }) {
  const tone = TYPE_TONES[entity.type.key] ?? "";
  const chips = buildOperationalChips(entity.fields);
  const summaryText = entity.summary ? stripWikiLinks(entity.summary) : null;

  return (
    <Link
      href={`/campaigns/${campaignId}/entities/${entity.id}`}
      className="panel"
      style={{
        padding: 16, cursor: "pointer", display: "grid", gap: 10,
        gridTemplateRows: "auto auto 1fr auto", textDecoration: "none", color: "inherit",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className={`pill ${tone}`}>{entity.type.name}</span>
        {chips.length > 0 && (
          <span className="mono" style={{ fontSize: 10.5, color: "var(--rust)" }}>
            {chips[0]}
          </span>
        )}
      </div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>{entity.title}</div>
        {entity.aliases.length > 0 && (
          <div style={{ fontSize: 11.5, color: "var(--ink-4)", marginTop: 1, fontStyle: "italic" }}>
            {entity.aliases.slice(0, 2).join(", ")}
          </div>
        )}
      </div>
      <p style={{
        margin: 0, color: "var(--ink-2)", fontSize: 12.5, lineHeight: 1.55,
        display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" as const, overflow: "hidden",
      }}>
        {summaryText || "No summary yet."}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 5 }}>
        {entity.tags.slice(0, 3).map((t) => (
          <span key={t} className="chip" style={{ padding: "1px 6px", fontSize: 10.5 }}>{t}</span>
        ))}
      </div>
    </Link>
  );
}

function buildOperationalChips(fields: EntityFieldSummary[]) {
  const fieldByKey = new Map(fields.map((field) => [field.key, field]));
  const currentHp = fieldByKey.get("currentHp")?.value;
  const maxHp = fieldByKey.get("maxHp")?.value;
  const armorClass = fieldByKey.get("armorClass")?.value;
  const chips: string[] = [];

  if (currentHp || maxHp) {
    chips.push(`HP ${currentHp || "?"}/${maxHp || "?"}`);
  }
  if (armorClass) {
    chips.push(`AC ${armorClass}`);
  }
  return chips.slice(0, 3);
}

function stripWikiLinks(text: string): string {
  return text.replace(
    /\[\[([^\]\n|]+?)(?:\|([^\]\n]+?))?\]\]/g,
    (_match: string, target: string, label: string | undefined) => label ?? target,
  );
}
