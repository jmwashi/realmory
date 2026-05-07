-- Add sceneType to session_scene
ALTER TABLE "session_scene" ADD COLUMN "sceneType" TEXT NOT NULL DEFAULT 'freeform';

-- Add campaignId and label to dice_roll_log, make sessionId nullable
ALTER TABLE "dice_roll_log" ADD COLUMN "campaignId" TEXT;
ALTER TABLE "dice_roll_log" ADD COLUMN "label" TEXT NOT NULL DEFAULT '';

-- Backfill campaignId from the related session
UPDATE "dice_roll_log"
SET "campaignId" = cs."campaignId"
FROM "campaign_session" cs
WHERE "dice_roll_log"."sessionId" = cs."id";

-- Now make campaignId required
ALTER TABLE "dice_roll_log" ALTER COLUMN "campaignId" SET NOT NULL;

-- Make sessionId nullable
ALTER TABLE "dice_roll_log" DROP CONSTRAINT "dice_roll_log_sessionId_fkey";
ALTER TABLE "dice_roll_log" ALTER COLUMN "sessionId" DROP NOT NULL;
ALTER TABLE "dice_roll_log" ADD CONSTRAINT "dice_roll_log_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "campaign_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add campaign FK for dice rolls
ALTER TABLE "dice_roll_log" ADD CONSTRAINT "dice_roll_log_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add campaign-level dice roll index
CREATE INDEX "dice_roll_log_campaignId_createdAt_idx" ON "dice_roll_log"("campaignId", "createdAt");

-- Add activeSessionId to campaign
ALTER TABLE "campaign" ADD COLUMN "activeSessionId" TEXT;
ALTER TABLE "campaign" ADD CONSTRAINT "campaign_activeSessionId_fkey" FOREIGN KEY ("activeSessionId") REFERENCES "campaign_session"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "campaign_activeSessionId_idx" ON "campaign"("activeSessionId");

-- Add compound index for session status lookups
CREATE INDEX "campaign_session_campaignId_status_idx" ON "campaign_session"("campaignId", "status");
