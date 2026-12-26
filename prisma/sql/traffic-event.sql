-- Funnel steps for /admin/funnel (model TrafficEvent in prisma/schema.prisma).
-- Only adds a table: no existing table or row is touched. Run once, after
-- traffic-page-view.sql.
BEGIN;

-- CreateTable
CREATE TABLE "TrafficEvent" (
    "visitorHash" VARCHAR(32) NOT NULL,
    "name" VARCHAR(20) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TrafficEvent_pkey" PRIMARY KEY ("visitorHash","name")
);

-- CreateIndex
CREATE INDEX "TrafficEvent_createdAt_idx" ON "TrafficEvent"("createdAt");

-- Same as every other table here: RLS on with no policy, so the public
-- Supabase API key can't read it. The app connects as the table owner.
ALTER TABLE "TrafficEvent" ENABLE ROW LEVEL SECURITY;

COMMIT;
