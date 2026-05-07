CREATE TABLE "campaign_session" (
  "id" TEXT NOT NULL,
  "campaignId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "summary" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'planned',
  "scratchpad" TEXT NOT NULL DEFAULT '',
  "scheduledAt" TIMESTAMP(3),
  "currentRound" INTEGER NOT NULL DEFAULT 1,
  "activeRosterEntryId" TEXT,
  "createdByUserId" TEXT NOT NULL,
  "updatedByUserId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "campaign_session_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "session_scene" (
  "id" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "summary" TEXT NOT NULL DEFAULT '',
  "gmNotes" TEXT NOT NULL DEFAULT '',
  "boxedText" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'planned',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "session_scene_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "session_reference" (
  "id" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "sceneId" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "note" TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "session_reference_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "encounter_roster_entry" (
  "id" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "entityId" TEXT,
  "label" TEXT NOT NULL,
  "initiative" INTEGER,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "notes" TEXT NOT NULL DEFAULT '',
  "isDefeated" BOOLEAN NOT NULL DEFAULT false,
  "isHidden" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "encounter_roster_entry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "dice_roll_log" (
  "id" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "notation" TEXT NOT NULL,
  "total" DOUBLE PRECISION NOT NULL,
  "breakdown" TEXT NOT NULL,
  "rolledByUserId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "dice_roll_log_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "campaign_session_campaignId_idx" ON "campaign_session"("campaignId");
CREATE INDEX "campaign_session_createdByUserId_idx" ON "campaign_session"("createdByUserId");
CREATE INDEX "campaign_session_updatedByUserId_idx" ON "campaign_session"("updatedByUserId");
CREATE INDEX "campaign_session_activeRosterEntryId_idx" ON "campaign_session"("activeRosterEntryId");
CREATE INDEX "session_scene_sessionId_sortOrder_idx" ON "session_scene"("sessionId", "sortOrder");
CREATE INDEX "session_scene_sessionId_isActive_idx" ON "session_scene"("sessionId", "isActive");
CREATE UNIQUE INDEX "session_reference_sceneId_entityId_key" ON "session_reference"("sceneId", "entityId");
CREATE INDEX "session_reference_sessionId_idx" ON "session_reference"("sessionId");
CREATE INDEX "session_reference_entityId_idx" ON "session_reference"("entityId");
CREATE INDEX "encounter_roster_entry_sessionId_sortOrder_idx" ON "encounter_roster_entry"("sessionId", "sortOrder");
CREATE INDEX "encounter_roster_entry_sessionId_initiative_idx" ON "encounter_roster_entry"("sessionId", "initiative");
CREATE INDEX "encounter_roster_entry_entityId_idx" ON "encounter_roster_entry"("entityId");
CREATE INDEX "dice_roll_log_sessionId_createdAt_idx" ON "dice_roll_log"("sessionId", "createdAt");
CREATE INDEX "dice_roll_log_rolledByUserId_idx" ON "dice_roll_log"("rolledByUserId");

ALTER TABLE "campaign_session" ADD CONSTRAINT "campaign_session_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "campaign_session" ADD CONSTRAINT "campaign_session_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "campaign_session" ADD CONSTRAINT "campaign_session_updatedByUserId_fkey" FOREIGN KEY ("updatedByUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "session_scene" ADD CONSTRAINT "session_scene_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "campaign_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "session_reference" ADD CONSTRAINT "session_reference_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "campaign_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "session_reference" ADD CONSTRAINT "session_reference_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "session_scene"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "session_reference" ADD CONSTRAINT "session_reference_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "encounter_roster_entry" ADD CONSTRAINT "encounter_roster_entry_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "campaign_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "encounter_roster_entry" ADD CONSTRAINT "encounter_roster_entry_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entity"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "dice_roll_log" ADD CONSTRAINT "dice_roll_log_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "campaign_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "dice_roll_log" ADD CONSTRAINT "dice_roll_log_rolledByUserId_fkey" FOREIGN KEY ("rolledByUserId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "campaign_session" ADD CONSTRAINT "campaign_session_activeRosterEntryId_fkey" FOREIGN KEY ("activeRosterEntryId") REFERENCES "encounter_roster_entry"("id") ON DELETE SET NULL ON UPDATE CASCADE;
