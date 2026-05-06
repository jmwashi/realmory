-- AlterTable
ALTER TABLE "entity_type" ADD COLUMN "is_core" BOOLEAN NOT NULL DEFAULT false;

-- Set all existing entity types as core (they were all seeded from core definitions)
UPDATE "entity_type" SET "is_core" = true;
