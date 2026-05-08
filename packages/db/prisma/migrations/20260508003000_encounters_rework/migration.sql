-- CreateTable
CREATE TABLE "encounter" (
  "id" TEXT NOT NULL,
  "campaignId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "summary" TEXT NOT NULL DEFAULT '',
  "prepNotes" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'draft',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "encounter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "encounter_combatant_template" (
  "id" TEXT NOT NULL,
  "encounterId" TEXT NOT NULL,
  "entityId" TEXT,
  "label" TEXT NOT NULL,
  "faction" TEXT NOT NULL DEFAULT 'hostile',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "notes" TEXT NOT NULL DEFAULT '',
  "isHidden" BOOLEAN NOT NULL DEFAULT false,
  "hp" INTEGER,
  "maxHp" INTEGER,
  "armorClass" INTEGER,
  "initiativeModifier" INTEGER,
  "conditions" TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "encounter_combatant_template_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "encounter_run" (
  "id" TEXT NOT NULL,
  "encounterId" TEXT NOT NULL,
  "sessionId" TEXT,
  "sceneId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'setup',
  "currentRound" INTEGER NOT NULL DEFAULT 1,
  "activeCombatantId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "encounter_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "encounter_combatant" (
  "id" TEXT NOT NULL,
  "runId" TEXT NOT NULL,
  "sourceTemplateId" TEXT,
  "entityId" TEXT,
  "label" TEXT NOT NULL,
  "initiative" INTEGER,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "notes" TEXT NOT NULL DEFAULT '',
  "isDefeated" BOOLEAN NOT NULL DEFAULT false,
  "isHidden" BOOLEAN NOT NULL DEFAULT false,
  "hp" INTEGER,
  "maxHp" INTEGER,
  "armorClass" INTEGER,
  "initiativeModifier" INTEGER,
  "conditions" TEXT NOT NULL DEFAULT '',
  "isDead" BOOLEAN NOT NULL DEFAULT false,
  "faction" TEXT NOT NULL DEFAULT 'hostile',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "encounter_combatant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "encounter_campaignId_status_idx" ON "encounter"("campaignId", "status");
CREATE INDEX "encounter_campaignId_updatedAt_idx" ON "encounter"("campaignId", "updatedAt");
CREATE INDEX "encounter_combatant_template_encounterId_sortOrder_idx" ON "encounter_combatant_template"("encounterId", "sortOrder");
CREATE INDEX "encounter_combatant_template_entityId_idx" ON "encounter_combatant_template"("entityId");
CREATE UNIQUE INDEX "encounter_run_sceneId_key" ON "encounter_run"("sceneId");
CREATE INDEX "encounter_run_encounterId_idx" ON "encounter_run"("encounterId");
CREATE INDEX "encounter_run_sessionId_idx" ON "encounter_run"("sessionId");
CREATE INDEX "encounter_run_status_idx" ON "encounter_run"("status");
CREATE INDEX "encounter_run_activeCombatantId_idx" ON "encounter_run"("activeCombatantId");
CREATE INDEX "encounter_combatant_runId_sortOrder_idx" ON "encounter_combatant"("runId", "sortOrder");
CREATE INDEX "encounter_combatant_runId_initiative_idx" ON "encounter_combatant"("runId", "initiative");
CREATE INDEX "encounter_combatant_entityId_idx" ON "encounter_combatant"("entityId");
CREATE INDEX "encounter_combatant_sourceTemplateId_idx" ON "encounter_combatant"("sourceTemplateId");

-- AddForeignKey
ALTER TABLE "encounter" ADD CONSTRAINT "encounter_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "encounter_combatant_template" ADD CONSTRAINT "encounter_combatant_template_encounterId_fkey" FOREIGN KEY ("encounterId") REFERENCES "encounter"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "encounter_combatant_template" ADD CONSTRAINT "encounter_combatant_template_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entity"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "encounter_run" ADD CONSTRAINT "encounter_run_encounterId_fkey" FOREIGN KEY ("encounterId") REFERENCES "encounter"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "encounter_run" ADD CONSTRAINT "encounter_run_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "campaign_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "encounter_run" ADD CONSTRAINT "encounter_run_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "session_scene"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "encounter_combatant" ADD CONSTRAINT "encounter_combatant_runId_fkey" FOREIGN KEY ("runId") REFERENCES "encounter_run"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "encounter_combatant" ADD CONSTRAINT "encounter_combatant_sourceTemplateId_fkey" FOREIGN KEY ("sourceTemplateId") REFERENCES "encounter_combatant_template"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "encounter_combatant" ADD CONSTRAINT "encounter_combatant_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entity"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "encounter_run" ADD CONSTRAINT "encounter_run_activeCombatantId_fkey" FOREIGN KEY ("activeCombatantId") REFERENCES "encounter_combatant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Migrate existing session-level roster rows into per-session encounter runs.
CREATE TEMP TABLE "_legacy_encounter_map" AS
SELECT
  s."id" AS "sessionId",
  s."campaignId" AS "campaignId",
  s."title" AS "sessionTitle",
  s."status" AS "sessionStatus",
  gen_random_uuid()::text AS "encounterId",
  gen_random_uuid()::text AS "runId",
  (
    SELECT sc."id"
    FROM "session_scene" sc
    WHERE sc."sessionId" = s."id" AND sc."sceneType" = 'combat'
    ORDER BY CASE WHEN sc."isActive" THEN 0 ELSE 1 END, sc."sortOrder" ASC
    LIMIT 1
  ) AS "sceneId"
FROM "campaign_session" s
WHERE EXISTS (
  SELECT 1 FROM "encounter_roster_entry" er WHERE er."sessionId" = s."id"
);

INSERT INTO "encounter" ("id", "campaignId", "title", "summary", "prepNotes", "status", "createdAt", "updatedAt")
SELECT
  lem."encounterId",
  lem."campaignId",
  lem."sessionTitle" || ' Encounter',
  'Migrated from the previous session combatant list.',
  '',
  CASE WHEN lem."sessionStatus" = 'completed' THEN 'completed' ELSE 'ready' END,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "_legacy_encounter_map" lem;

INSERT INTO "encounter_run" ("id", "encounterId", "sessionId", "sceneId", "status", "currentRound", "createdAt", "updatedAt")
SELECT
  lem."runId",
  lem."encounterId",
  lem."sessionId",
  lem."sceneId",
  CASE WHEN lem."sessionStatus" = 'live' THEN 'live' ELSE 'setup' END,
  GREATEST(1, s."currentRound"),
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "_legacy_encounter_map" lem
JOIN "campaign_session" s ON s."id" = lem."sessionId";

CREATE TEMP TABLE "_legacy_combatant_map" AS
SELECT
  er."id" AS "oldEntryId",
  lem."runId" AS "runId",
  gen_random_uuid()::text AS "combatantId"
FROM "encounter_roster_entry" er
JOIN "_legacy_encounter_map" lem ON lem."sessionId" = er."sessionId";

INSERT INTO "encounter_combatant" (
  "id",
  "runId",
  "entityId",
  "label",
  "initiative",
  "sortOrder",
  "notes",
  "isDefeated",
  "isHidden",
  "hp",
  "maxHp",
  "armorClass",
  "initiativeModifier",
  "conditions",
  "isDead",
  "faction",
  "createdAt",
  "updatedAt"
)
SELECT
  lcm."combatantId",
  lcm."runId",
  er."entityId",
  er."label",
  er."initiative",
  er."sortOrder",
  er."notes",
  er."isDefeated",
  er."isHidden",
  er."hp",
  er."maxHp",
  er."armorClass",
  er."dexMod",
  er."conditions",
  er."isDead",
  er."faction",
  er."createdAt",
  er."updatedAt"
FROM "_legacy_combatant_map" lcm
JOIN "encounter_roster_entry" er ON er."id" = lcm."oldEntryId";

UPDATE "encounter_run" erun
SET "activeCombatantId" = lcm."combatantId"
FROM "_legacy_encounter_map" lem
JOIN "campaign_session" s ON s."id" = lem."sessionId"
JOIN "_legacy_combatant_map" lcm ON lcm."oldEntryId" = s."activeRosterEntryId"
WHERE erun."id" = lem."runId";

DROP TABLE "_legacy_combatant_map";
DROP TABLE "_legacy_encounter_map";
