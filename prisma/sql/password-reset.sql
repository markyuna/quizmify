-- "Forgot my password" links (model PasswordResetToken in
-- prisma/schema.prisma). Only adds a table: no existing table or row is
-- touched. Run once, before deploying the code that uses it: deleting an
-- account also looks here.
BEGIN;

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "tokenHash" VARCHAR(64) NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateIndex
CREATE INDEX "PasswordResetToken_userId_createdAt_idx" ON "PasswordResetToken"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "PasswordResetToken_createdAt_idx" ON "PasswordResetToken"("createdAt");

-- Same as every other table here: RLS on with no policy, so the public
-- Supabase API key can't read it. The app connects as the table owner.
ALTER TABLE "PasswordResetToken" ENABLE ROW LEVEL SECURITY;

COMMIT;
