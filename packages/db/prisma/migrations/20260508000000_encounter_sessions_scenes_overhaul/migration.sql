-- Clean up partial previous run (snake_case columns that were wrong)
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "max_hp";
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "armor_class";
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "dex_mod";
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "is_dead";

-- Also drop camelCase versions if they already exist (idempotent)
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "hp";
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "maxHp";
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "armorClass";
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "dexMod";
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "conditions";
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "isDead";
ALTER TABLE "encounter_roster_entry" DROP COLUMN IF EXISTS "faction";

ALTER TABLE "campaign_session" DROP COLUMN IF EXISTS "session_number";
ALTER TABLE "campaign_session" DROP COLUMN IF EXISTS "sessionNumber";

DROP TABLE IF EXISTS "scene_section";
DROP TABLE IF EXISTS "session_section";

-- AlterTable: Add new fields to encounter_roster_entry (camelCase)
ALTER TABLE "encounter_roster_entry" ADD COLUMN "hp" INTEGER;
ALTER TABLE "encounter_roster_entry" ADD COLUMN "maxHp" INTEGER;
ALTER TABLE "encounter_roster_entry" ADD COLUMN "armorClass" INTEGER;
ALTER TABLE "encounter_roster_entry" ADD COLUMN "dexMod" INTEGER;
ALTER TABLE "encounter_roster_entry" ADD COLUMN "conditions" TEXT NOT NULL DEFAULT '';
ALTER TABLE "encounter_roster_entry" ADD COLUMN "isDead" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "encounter_roster_entry" ADD COLUMN "faction" TEXT NOT NULL DEFAULT 'hostile';

-- AlterTable: Add sessionNumber to campaign_session
ALTER TABLE "campaign_session" ADD COLUMN "sessionNumber" INTEGER;

-- CreateTable: session_section
CREATE TABLE "session_section" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "content" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "session_section_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "session_section_sessionId_sortOrder_idx" ON "session_section"("sessionId", "sortOrder");
CREATE UNIQUE INDEX "session_section_sessionId_key_key" ON "session_section"("sessionId", "key");

-- AddForeignKey
ALTER TABLE "session_section" ADD CONSTRAINT "session_section_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "campaign_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: scene_section
CREATE TABLE "scene_section" (
    "id" TEXT NOT NULL,
    "sceneId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "content" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scene_section_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "scene_section_sceneId_sortOrder_idx" ON "scene_section"("sceneId", "sortOrder");
CREATE UNIQUE INDEX "scene_section_sceneId_key_key" ON "scene_section"("sceneId", "key");

-- AddForeignKey
ALTER TABLE "scene_section" ADD CONSTRAINT "scene_section_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "session_scene"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed default session sections for existing sessions
INSERT INTO "session_section" ("id", "sessionId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), s.id, 'goals', 'Session Goals', 0, true, NOW()
FROM "campaign_session" s;

INSERT INTO "session_section" ("id", "sessionId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), s.id, 'plotHooks', 'Plot Hooks', 1, true, NOW()
FROM "campaign_session" s;

INSERT INTO "session_section" ("id", "sessionId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), s.id, 'keyNpcs', 'Key NPCs', 2, true, NOW()
FROM "campaign_session" s;

INSERT INTO "session_section" ("id", "sessionId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), s.id, 'preparedEncounters', 'Prepared Encounters', 3, true, NOW()
FROM "campaign_session" s;

-- Seed default scene sections for existing scenes and migrate content
-- Combat scenes
INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "content", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'boxedText', 'Opening Read-Aloud', sc."boxedText", 0, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'combat' AND sc."boxedText" != '';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'boxedText', 'Opening Read-Aloud', 0, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'combat' AND sc."boxedText" = '';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'encounterSetup', 'Encounter Setup', 1, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'combat';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'tactics', 'Tactics', 2, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'combat';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'terrainNotes', 'Terrain Notes', 3, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'combat';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'monsterRoster', 'Combatants', 4, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'combat';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "content", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'gmNotes', 'GM Notes', sc."gmNotes", 5, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'combat' AND sc."gmNotes" != '';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'gmNotes', 'GM Notes', 5, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'combat' AND sc."gmNotes" = '';

-- Narrative scenes
INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "content", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'boxedText', 'Read Aloud', sc."boxedText", 0, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'narrative' AND sc."boxedText" != '';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'boxedText', 'Read Aloud', 0, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'narrative' AND sc."boxedText" = '';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'dramaticQuestion', 'Dramatic Question', 1, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'narrative';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'npcDialogue', 'NPC Dialogue Notes', 2, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'narrative';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'decisionPoints', 'Decision Points', 3, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'narrative';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "content", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'gmNotes', 'GM Notes', sc."gmNotes", 4, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'narrative' AND sc."gmNotes" != '';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'gmNotes', 'GM Notes', 4, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'narrative' AND sc."gmNotes" = '';

-- Freeform scenes
INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "content", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'boxedText', 'Read Aloud', sc."boxedText", 0, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'freeform' AND sc."boxedText" != '';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'boxedText', 'Read Aloud', 0, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'freeform' AND sc."boxedText" = '';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'explorationNotes', 'Exploration Notes', 1, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'freeform';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'discoveries', 'Discoveries', 2, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'freeform';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'ambientDescriptions', 'Ambient Descriptions', 3, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'freeform';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "content", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'gmNotes', 'GM Notes', sc."gmNotes", 4, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'freeform' AND sc."gmNotes" != '';

INSERT INTO "scene_section" ("id", "sceneId", "key", "title", "sortOrder", "isDefault", "updatedAt")
SELECT gen_random_uuid(), sc.id, 'gmNotes', 'GM Notes', 4, true, NOW()
FROM "session_scene" sc WHERE sc."sceneType" = 'freeform' AND sc."gmNotes" = '';
