ALTER TABLE "session_reference" DROP CONSTRAINT IF EXISTS "session_reference_sceneId_fkey";

ALTER TABLE "session_reference" ALTER COLUMN "sceneId" DROP NOT NULL;

ALTER TABLE "session_reference" ADD CONSTRAINT "session_reference_sceneId_fkey"
  FOREIGN KEY ("sceneId") REFERENCES "session_scene"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "session_reference_sceneId_idx" ON "session_reference"("sceneId");
