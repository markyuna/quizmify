-- Error log for /admin/errors (model AppError in prisma/schema.prisma) and the
-- NotificationLog type of the admins' weekly report. Only adds a table and an
-- enum value: no existing table or row is touched. Run once.
BEGIN;

-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'admin_weekly_report';

-- CreateTable
CREATE TABLE "AppError" (
    "fingerprint" VARCHAR(32) NOT NULL,
    "day" DATE NOT NULL,
    "source" VARCHAR(10) NOT NULL,
    "scope" VARCHAR(160) NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "message" VARCHAR(300) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "firstSeenAt" TIMESTAMP(3) NOT NULL,
    "lastSeenAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AppError_pkey" PRIMARY KEY ("fingerprint","day")
);

-- CreateIndex
CREATE INDEX "AppError_day_idx" ON "AppError"("day");

-- Same as every other table here: RLS on with no policy, so the public
-- Supabase API key can't read it. The app connects as the table owner.
ALTER TABLE "AppError" ENABLE ROW LEVEL SECURITY;

COMMIT;
