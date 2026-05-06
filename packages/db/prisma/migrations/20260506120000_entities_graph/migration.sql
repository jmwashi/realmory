CREATE TABLE "entity_type" (
  "id" TEXT NOT NULL,
  "campaignId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "fieldDefinitions" JSONB NOT NULL DEFAULT '[]',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "entity_type_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "entity" (
  "id" TEXT NOT NULL,
  "campaignId" TEXT NOT NULL,
  "typeId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "lookupKey" TEXT NOT NULL,
  "summary" TEXT NOT NULL DEFAULT '',
  "dmNotes" TEXT NOT NULL DEFAULT '',
  "archivedAt" TIMESTAMP(3),
  "createdByUserId" TEXT NOT NULL,
  "updatedByUserId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "entity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "entity_field" (
  "id" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "value" TEXT NOT NULL DEFAULT '',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "entity_field_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "entity_alias" (
  "id" TEXT NOT NULL,
  "campaignId" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "lookupKey" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "entity_alias_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "entity_tag" (
  "id" TEXT NOT NULL,
  "campaignId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "lookupKey" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "entity_tag_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "entity_tagging" (
  "id" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "tagId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "entity_tagging_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "entity_link" (
  "id" TEXT NOT NULL,
  "campaignId" TEXT NOT NULL,
  "sourceEntityId" TEXT NOT NULL,
  "targetEntityId" TEXT,
  "sourceFieldKey" TEXT NOT NULL,
  "targetText" TEXT NOT NULL,
  "targetLookupKey" TEXT NOT NULL,
  "label" TEXT,
  "isResolved" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "entity_link_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "entity_type_campaignId_key_key" ON "entity_type"("campaignId", "key");
CREATE INDEX "entity_type_campaignId_idx" ON "entity_type"("campaignId");
CREATE UNIQUE INDEX "entity_campaignId_lookupKey_key" ON "entity"("campaignId", "lookupKey");
CREATE INDEX "entity_campaignId_typeId_idx" ON "entity"("campaignId", "typeId");
CREATE INDEX "entity_createdByUserId_idx" ON "entity"("createdByUserId");
CREATE INDEX "entity_updatedByUserId_idx" ON "entity"("updatedByUserId");
CREATE UNIQUE INDEX "entity_field_entityId_key_key" ON "entity_field"("entityId", "key");
CREATE INDEX "entity_field_entityId_idx" ON "entity_field"("entityId");
CREATE UNIQUE INDEX "entity_alias_campaignId_lookupKey_key" ON "entity_alias"("campaignId", "lookupKey");
CREATE INDEX "entity_alias_entityId_idx" ON "entity_alias"("entityId");
CREATE UNIQUE INDEX "entity_tag_campaignId_lookupKey_key" ON "entity_tag"("campaignId", "lookupKey");
CREATE INDEX "entity_tag_campaignId_idx" ON "entity_tag"("campaignId");
CREATE UNIQUE INDEX "entity_tagging_entityId_tagId_key" ON "entity_tagging"("entityId", "tagId");
CREATE INDEX "entity_tagging_tagId_idx" ON "entity_tagging"("tagId");
CREATE UNIQUE INDEX "entity_link_sourceEntityId_sourceFieldKey_targetLookupKey_key" ON "entity_link"("sourceEntityId", "sourceFieldKey", "targetLookupKey");
CREATE INDEX "entity_link_campaignId_targetLookupKey_idx" ON "entity_link"("campaignId", "targetLookupKey");
CREATE INDEX "entity_link_targetEntityId_idx" ON "entity_link"("targetEntityId");

ALTER TABLE "entity_type" ADD CONSTRAINT "entity_type_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity" ADD CONSTRAINT "entity_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity" ADD CONSTRAINT "entity_typeId_fkey" FOREIGN KEY ("typeId") REFERENCES "entity_type"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "entity" ADD CONSTRAINT "entity_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "entity" ADD CONSTRAINT "entity_updatedByUserId_fkey" FOREIGN KEY ("updatedByUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "entity_field" ADD CONSTRAINT "entity_field_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity_alias" ADD CONSTRAINT "entity_alias_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity_alias" ADD CONSTRAINT "entity_alias_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity_tag" ADD CONSTRAINT "entity_tag_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity_tagging" ADD CONSTRAINT "entity_tagging_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity_tagging" ADD CONSTRAINT "entity_tagging_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "entity_tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity_link" ADD CONSTRAINT "entity_link_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity_link" ADD CONSTRAINT "entity_link_sourceEntityId_fkey" FOREIGN KEY ("sourceEntityId") REFERENCES "entity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "entity_link" ADD CONSTRAINT "entity_link_targetEntityId_fkey" FOREIGN KEY ("targetEntityId") REFERENCES "entity"("id") ON DELETE SET NULL ON UPDATE CASCADE;
