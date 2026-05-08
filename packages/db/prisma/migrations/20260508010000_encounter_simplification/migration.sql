-- Encounter & Scene Simplification Migration
-- Merges EncounterRun into Encounter, removes EncounterCombatantTemplate,
-- removes EncounterRosterEntry, removes sceneType from SessionScene.

-- ============================================================
-- Step 1: Add new columns to encounter table
-- ============================================================
ALTER TABLE "encounter" ADD COLUMN "is_template" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "encounter" ADD COLUMN "source_template_id" TEXT;
ALTER TABLE "encounter" ADD COLUMN "session_id" TEXT;
ALTER TABLE "encounter" ADD COLUMN "scene_id" TEXT;
ALTER TABLE "encounter" ADD COLUMN "current_round" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "encounter" ADD COLUMN "active_combatant_id" TEXT;

-- ============================================================
-- Step 2: Mark all existing encounters as templates
-- ============================================================
UPDATE "encounter" SET "is_template" = true;

-- ============================================================
-- Step 3: Remove old status/index columns
-- ============================================================
DROP INDEX IF EXISTS "encounter_campaign_id_status_idx";
ALTER TABLE "encounter" DROP COLUMN IF EXISTS "status";

-- ============================================================
-- Step 4: For each EncounterRun, create a new encounter row
-- (cloned from its parent encounter, linked to session/scene)
-- ============================================================
INSERT INTO "encounter" (
  "id", "campaign_id", "title", "summary", "prep_notes",
  "is_template", "source_template_id", "session_id", "scene_id",
  "current_round", "active_combatant_id",
  "created_at", "updated_at"
)
SELECT
  er."id",
  e."campaign_id",
  e."title",
  e."summary",
  e."prep_notes",
  false,
  e."id",
  er."session_id",
  er."scene_id",
  er."current_round",
  er."active_combatant_id",
  er."created_at",
  er."updated_at"
FROM "encounter_run" er
JOIN "encounter" e ON er."encounter_id" = e."id";

-- ============================================================
-- Step 5: Re-parent encounter_combatant from run_id to encounter_id
-- (run IDs are now encounter IDs since we used them as PKs above)
-- ============================================================
ALTER TABLE "encounter_combatant" RENAME COLUMN "run_id" TO "encounter_id";

-- Drop old indexes
DROP INDEX IF EXISTS "encounter_combatant_run_id_sort_order_idx";
DROP INDEX IF EXISTS "encounter_combatant_run_id_initiative_idx";
DROP INDEX IF EXISTS "encounter_combatant_source_template_id_idx";

-- Drop sourceTemplateId column
ALTER TABLE "encounter_combatant" DROP COLUMN IF EXISTS "source_template_id";

-- ============================================================
-- Step 6: Convert EncounterCombatantTemplate rows to EncounterCombatant rows
-- (these live on template encounters)
-- ============================================================
INSERT INTO "encounter_combatant" (
  "id", "encounter_id", "entity_id", "label", "initiative",
  "sort_order", "notes", "is_defeated", "is_hidden",
  "hp", "max_hp", "armor_class", "initiative_modifier",
  "conditions", "is_dead", "faction",
  "created_at", "updated_at"
)
SELECT
  "id", "encounter_id", "entity_id", "label", NULL,
  "sort_order", "notes", false, "is_hidden",
  "hp", "max_hp", "armor_class", "initiative_modifier",
  "conditions", false, "faction",
  "created_at", "updated_at"
FROM "encounter_combatant_template";

-- ============================================================
-- Step 7: Convert EncounterRosterEntry to ad-hoc encounters per session
-- Group roster entries by session and create one encounter per session
-- ============================================================
-- Create an encounter for each session that has roster entries
INSERT INTO "encounter" (
  "id", "campaign_id", "title", "summary", "prep_notes",
  "is_template", "session_id", "current_round", "active_combatant_id",
  "created_at", "updated_at"
)
SELECT DISTINCT ON (ere."session_id")
  gen_random_uuid(),
  cs."campaign_id",
  'Session Encounter',
  '',
  '',
  false,
  ere."session_id",
  cs."current_round",
  NULL,
  NOW(),
  NOW()
FROM "encounter_roster_entry" ere
JOIN "campaign_session" cs ON ere."session_id" = cs."id";

