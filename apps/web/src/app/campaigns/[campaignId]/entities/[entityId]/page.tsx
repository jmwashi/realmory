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
import { Archive, EyeOff, Link as LinkIcon, Pencil, Save } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";

import { AppShell } from "../../../../app/app-shell";
import { archiveEntityAction, updateEntityFieldAction } from "../actions";
import { buildResolvedLinksMap, WikiLinkedText } from "../wiki-linked-text";

type EntityPageProps = {
  params: Promise<{
    campaignId: string;
    entityId: string;
  }>;
};

export const dynamic = "force-dynamic";

type ResolvedLinkInfo = {
  entityId: string;
  title: string;
};

const quickEditFieldKeys = new Set([
  "armorClass",
  "charges",
  "clock",
  "combatReady",
  "conditions",
  "currentHp",
  "influence",
  "prepStatus",
  "relevantNextSession",
  "tempHp",
]);

// Ability score keys in display order
const abilityKeys = ["str", "dex", "con", "int", "wis", "cha"] as const;

// Keys shown in the stat block detail grid (below ability scores)
const statBlockDetailKeys = new Set(["speed", "senses", "languages", "savingThrows", "skills", "challengeRating"]);

// Keys shown in the character vitals bar
const vitalKeys = new Set(["currentHp", "maxHp", "armorClass", "initiativeModifier", "tempHp"]);

// All combat keys that belong in the stat block (don't show in generic fields panel)
const statBlockKeys = new Set([
  ...abilityKeys,
  ...statBlockDetailKeys,
  ...vitalKeys,
  "challengeRating",
]);

