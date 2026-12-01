CREATE TYPE "GameServer" AS ENUM ('AMERICAS', 'ASIA');
CREATE TYPE "DataVerificationStatus" AS ENUM ('PENDING', 'SOURCE_REPORTED', 'VERIFIED');
CREATE TYPE "AssetLicenseStatus" AS ENUM ('PENDING', 'LICENSED', 'RESTRICTED');
CREATE TYPE "ClassEvolutionTier" AS ENUM ('FIRST_JOB', 'SECOND_JOB', 'TRANS_SECOND_JOB');
CREATE TYPE "BuildValidationStatus" AS ENUM ('UNVALIDATED', 'VALIDATED', 'INVALID');
CREATE TYPE "BuildStatus" AS ENUM ('DRAFT', 'PUBLISHED');

ALTER TABLE "GameClass"
  ADD COLUMN "gameServer" "GameServer" NOT NULL DEFAULT 'AMERICAS',
  ADD COLUMN "sourceUrl" TEXT,
  ADD COLUMN "verificationStatus" "DataVerificationStatus" NOT NULL DEFAULT 'PENDING';

ALTER TABLE "Build"
  ADD COLUMN "gameServer" "GameServer" NOT NULL DEFAULT 'AMERICAS',
  ADD COLUMN "baseLevel" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN "jobLevel" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN "validationStatus" "BuildValidationStatus" NOT NULL DEFAULT 'UNVALIDATED',
  ADD COLUMN "status" "BuildStatus" NOT NULL DEFAULT 'PUBLISHED',
  ADD COLUMN "gameVersionId" TEXT;

ALTER TABLE "CatalogItem"
  ADD COLUMN "gameServer" "GameServer" NOT NULL DEFAULT 'AMERICAS',
  ADD COLUMN "gameVersionId" TEXT,
  ADD COLUMN "sourceUrl" TEXT,
  ADD COLUMN "verificationStatus" "DataVerificationStatus" NOT NULL DEFAULT 'PENDING';

CREATE TABLE "GameDataSource" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "dataUseNote" TEXT,
  "checkedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GameDataSource_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GameDataSource_url_key" ON "GameDataSource"("url");

