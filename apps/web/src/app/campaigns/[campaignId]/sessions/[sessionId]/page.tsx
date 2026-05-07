import type { EntitySummary, SessionReferenceSummary } from "@realmory/db";
import {
  getCampaignForUser,
  getCampaignSessionForUser,
  listCampaignsForUser,
  listEntitiesForUser,
  type SessionSceneSummary,
} from "@realmory/db";
import { Anchor, CalendarClock, Play, Plus, Save, Trash2, X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireCurrentSession } from "@/lib/auth";
import { listCombatReadyCharacters } from "@/lib/combat-ready";
import { SessionScratchpadEditor } from "@/components/session-scratchpad-editor";

import { AppShell } from "../../../../app/app-shell";
import { WikiTextarea } from "../../entities/wiki-textarea";
import {
  addSessionReferenceAction,
  createEncounterRosterEntryAction,
  createSessionSceneAction,
  deleteCampaignSessionAction,
  removeSessionReferenceAction,
  setActiveCampaignSessionAction,
  updateSessionSceneAction,
} from "../actions";

type SessionPrepPageProps = {
  params: Promise<{
    campaignId: string;
    sessionId: string;
  }>;
  searchParams?: Promise<{
    scene?: string;
  }>;
};

export const dynamic = "force-dynamic";

const SCENE_TYPE_TONES: Record<string, string> = {
  combat: "rust",
  freeform: "muted",
  narrative: "brass",
};

export default async function SessionPrepPage({ params, searchParams }: SessionPrepPageProps) {
  const { campaignId, sessionId } = await params;
  const search = searchParams ? await searchParams : {};
  const authSession = await requireCurrentSession();
  const [campaign, session, entities, allCampaigns] = await Promise.all([
    getCampaignForUser({ campaignId, userId: authSession.user.id }),
    getCampaignSessionForUser({ campaignId, sessionId, userId: authSession.user.id }),
    listEntitiesForUser({ campaignId, userId: authSession.user.id }),
    listCampaignsForUser(authSession.user.id),
  ]);

  if (!campaign || !session) {
    notFound();
  }

  const selectedSceneId =
    search.scene ?? session.scenes.find((scene) => scene.isActive)?.id ?? session.scenes[0]?.id;
  const selectedScene = session.scenes.find((scene) => scene.id === selectedSceneId) ?? null;
  const combatReadyEntities = listCombatReadyCharacters(entities);

  return (
    <div className="r-root r-ledger" style={{ height: "100vh" }}>
      <AppShell
        campaignId={campaignId}
        campaignName={campaign.campaignName}
        campaigns={allCampaigns.map((item) => ({ id: item.campaignId, name: item.campaignName }))}
        crumbs={[{ label: "Sessions", href: `/campaigns/${campaignId}/sessions` }, session.title]}
        userEmail={authSession.user.email}
        userName={authSession.user.name}
      >
        {session.status === "live" && (
          <div className="live-session-banner">
            <span className="pill">
              <Play size={10} /> Live
            </span>
            <span>This session is currently live.</span>
            <Link
              className="btn sm primary"
              href={`/campaigns/${campaignId}/sessions/${sessionId}/live`}
              style={{ marginLeft: "auto", textDecoration: "none" }}
            >
              Open cockpit
            </Link>
          </div>
        )}

        <div className="session-prep-layout">
          <div className="session-prep-main">
            <div className="session-prep-titlebar">
              <h1 className="display" style={{ fontSize: 28, lineHeight: 1.1, margin: 0 }}>
                {session.title}
              </h1>
              <span className={`pill ${session.status === "live" ? "" : session.status === "completed" ? "brass" : "muted"}`}>
                {session.status}
              </span>
              {session.status !== "live" && session.status !== "completed" && (
                <form action={setActiveCampaignSessionAction} style={{ marginLeft: "auto" }}>
                  <input name="campaignId" type="hidden" value={campaignId} />
                  <input name="sessionId" type="hidden" value={sessionId} />
                  <button className="btn primary sm" type="submit">
                    <Play size={11} /> Go live
                  </button>
                </form>
              )}
            </div>

            <div className="eyebrow" style={{ marginBottom: 8 }}>
              Scenes ({session.scenes.length})
            </div>
            <div className="scene-prep-list">
              {session.scenes.map((scene) => (
                <Link
                  className="panel scene-prep-row"
                  href={`/campaigns/${campaignId}/sessions/${sessionId}?scene=${scene.id}`}
                  key={scene.id}
                  style={{
                    background: scene.id === selectedSceneId ? "var(--accent-tint)" : undefined,
                    borderColor: scene.id === selectedSceneId ? "var(--accent)" : undefined,
                  }}
                >
                  <span className={`pill ${SCENE_TYPE_TONES[scene.sceneType] ?? "muted"}`} style={{ fontSize: 9.5 }}>
                    {scene.sceneType}
                  </span>
                  <span className="scene-prep-row-title">{scene.title}</span>
                  <span className={`pill ${scene.status === "active" ? "" : "muted"}`} style={{ fontSize: 9 }}>
                    {scene.status}
                  </span>
                </Link>
              ))}

              <form action={createSessionSceneAction} className="scene-create-row">
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="sessionId" type="hidden" value={sessionId} />
                <select aria-label="Scene type" name="sceneType">
                  <option value="freeform">Freeform</option>
                  <option value="narrative">Narrative</option>
                  <option value="combat">Combat</option>
                </select>
                <input name="title" placeholder="New scene title..." required />
                <button className="btn sm" type="submit">
                  <Plus size={11} /> Add scene
                </button>
              </form>
            </div>

            {selectedScene ? (
              <SceneEditor
                campaignId={campaignId}
                entities={entities}
                scene={selectedScene}
                sessionId={sessionId}
                sessionReferences={session.references}
              />
            ) : (
              <div className="panel" style={{ padding: 32, textAlign: "center" }}>
                <div className="eyebrow" style={{ marginBottom: 8 }}>
                  No scenes yet
                </div>
                <p style={{ color: "var(--ink-2)", fontSize: 13.5, margin: 0 }}>
                  Add a scene to begin this session plan.
                </p>
              </div>
            )}
          </div>

          <aside className="session-prep-sidebar">
            <SessionDetails session={session} />
            <SessionPinnedReferences
              campaignId={campaignId}
              entities={entities}
              references={session.references}
              sessionId={sessionId}
            />
            <SessionScratchpadBlock
              campaignId={campaignId}
              scratchpad={session.scratchpad}
              sessionId={sessionId}
            />
            <EncounterSetup
              campaignId={campaignId}
              combatReadyEntities={combatReadyEntities}
              session={session}
              sessionId={sessionId}
            />
            <SessionActions campaignId={campaignId} sessionId={sessionId} status={session.status} />
          </aside>
        </div>
      </AppShell>
    </div>
  );
}