function abilityModifier(score: number): string {
  const mod = Math.floor((score - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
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

  const [backlinks] = await Promise.all([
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
  const fieldByKey = new Map(entity.fields.map((f) => [f.key, f]));
  const isCharacter = entity.type.key === "character";
  const isCombatReady = isCharacter && fieldByKey.get("combatReady")?.value === "true";

  return (
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        userEmail={session.user.email}
        userName={session.user.name}
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        crumbs={[
          { label: "Library", href: `/campaigns/${campaignId}` },
          { label: entity.type.name + "s", href: `/campaigns/${campaignId}?type=${entity.type.key}` },
          entity.title,
        ]}
      >
        <div style={{ padding: "24px 32px 48px", maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
            {/* Main column */}
            <div>
              {/* Header panel */}
              <div className="panel" style={{ padding: "22px 24px", marginBottom: 16 }}>
                <div style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "center" }}>
                  <span className="pill brass">{entity.type.name}</span>
                  {isCharacter && isCombatReady && <span className="pill rust">Combat</span>}
                  {entity.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="pill muted">{tag}</span>
                  ))}
                  <span style={{ flex: 1 }} />
                  <Link href={`/campaigns/${campaignId}/entities/${entity.id}/edit`} className="btn sm" style={{ textDecoration: "none" }}>
                    <Pencil size={12} /> Edit
                  </Link>
                </div>

                <h1 className="display" style={{ margin: 0, fontSize: 36, lineHeight: 1.05 }}>
                  {entity.title}
                </h1>

                {entity.aliases.length > 0 && (
                  <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 4, fontStyle: "italic" }}>
                    aka {entity.aliases.join(", ")}
                  </div>
                )}

                {entity.summary && (
                  <p style={{ margin: "8px 0 0", color: "var(--ink-2)", fontSize: 13.5, lineHeight: 1.6 }}>
                    <WikiLinkedText campaignId={campaignId} resolvedLinks={resolvedLinks} text={entity.summary} />
                  </p>
                )}

                {/* Vitals row — characters with combat */}
                {isCombatReady && (
                  <CharacterVitals fieldByKey={fieldByKey} />
                )}
              </div>

              {/* Stat block — only for combat-ready characters */}
              {isCombatReady && (
                <CharacterStatBlock
                  campaignId={campaignId}
                  entityId={entity.id}
                  fieldByKey={fieldByKey}
                  fields={entity.fields}
                />
              )}

              {/* Character identity / description fields */}
              {isCharacter ? (
                <CharacterFieldPanels
                  campaignId={campaignId}
                  entityId={entity.id}
                  fields={entity.fields}
                  isCombatReady={isCombatReady}
                  outboundLinks={entity.outboundLinks}
                  resolvedLinks={resolvedLinks}
                />
              ) : (
                <EntityOperationalPanels
                  campaignId={campaignId}
                  entityId={entity.id}
                  fields={entity.fields}
                  outboundLinks={entity.outboundLinks}
                  resolvedLinks={resolvedLinks}
                />
              )}

              {/* DM Notes callout */}
              {entity.dmNotes && (
                <div className="panel" style={{ padding: 24, marginBottom: 16 }}>
                  <div className="eyebrow" style={{ marginBottom: 12 }}>Private DM notes</div>
                  <div style={{ padding: "12px 14px", borderLeft: "2px solid var(--brass)", background: "var(--brass-tint)", borderRadius: "0 6px 6px 0", fontSize: 13.5, lineHeight: 1.65 }}>
                    <WikiLinkedText campaignId={campaignId} resolvedLinks={resolvedLinks} text={entity.dmNotes} />
                  </div>
                </div>
              )}
            </div>

            {/* Right rail */}
            <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
              {/* Visibility */}
              <div className="panel" style={{ padding: 16 }}>
                <div className="eyebrow" style={{ marginBottom: 10 }}>Visibility</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", border: "1px solid var(--line)", borderRadius: 6, background: "var(--bg-2)" }}>
                  <EyeOff size={13} />
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>DM-only</span>
                </div>
              </div>

              {/* Linked */}
              {entity.outboundLinks.length > 0 && (
                <div className="panel" style={{ padding: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <span className="eyebrow">Linked</span>
                    <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>{entity.outboundLinks.length}</span>
                  </div>
                  {entity.outboundLinks.slice(0, 8).map((link, i) => (
                    <div key={link.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderTop: i > 0 ? "1px solid var(--line)" : "none" }}>
                      <LinkIcon size={11} style={{ color: "var(--ink-3)", flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {link.targetEntityId ? (
                          <Link href={`/campaigns/${campaignId}/entities/${link.targetEntityId}`} style={{ fontSize: 12.5, fontWeight: 600, color: "var(--accent)", textDecoration: "none" }}>
                            {link.targetText}
                          </Link>
                        ) : (
                          <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-3)" }}>{link.targetText}</span>
                        )}
                        <div style={{ fontSize: 10.5, color: "var(--ink-4)" }}>{link.sourceFieldKey.replace("field:", "")}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Backlinks */}
              <div className="panel" style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span className="eyebrow">Backlinks</span>
                  <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>{backlinks.length}</span>
                </div>
                {backlinks.length > 0 ? (
                  backlinks.slice(0, 8).map((link, i) => (
                    <Link key={link.id} href={`/campaigns/${campaignId}/entities/${link.sourceEntityId}`} style={{ display: "block", padding: "7px 0", borderTop: i > 0 ? "1px solid var(--line)" : "none", textDecoration: "none", color: "inherit" }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600 }}>{link.sourceEntityTitle}</div>
                      <div style={{ fontSize: 10.5, color: "var(--ink-4)", fontStyle: "italic" }}>{link.sourceFieldKey.replace("field:", "")}</div>
                    </Link>
                  ))
                ) : (
                  <p style={{ margin: 0, fontSize: 11.5, color: "var(--ink-4)" }}>No other entries point here yet.</p>
                )}
              </div>

              {/* Archive */}
              <form action={archiveEntityAction} className="panel" style={{ padding: 16 }}>
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="entityId" type="hidden" value={entity.id} />
                <div className="eyebrow" style={{ marginBottom: 8 }}>Danger zone</div>
                <p style={{ margin: "0 0 10px", fontSize: 11.5, color: "var(--ink-3)" }}>Remove from the active campaign index.</p>
                <button className="btn ghost sm" type="submit" style={{ color: "var(--rust)" }}>
                  <Archive size={12} /> Archive entity
                </button>
              </form>
            </div>
          </div>
        </div>
      </AppShell>
    </div>
  );
}

/* ── Character-specific components ────────────────────────── */

function CharacterVitals({ fieldByKey }: { fieldByKey: Map<string, EntityFieldSummary> }) {
  const hp = fieldByKey.get("currentHp")?.value;
  const maxHp = fieldByKey.get("maxHp")?.value;
  const ac = fieldByKey.get("armorClass")?.value;
  const init = fieldByKey.get("initiativeModifier")?.value;
  const cr = fieldByKey.get("challengeRating")?.value;
  const attitude = fieldByKey.get("attitude");
  const attitudeLabel = attitude?.options?.find((o) => o.value === attitude.value)?.label;

  const vitals = [
    hp || maxHp ? { label: "HP", value: `${hp || "?"}/${maxHp || "?"}`, tone: "rust" } : null,
    ac ? { label: "AC", value: ac, tone: "" } : null,
    init ? { label: "INIT", value: init, tone: "" } : null,
    cr ? { label: "CR", value: cr, tone: "brass" } : null,
    attitudeLabel ? { label: "ATTITUDE", value: attitudeLabel, tone: attitudeLabel === "Hostile" ? "rust" : "" } : null,
  ].filter(Boolean) as { label: string; value: string; tone: string }[];

  if (vitals.length === 0) return null;

  return (
    <div style={{ display: "flex", gap: 18, marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
      {vitals.map((v) => (
        <div key={v.label}>
          <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 2 }}>{v.label}</div>
          <div className="mono" style={{ fontSize: 18, fontWeight: 600, color: v.tone === "rust" ? "var(--rust)" : v.tone === "brass" ? "var(--brass)" : "var(--ink)" }}>
            {v.value}
          </div>
        </div>
      ))}
    </div>
  );
}

function CharacterStatBlock({
  campaignId,
  entityId,
  fieldByKey,
  fields,
}: {
  campaignId: string;
  entityId: string;
  fieldByKey: Map<string, EntityFieldSummary>;
  fields: EntityFieldSummary[];
}) {
  const hasAnyAbility = abilityKeys.some((key) => fieldByKey.get(key)?.value);

  if (!hasAnyAbility) return null;

  const detailFields = fields
    .filter((f) => statBlockDetailKeys.has(f.key) && f.value.trim())
    .toSorted((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="panel" style={{ padding: 22, marginBottom: 16 }}>
      <div className="eyebrow" style={{ marginBottom: 14 }}>Statblock</div>

      {/* 6-column ability scores */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
        {abilityKeys.map((key) => {
          const field = fieldByKey.get(key);
          const score = field?.value ? parseInt(field.value, 10) : null;
          return (
            <div key={key} style={{
              padding: "10px 8px",
              border: "1px solid var(--line)",
              borderRadius: 6,
              textAlign: "center",
              background: "var(--bg-2)",
            }}>
              <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 2 }}>{key.toUpperCase()}</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>
                {score ?? "—"}
              </div>
              <div className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                {score ? abilityModifier(score) : "—"}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail fields grid */}
      {detailFields.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14, marginTop: 16 }}>
          {detailFields.map((field) => (
            <div key={field.key}>
              <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 4 }}>{field.label}</div>
              <div style={{ fontSize: 13, color: "var(--ink)" }}>{field.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Quick-edit HP/AC/Init counters */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
        {["currentHp", "tempHp", "armorClass"].map((key) => {
          const field = fieldByKey.get(key);
          if (!field) return null;
          return <QuickEditField key={key} campaignId={campaignId} entityId={entityId} field={field} />;
        })}
      </div>
    </div>
  );
}

function CharacterFieldPanels({
  campaignId,
  entityId,
  fields,
  isCombatReady,
  outboundLinks,
  resolvedLinks,
}: {
  campaignId: string;
  entityId: string;
  fields: EntityFieldSummary[];
  isCombatReady: boolean;
  outboundLinks: EntityGraphLink[];
  resolvedLinks: Map<string, ResolvedLinkInfo>;
}) {
  // For combat-ready characters, stat block keys are handled separately
  const skipKeys = isCombatReady ? statBlockKeys : new Set<string>();
  // Also skip combatReady itself — it's shown as a pill in the header
  skipKeys.add("combatReady");

  // Description fields (appearance, personality, backstory)
  const descriptionFields = fields
    .filter((f) => f.group === "description" && !skipKeys.has(f.key) && f.value.trim())
    .toSorted((a, b) => a.sortOrder - b.sortOrder);

  // Identity fields (role, location, faction, species, occupation, attitude)
  const identityFields = fields
    .filter((f) => f.group === "identity" && !skipKeys.has(f.key) && (quickEditFieldKeys.has(f.key) || f.value.trim()))
    .toSorted((a, b) => a.sortOrder - b.sortOrder);

  // Combat fields not already in stat block
  const combatFields = isCombatReady
    ? fields
        .filter((f) => f.group === "combat" && !skipKeys.has(f.key) && !vitalKeys.has(f.key) && (quickEditFieldKeys.has(f.key) || f.value.trim()))
        .toSorted((a, b) => a.sortOrder - b.sortOrder)
    : [];

  // Session ops fields
  const sessionOpsFields = fields
    .filter((f) => f.group === "sessionOps" && (quickEditFieldKeys.has(f.key) || f.value.trim()))
    .toSorted((a, b) => a.sortOrder - b.sortOrder);

  // Secrets + player-facing
  const secretFields = fields
    .filter((f) => f.group === "secrets" && f.value.trim())
    .toSorted((a, b) => a.sortOrder - b.sortOrder);

  const playerFacingFields = fields
    .filter((f) => f.group === "playerFacing" && f.value.trim())
    .toSorted((a, b) => a.sortOrder - b.sortOrder);

  return (
    <>
      {/* Identity panel */}
      {identityFields.length > 0 && (
        <div className="panel" style={{ padding: 22, marginBottom: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Identity</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
            {identityFields.map((field) => (
              <EntityFieldDisplay
                key={field.key}
                campaignId={campaignId}
                entityId={entityId}
                field={field}
                outboundLinks={outboundLinks}
                resolvedLinks={resolvedLinks}
              />
            ))}
          </div>
        </div>
      )}

      {/* Combat operations (conditions, resources, spellcasting, etc.) */}
      {combatFields.length > 0 && (
        <div className="panel" style={{ padding: 22, marginBottom: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Combat</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
            {combatFields.map((field) => (
              <EntityFieldDisplay
                key={field.key}
                campaignId={campaignId}
                entityId={entityId}
                field={field}
                outboundLinks={outboundLinks}
                resolvedLinks={resolvedLinks}
              />
            ))}
          </div>
        </div>
      )}

      {/* Description panel */}
      {descriptionFields.length > 0 && (
        <div className="panel" style={{ padding: 24, marginBottom: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Description</div>
          <div style={{ fontSize: 14, lineHeight: 1.7, color: "var(--ink)" }}>
            {descriptionFields.map((field) => (
              <div key={field.key} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-3)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  {field.label}
                </div>
                <div>
                  {field.value.includes("[[") ? (
                    <WikiLinkedText campaignId={campaignId} resolvedLinks={resolvedLinks} text={field.value} />
                  ) : (
                    field.value
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Session ops */}
      {sessionOpsFields.length > 0 && (
        <div className="panel" style={{ padding: 22, marginBottom: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Session ops</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
            {sessionOpsFields.map((field) => (
              <EntityFieldDisplay
                key={field.key}
                campaignId={campaignId}
                entityId={entityId}
                field={field}
                outboundLinks={outboundLinks}
                resolvedLinks={resolvedLinks}
              />
            ))}
          </div>
        </div>
      )}

      {/* Secrets */}
      {secretFields.length > 0 && (
        <div className="panel" style={{ padding: 22, marginBottom: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Secrets</div>
          <div style={{ display: "grid", gap: 10 }}>
            {secretFields.map((field) => (
              <EntityFieldDisplay
                key={field.key}
                campaignId={campaignId}
                entityId={entityId}
                field={field}
                outboundLinks={outboundLinks}
                resolvedLinks={resolvedLinks}
              />
            ))}
          </div>
        </div>
      )}

      {/* Player-facing */}
      {playerFacingFields.length > 0 && (
        <div className="panel" style={{ padding: 22, marginBottom: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Player-facing</div>
          <div style={{ display: "grid", gap: 10 }}>
            {playerFacingFields.map((field) => (
              <EntityFieldDisplay
                key={field.key}
                campaignId={campaignId}
                entityId={entityId}
                field={field}
                outboundLinks={outboundLinks}
                resolvedLinks={resolvedLinks}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

/* ── Generic entity components (non-character types) ──────── */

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

  if (groups.length === 0) return null;

  return (
    <div className="panel" style={{ padding: 22, marginBottom: 16 }}>
      <div className="eyebrow" style={{ marginBottom: 14 }}>Fields</div>
      {groups.map((group, gi) => (
        <div key={group.key} style={{ marginBottom: gi < groups.length - 1 ? 18 : 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)", marginBottom: 8 }}>{group.name}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
            {group.fields.map((field) => (
              <EntityFieldDisplay
                key={field.key}
                campaignId={campaignId}
                entityId={entityId}
                field={field}
                outboundLinks={outboundLinks}
                resolvedLinks={resolvedLinks}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Shared field display components ──────────────────────── */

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
    return <EntityReferenceField campaignId={campaignId} field={field} outboundLinks={outboundLinks} />;
  }

  const hasWikiLinks = field.value.includes("[[");

  return (
    <div style={{ gridColumn: field.kind === "textarea" ? "1 / -1" : undefined }}>
      <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 4 }}>{field.label}</div>
      <div style={{ fontSize: 13, color: "var(--ink)" }}>
        {hasWikiLinks ? (
          <WikiLinkedText campaignId={campaignId} resolvedLinks={resolvedLinks} text={field.value} />
        ) : (
          formatFieldValue(field) || <span style={{ color: "var(--ink-4)" }}>Not set</span>
        )}
      </div>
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
      <div>
        <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 4 }}>{field.label}</div>
        <div style={{ fontSize: 13, color: "var(--ink-4)" }}>Not set</div>
      </div>
    );
  }

  const lookupKey = normalizeEntityLookupKey(target);
  const matchedLink = outboundLinks.find(
    (link) => link.sourceFieldKey === `field:${field.key}` && link.targetLookupKey === lookupKey,
  );

  return (
    <div>
      <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 4 }}>{field.label}</div>
      {matchedLink?.targetEntityId ? (
        <Link href={`/campaigns/${campaignId}/entities/${matchedLink.targetEntityId}`} style={{ fontSize: 13, color: "var(--accent)", textDecoration: "underline", textDecorationColor: "var(--line-2)", textUnderlineOffset: 2 }}>
          {target}
        </Link>
      ) : (
        <span style={{ fontSize: 13, color: "var(--ink-3)", borderBottom: "1px dashed var(--ink-4)" }}>{target}</span>
      )}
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
    <form action={updateEntityFieldAction} style={{ display: "grid", gap: 4 }}>
      <input name="campaignId" type="hidden" value={campaignId} />
      <input name="entityId" type="hidden" value={entityId} />
      <input name="fieldKey" type="hidden" value={field.key} />
      <div className="eyebrow" style={{ fontSize: 9.5 }}>{field.label}</div>
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        {renderQuickControl(field)}
        <button className="btn sm" type="submit"><Save size={11} /></button>
      </div>
    </form>
  );
}

function renderQuickControl(field: EntityFieldSummary) {
  switch (field.kind) {
    case "counter":
    case "number":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "28px 54px 28px", gap: 2 }}>
          <button className="btn sm" name="delta" type="submit" value="-1" style={{ padding: 0, justifyContent: "center" }}>-</button>
          <input
            defaultValue={field.value}
            max={field.max}
            min={field.min}
            name="value"
            step={field.step ?? 1}
            type="number"
            style={{ textAlign: "center", height: 26 }}
          />
          <button className="btn sm" name="delta" type="submit" value="1" style={{ padding: 0, justifyContent: "center" }}>+</button>
        </div>
      );
    case "multiselect":
      return (
        <select defaultValue={splitFieldValues(field.value)} multiple name="value" style={{ height: "auto", minHeight: 50 }}>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      );
    case "select":
      return (
        <select defaultValue={field.value} name="value">
          <option value="">Not set</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      );
    case "checkbox":
      return (
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
          <input defaultChecked={field.value === "true"} name="value" type="checkbox" value="true" />
          {field.value === "true" ? "Yes" : "No"}
        </label>
      );
    default:
      return <input defaultValue={field.value} name="value" type="text" style={{ height: 26, fontSize: 12.5 }} />;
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
    default:
      return field.value;
  }
}

function splitFieldValues(value: string) {
  return value.split("\n").map((entry) => entry.trim()).filter(Boolean);
}