CREATE TABLE "GameVersion" (
  "id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "server" "GameServer" NOT NULL,
  "releasedAt" TIMESTAMP(3),
  "sourceId" TEXT,
  "verificationStatus" "DataVerificationStatus" NOT NULL DEFAULT 'PENDING',
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GameVersion_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GameVersion_code_server_key" ON "GameVersion"("code", "server");

CREATE TABLE "GameClassEvolution" (
  "id" TEXT NOT NULL,
  "gameClassId" TEXT NOT NULL,
  "tier" "ClassEvolutionTier" NOT NULL,
  "name" TEXT NOT NULL,
  "maxJobLevel" INTEGER,
  "skillPointCap" INTEGER,
  "sourceId" TEXT,
  "gameVersionId" TEXT,
  "verificationStatus" "DataVerificationStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "GameClassEvolution_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GameClassEvolution_gameClassId_tier_key" ON "GameClassEvolution"("gameClassId", "tier");
CREATE INDEX "GameClassEvolution_verificationStatus_tier_idx" ON "GameClassEvolution"("verificationStatus", "tier");

CREATE TABLE "GameSkill" (
  "id" TEXT NOT NULL,
  "evolutionId" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "maxLevel" INTEGER NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "sourceId" TEXT,
  "gameVersionId" TEXT,
  "verificationStatus" "DataVerificationStatus" NOT NULL DEFAULT 'PENDING',
  "requirementsVerified" BOOLEAN NOT NULL DEFAULT false,
  "effectsVerified" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "GameSkill_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GameSkill_slug_key" ON "GameSkill"("slug");
CREATE INDEX "GameSkill_evolutionId_sortOrder_idx" ON "GameSkill"("evolutionId", "sortOrder");
CREATE INDEX "GameSkill_verificationStatus_idx" ON "GameSkill"("verificationStatus");

CREATE TABLE "SkillRequirement" (
  "id" TEXT NOT NULL,
  "skillId" TEXT NOT NULL,
  "requiredSkillId" TEXT NOT NULL,
  "requiredLevel" INTEGER NOT NULL,
  "sourceId" TEXT,
  "verificationStatus" "DataVerificationStatus" NOT NULL DEFAULT 'PENDING',
  CONSTRAINT "SkillRequirement_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SkillRequirement_skillId_requiredSkillId_key" ON "SkillRequirement"("skillId", "requiredSkillId");

CREATE TABLE "SkillEffect" (
  "id" TEXT NOT NULL,
  "skillId" TEXT NOT NULL,
  "level" INTEGER NOT NULL,
  "description" TEXT NOT NULL,
  "sourceId" TEXT,
  "verificationStatus" "DataVerificationStatus" NOT NULL DEFAULT 'PENDING',
  CONSTRAINT "SkillEffect_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SkillEffect_skillId_level_key" ON "SkillEffect"("skillId", "level");

CREATE TABLE "GameAsset" (
  "id" TEXT NOT NULL,
  "skillId" TEXT,
  "sourceId" TEXT,
  "assetUrl" TEXT,
  "sourceUrl" TEXT,
  "license" TEXT,
  "licenseStatus" "AssetLicenseStatus" NOT NULL DEFAULT 'PENDING',
  "verificationStatus" "DataVerificationStatus" NOT NULL DEFAULT 'PENDING',
  "placeholder" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "GameAsset_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GameAsset_skillId_key" ON "GameAsset"("skillId");

CREATE TABLE "BuildSkill" (
  "buildId" TEXT NOT NULL,
  "skillId" TEXT NOT NULL,
  "level" INTEGER NOT NULL,
  CONSTRAINT "BuildSkill_pkey" PRIMARY KEY ("buildId", "skillId")
);
CREATE INDEX "BuildSkill_skillId_idx" ON "BuildSkill"("skillId");

ALTER TABLE "GameClassEvolution" ADD CONSTRAINT "GameClassEvolution_gameClassId_fkey" FOREIGN KEY ("gameClassId") REFERENCES "GameClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameClassEvolution" ADD CONSTRAINT "GameClassEvolution_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "GameDataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "GameVersion" ADD CONSTRAINT "GameVersion_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "GameDataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Build" ADD CONSTRAINT "Build_gameVersionId_fkey" FOREIGN KEY ("gameVersionId") REFERENCES "GameVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CatalogItem" ADD CONSTRAINT "CatalogItem_gameVersionId_fkey" FOREIGN KEY ("gameVersionId") REFERENCES "GameVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "GameClassEvolution" ADD CONSTRAINT "GameClassEvolution_gameVersionId_fkey" FOREIGN KEY ("gameVersionId") REFERENCES "GameVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "GameSkill" ADD CONSTRAINT "GameSkill_evolutionId_fkey" FOREIGN KEY ("evolutionId") REFERENCES "GameClassEvolution"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameSkill" ADD CONSTRAINT "GameSkill_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "GameDataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "GameSkill" ADD CONSTRAINT "GameSkill_gameVersionId_fkey" FOREIGN KEY ("gameVersionId") REFERENCES "GameVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SkillRequirement" ADD CONSTRAINT "SkillRequirement_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "GameSkill"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SkillRequirement" ADD CONSTRAINT "SkillRequirement_requiredSkillId_fkey" FOREIGN KEY ("requiredSkillId") REFERENCES "GameSkill"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SkillRequirement" ADD CONSTRAINT "SkillRequirement_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "GameDataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SkillEffect" ADD CONSTRAINT "SkillEffect_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "GameSkill"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SkillEffect" ADD CONSTRAINT "SkillEffect_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "GameDataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "GameAsset" ADD CONSTRAINT "GameAsset_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "GameSkill"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameAsset" ADD CONSTRAINT "GameAsset_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "GameDataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "BuildSkill" ADD CONSTRAINT "BuildSkill_buildId_fkey" FOREIGN KEY ("buildId") REFERENCES "Build"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BuildSkill" ADD CONSTRAINT "BuildSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "GameSkill"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
