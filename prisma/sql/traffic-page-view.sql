-- Page views for /admin/traffic (model TrafficPageView in prisma/schema.prisma).
-- Only adds a table: no existing table or row is touched. Run once.
BEGIN;

-- CreateTable
CREATE TABLE "TrafficPageView" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "visitorHash" VARCHAR(32) NOT NULL,
    "path" VARCHAR(200) NOT NULL,
    "referrerHost" VARCHAR(120),
    "source" VARCHAR(80),
    "utmMedium" VARCHAR(80),
    "utmCampaign" VARCHAR(120),
    "country" VARCHAR(2),
    "device" VARCHAR(10) NOT NULL,
    "browser" VARCHAR(40),
    "os" VARCHAR(40),
    "language" VARCHAR(3),
    "engagedMs" INTEGER NOT NULL DEFAULT 0,
    "interacted" BOOLEAN NOT NULL DEFAULT false,
    "isBot" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TrafficPageView_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TrafficPageView_createdAt_idx" ON "TrafficPageView"("createdAt");

-- CreateIndex
CREATE INDEX "TrafficPageView_visitorHash_createdAt_idx" ON "TrafficPageView"("visitorHash", "createdAt");

-- Same as every other table here: RLS on with no policy, so the public
-- Supabase API key can't read it. The app connects as the table owner.
ALTER TABLE "TrafficPageView" ENABLE ROW LEVEL SECURITY;

COMMIT;
