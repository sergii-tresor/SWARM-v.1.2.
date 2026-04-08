-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "avatar" TEXT,
    "platform" TEXT NOT NULL,
    "aiScore" REAL NOT NULL DEFAULT 0,
    "confidence" REAL NOT NULL DEFAULT 0,
    "branch" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Scraped',
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "location" TEXT,
    "aiAnalysis" TEXT,
    "text" TEXT NOT NULL,
    "platformId" TEXT,
    "sourceUrl" TEXT,
    "lastActivity" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "LeadHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LeadHistory_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Post" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "platform" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "publishTime" DATETIME NOT NULL,
    "topic" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "tone" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Activity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'singleton',
    "claudeKey" TEXT,
    "telegramToken" TEXT,
    "metaLogin" TEXT,
    "metaPass" TEXT,
    "xLogin" TEXT,
    "xPass" TEXT,
    "liLogin" TEXT,
    "liPass" TEXT,
    "minScore" REAL NOT NULL DEFAULT 7,
    "themes" TEXT,
    "selectedThemeIds" TEXT NOT NULL DEFAULT '[]',
    "activeLanguages" TEXT NOT NULL DEFAULT '["ru"]',
    "globalMinusWords" TEXT NOT NULL DEFAULT '[]',
    "oneThemePerSession" BOOLEAN NOT NULL DEFAULT true,
    "randomizeKeys" BOOLEAN NOT NULL DEFAULT true,
    "refreshMin" INTEGER NOT NULL DEFAULT 30,
    "refreshMax" INTEGER NOT NULL DEFAULT 120,
    "platforms" TEXT NOT NULL DEFAULT '[]',
    "emailAlerts" BOOLEAN NOT NULL DEFAULT true,
    "telegramAlerts" BOOLEAN NOT NULL DEFAULT true,
    "dailyDigest" BOOLEAN NOT NULL DEFAULT false,
    "digestEmail" TEXT,
    "dataRetention" INTEGER NOT NULL DEFAULT 90,
    "autoScore" BOOLEAN NOT NULL DEFAULT true,
    "autoGenPosts" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DailyMetric" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL,
    "platform" TEXT NOT NULL,
    "totalLeads" INTEGER NOT NULL DEFAULT 0,
    "scoredLeads" INTEGER NOT NULL DEFAULT 0,
    "pipelineActive" INTEGER NOT NULL DEFAULT 0,
    "conversions" INTEGER NOT NULL DEFAULT 0,
    "conversionPct" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "Lead_status_idx" ON "Lead"("status");

-- CreateIndex
CREATE INDEX "Lead_aiScore_idx" ON "Lead"("aiScore");

-- CreateIndex
CREATE INDEX "Lead_platform_idx" ON "Lead"("platform");

-- CreateIndex
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");

-- CreateIndex
CREATE INDEX "Lead_lastActivity_idx" ON "Lead"("lastActivity");

-- CreateIndex
CREATE UNIQUE INDEX "Lead_platform_platformId_key" ON "Lead"("platform", "platformId");

-- CreateIndex
CREATE INDEX "LeadHistory_leadId_idx" ON "LeadHistory"("leadId");

-- CreateIndex
CREATE INDEX "LeadHistory_createdAt_idx" ON "LeadHistory"("createdAt");

-- CreateIndex
CREATE INDEX "Post_status_idx" ON "Post"("status");

-- CreateIndex
CREATE INDEX "Post_publishTime_idx" ON "Post"("publishTime");

-- CreateIndex
CREATE INDEX "Post_platform_idx" ON "Post"("platform");

-- CreateIndex
CREATE INDEX "Activity_createdAt_idx" ON "Activity"("createdAt");

-- CreateIndex
CREATE INDEX "Activity_type_idx" ON "Activity"("type");

-- CreateIndex
CREATE INDEX "DailyMetric_date_idx" ON "DailyMetric"("date");

-- CreateIndex
CREATE UNIQUE INDEX "DailyMetric_date_platform_key" ON "DailyMetric"("date", "platform");