-- Now insert roster entries as combatants on those new encounters
INSERT INTO "encounter_combatant" (
  "id", "encounter_id", "entity_id", "label", "initiative",
  "sort_order", "notes", "is_defeated", "is_hidden",
  "hp", "max_hp", "armor_class", "initiative_modifier",
  "conditions", "is_dead", "faction",
  "created_at", "updated_at"
)
SELECT
  ere."id",
  enc."id",
  ere."entity_id",
  ere."label",
  ere."initiative",
  ere."sort_order",
  ere."notes",
  ere."is_defeated",
  ere."is_hidden",
  ere."hp",
  ere."max_hp",
  ere."armor_class",
  ere."dex_mod",
  ere."conditions",
  ere."is_dead",
  ere."faction",
  ere."created_at",
  ere."updated_at"
FROM "encounter_roster_entry" ere
JOIN "encounter" enc ON enc."session_id" = ere."session_id" AND enc."title" = 'Session Encounter' AND enc."is_template" = false AND enc."source_template_id" IS NULL;

-- ============================================================
-- Step 8: Clean up CampaignSession - remove roster fields
-- ============================================================
ALTER TABLE "campaign_session" DROP COLUMN IF EXISTS "current_round";
DROP INDEX IF EXISTS "campaign_session_active_roster_entry_id_idx";
ALTER TABLE "campaign_session" DROP CONSTRAINT IF EXISTS "campaign_session_active_roster_entry_id_fkey";
ALTER TABLE "campaign_session" DROP COLUMN IF EXISTS "active_roster_entry_id";

-- ============================================================
-- Step 9: Remove sceneType from session_scene
-- ============================================================
ALTER TABLE "session_scene" DROP COLUMN IF EXISTS "scene_type";

-- ============================================================
-- Step 10: Drop old tables (order matters for foreign keys)
-- ============================================================
-- First drop encounter_combatant_template (referenced by encounter_combatant.source_template_id, already dropped)
DROP TABLE IF EXISTS "encounter_combatant_template";

-- Drop encounter_run (combatants already re-parented)
-- First remove FK constraints
ALTER TABLE "encounter_run" DROP CONSTRAINT IF EXISTS "encounter_run_active_combatant_id_fkey";
DROP TABLE IF EXISTS "encounter_run";

-- Drop encounter_roster_entry
DROP TABLE IF EXISTS "encounter_roster_entry";

-- ============================================================
-- Step 11: Add new indexes and foreign keys
-- ============================================================
CREATE INDEX "encounter_campaign_id_is_template_idx" ON "encounter"("campaign_id", "is_template");
CREATE INDEX "encounter_session_id_idx" ON "encounter"("session_id");
CREATE INDEX "encounter_active_combatant_id_idx" ON "encounter"("active_combatant_id");
CREATE UNIQUE INDEX "encounter_scene_id_key" ON "encounter"("scene_id");

CREATE INDEX "encounter_combatant_encounter_id_sort_order_idx" ON "encounter_combatant"("encounter_id", "sort_order");
CREATE INDEX "encounter_combatant_encounter_id_initiative_idx" ON "encounter_combatant"("encounter_id", "initiative");

-- Add foreign keys for new encounter columns
ALTER TABLE "encounter" ADD CONSTRAINT "encounter_source_template_id_fkey"
  FOREIGN KEY ("source_template_id") REFERENCES "encounter"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "encounter" ADD CONSTRAINT "encounter_session_id_fkey"
  FOREIGN KEY ("session_id") REFERENCES "campaign_session"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "encounter" ADD CONSTRAINT "encounter_scene_id_fkey"
  FOREIGN KEY ("scene_id") REFERENCES "session_scene"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "encounter" ADD CONSTRAINT "encounter_active_combatant_id_fkey"
  FOREIGN KEY ("active_combatant_id") REFERENCES "encounter_combatant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Update encounter_combatant FK (was run_id, now encounter_id)
ALTER TABLE "encounter_combatant" DROP CONSTRAINT IF EXISTS "encounter_combatant_run_id_fkey";
ALTER TABLE "encounter_combatant" ADD CONSTRAINT "encounter_combatant_encounter_id_fkey"
  FOREIGN KEY ("encounter_id") REFERENCES "encounter"("id") ON DELETE CASCADE ON UPDATE CASCADE;