function SceneEditor({
  campaignId,
  entities,
  scene,
  sessionId,
  sessionReferences,
}: {
  campaignId: string;
  entities: EntitySummary[];
  scene: SessionSceneSummary;
  sessionId: string;
  sessionReferences: SessionReferenceSummary[];
}) {
  const pinnedReferences = sessionReferences.filter((reference) => !reference.sceneId);

  return (
    <div className="panel" style={{ padding: 18 }}>
      <form action={updateSessionSceneAction}>
        <input name="campaignId" type="hidden" value={campaignId} />
        <input name="sessionId" type="hidden" value={sessionId} />
        <input name="sceneId" type="hidden" value={scene.id} />

        <div className="eyebrow" style={{ marginBottom: 12 }}>
          Edit scene
        </div>

        <div className="scene-editor-grid">
          <div className="form-group">
            <label className="form-label">Title</label>
            <input defaultValue={scene.title} name="title" required />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select defaultValue={scene.sceneType} name="sceneType">
              <option value="combat">Combat</option>
              <option value="narrative">Narrative</option>
              <option value="freeform">Freeform</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select defaultValue={scene.status} name="status">
              <option value="planned">Planned</option>
              <option value="active">Active</option>
              <option value="resolved">Resolved</option>
              <option value="skipped">Skipped</option>
            </select>
          </div>
        </div>

        <div className="scene-type-planner" data-scene-type={scene.sceneType}>
          <SceneTypeSignal sceneType={scene.sceneType} />
          <div className="form-group">
            <label className="form-label">{scene.sceneType === "combat" ? "Opening read-aloud" : "Boxed text"}</label>
            <WikiTextarea
              campaignId={campaignId}
              defaultValue={scene.boxedText}
              name="boxedText"
              placeholder="Read-aloud text..."
              rows={4}
            />
          </div>
          <div className="form-group">
            <label className="form-label">{scene.sceneType === "combat" ? "Tactics and running notes" : "GM notes"}</label>
            <WikiTextarea
              campaignId={campaignId}
              defaultValue={scene.gmNotes}
              name="gmNotes"
              placeholder="Beats, tactics, secrets, links..."
              rows={5}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Summary</label>
            <textarea defaultValue={scene.summary} name="summary" placeholder="Brief scene purpose." rows={2} />
          </div>
        </div>

        <button className="btn primary" type="submit">
          <Save size={12} /> Save scene
        </button>
      </form>

      <div className="scene-reference-block">
        <div className="eyebrow" style={{ marginBottom: 8 }}>
          Scene references
        </div>
        {scene.references.length > 0 && (
          <div className="scene-reference-chips">
            {scene.references.map((reference) => (
              <span className="chip" key={reference.id}>
                <Link
                  href={`/campaigns/${campaignId}/entities/${reference.entity.id}`}
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  {reference.entity.title}
                </Link>
                <form action={removeSessionReferenceAction}>
                  <input name="campaignId" type="hidden" value={campaignId} />
                  <input name="sessionId" type="hidden" value={sessionId} />
                  <input name="referenceId" type="hidden" value={reference.id} />
                  <button className="chip-remove" title="Remove reference" type="submit">
                    <X size={10} />
                  </button>
                </form>
              </span>
            ))}
          </div>
        )}
        <form action={addSessionReferenceAction} className="scene-reference-form">
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="sessionId" type="hidden" value={sessionId} />
          <input name="sceneId" type="hidden" value={scene.id} />
          <select name="entityId" required>
            <option value="">Attach library reference</option>
            {pinnedReferences.length > 0 && (
              <optgroup label="Pinned references">
                {pinnedReferences.map((reference) => (
                  <option key={reference.id} value={reference.entity.id}>
                    {reference.entity.title}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Library">
              {entities.map((entity) => (
                <option key={entity.id} value={entity.id}>
                  {entity.title} ({entity.type.name})
                </option>
              ))}
            </optgroup>
          </select>
          <input name="note" placeholder="Scene note" />
          <button className="btn sm" type="submit">
            <Anchor size={11} /> Attach
          </button>
        </form>
      </div>
    </div>
  );
}

function SceneTypeSignal({ sceneType }: { sceneType: string }) {
  const label =
    sceneType === "combat"
      ? "Combat scene"
      : sceneType === "narrative"
        ? "Narrative scene"
        : "Freeform scene";

  return (
    <div className="scene-type-signal">
      <span className={`pill ${SCENE_TYPE_TONES[sceneType] ?? "muted"}`}>{label}</span>
    </div>
  );
}

function SessionDetails({ session }: { session: { diceRollCount: number; encounterRoster: unknown[]; scheduledAt: Date | null; scenes: unknown[]; status: string } }) {
  return (
    <section className="session-prep-side-section">
      <div className="eyebrow" style={{ marginBottom: 8 }}>
        Session details
      </div>
      <div style={{ color: "var(--ink-2)", fontSize: 12.5, lineHeight: 1.7 }}>
        <div>
          <strong style={{ color: "var(--ink)" }}>Status:</strong> {session.status}
        </div>
        {session.scheduledAt && (
          <div style={{ alignItems: "center", display: "flex", gap: 4 }}>
            <CalendarClock size={11} />
            <strong style={{ color: "var(--ink)" }}>Scheduled:</strong> {session.scheduledAt.toLocaleDateString()}
          </div>
        )}
        <div>
          <strong style={{ color: "var(--ink)" }}>Scenes:</strong> {session.scenes.length}
        </div>
        <div>
          <strong style={{ color: "var(--ink)" }}>Roster:</strong> {session.encounterRoster.length} combatants
        </div>
        <div>
          <strong style={{ color: "var(--ink)" }}>Dice rolls:</strong> {session.diceRollCount}
        </div>
      </div>
    </section>
  );
}

function SessionPinnedReferences({
  campaignId,
  entities,
  references,
  sessionId,
}: {
  campaignId: string;
  entities: EntitySummary[];
  references: SessionReferenceSummary[];
  sessionId: string;
}) {
  const pinnedReferences = references.filter((reference) => !reference.sceneId);

  return (
    <section className="session-prep-side-section">
      <div className="eyebrow" style={{ marginBottom: 8 }}>
        Pinned references ({pinnedReferences.length})
      </div>
      {pinnedReferences.length > 0 && (
        <div style={{ display: "grid", gap: 6, marginBottom: 10 }}>
          {pinnedReferences.map((reference) => (
            <div className="session-panel-ref-card" key={reference.id}>
              <Link
                href={`/campaigns/${campaignId}/entities/${reference.entity.id}`}
                style={{ color: "inherit", minWidth: 0, textDecoration: "none" }}
              >
                <div className="ref-title">{reference.entity.title}</div>
                <div className="ref-type">
                  {reference.entity.type.name} / session
                </div>
              </Link>
              <form action={removeSessionReferenceAction} style={{ marginLeft: "auto" }}>
                <input name="campaignId" type="hidden" value={campaignId} />
                <input name="sessionId" type="hidden" value={sessionId} />
                <input name="referenceId" type="hidden" value={reference.id} />
                <button className="ref-remove" title="Unpin reference" type="submit">
                  <X size={12} />
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
      <form action={addSessionReferenceAction} style={{ display: "grid", gap: 6 }}>
        <input name="campaignId" type="hidden" value={campaignId} />
        <input name="sessionId" type="hidden" value={sessionId} />
        <select name="entityId" required style={{ fontSize: 12 }}>
          <option value="">Pin from library</option>
          {entities.map((entity) => (
            <option key={entity.id} value={entity.id}>
              {entity.title} ({entity.type.name})
            </option>
          ))}
        </select>
        <input name="note" placeholder="Reference note" style={{ fontSize: 12 }} />
        <button className="btn sm" type="submit">
          <Anchor size={11} /> Pin reference
        </button>
      </form>
    </section>
  );
}

function SessionScratchpadBlock({
  campaignId,
  scratchpad,
  sessionId,
}: {
  campaignId: string;
  scratchpad: string;
  sessionId: string;
}) {
  return (
    <section className="session-prep-side-section">
      <div className="eyebrow" style={{ marginBottom: 8 }}>
        Scratchpad
      </div>
      <SessionScratchpadEditor
        campaignId={campaignId}
        initialValue={scratchpad}
        rows={6}
        sessionId={sessionId}
      />
    </section>
  );
}

function EncounterSetup({
  campaignId,
  combatReadyEntities,
  session,
  sessionId,
}: {
  campaignId: string;
  combatReadyEntities: EntitySummary[];
  session: { encounterRoster: Array<{ id: string; initiative: number | null; isDefeated: boolean; label: string }> };
  sessionId: string;
}) {
  return (
    <section className="session-prep-side-section">
      <div className="eyebrow" style={{ marginBottom: 8 }}>
        Encounter roster ({session.encounterRoster.length})
      </div>
      {session.encounterRoster.length > 0 && (
        <div style={{ display: "grid", gap: 4, marginBottom: 10 }}>
          {session.encounterRoster.map((entry) => (
            <div className="encounter-setup-row" key={entry.id}>
              <span className="mono" style={{ color: "var(--ink-2)", fontWeight: 700, width: 20 }}>
                {entry.initiative ?? "--"}
              </span>
              <span style={{ flex: 1, fontWeight: 600 }}>{entry.label}</span>
              {entry.isDefeated && (
                <span className="pill rust" style={{ fontSize: 9 }}>
                  Defeated
                </span>
              )}
            </div>
          ))}
        </div>
      )}
      <form action={createEncounterRosterEntryAction} style={{ display: "grid", gap: 6 }}>
        <input name="campaignId" type="hidden" value={campaignId} />
        <input name="sessionId" type="hidden" value={sessionId} />
        <select name="entityId" required style={{ fontSize: 12 }}>
          <option value="">
            {combatReadyEntities.length > 0 ? "Choose combat-ready character" : "No combat-ready characters"}
          </option>
          {combatReadyEntities.map((entity) => (
            <option key={entity.id} value={entity.id}>
              {entity.title}
            </option>
          ))}
        </select>
        <div style={{ display: "flex", gap: 6 }}>
          <input name="label" placeholder="Display label" style={{ flex: 1, fontSize: 12 }} />
          <input name="initiative" placeholder="Init" style={{ fontSize: 12, width: 60 }} type="number" />
        </div>
        <Link
          className="btn sm"
          href={`/campaigns/${campaignId}/sessions/${sessionId}/encounter`}
          style={{ justifyContent: "center", textDecoration: "none" }}
        >
          Open encounter
        </Link>
        <button className="btn sm" disabled={combatReadyEntities.length === 0} type="submit">
          <Plus size={11} /> Add combatant
        </button>
      </form>
    </section>
  );
}

function SessionActions({
  campaignId,
  sessionId,
  status,
}: {
  campaignId: string;
  sessionId: string;
  status: string;
}) {
  return (
    <section className="session-prep-side-section">
      {status !== "live" && status !== "completed" && (
        <form action={setActiveCampaignSessionAction} style={{ marginBottom: 8 }}>
          <input name="campaignId" type="hidden" value={campaignId} />
          <input name="sessionId" type="hidden" value={sessionId} />
          <button className="btn primary" style={{ width: "100%" }} type="submit">
            <Play size={12} /> Go live
          </button>
        </form>
      )}
      <form action={deleteCampaignSessionAction}>
        <input name="campaignId" type="hidden" value={campaignId} />
        <input name="sessionId" type="hidden" value={sessionId} />
        <button className="btn ghost" style={{ color: "var(--rust)", width: "100%" }} type="submit">
          <Trash2 size={12} /> Delete session
        </button>
      </form>
    </section>
  );
}
