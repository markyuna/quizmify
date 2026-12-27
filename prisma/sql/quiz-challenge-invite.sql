-- Inviting friends who already have an account to a challenge
-- (src/lib/challengeInvites.ts). Only adds a table and a column: no existing
-- row changes. Run once, before deploying the code that uses them; the code
-- already deployed ignores them.
BEGIN;

CREATE TABLE IF NOT EXISTS "QuizChallengeInvite" (
    "challengeId" VARCHAR(16) NOT NULL,
    "userId" TEXT NOT NULL,
    "invitedById" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QuizChallengeInvite_pkey" PRIMARY KEY ("challengeId", "userId")
);

CREATE INDEX IF NOT EXISTS "QuizChallengeInvite_userId_createdAt_idx" ON "QuizChallengeInvite"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "QuizChallengeInvite_invitedById_createdAt_idx" ON "QuizChallengeInvite"("invitedById", "createdAt");

-- Same as every other table here: RLS on with no policy, so the public
-- Supabase API key can't read it. The app connects as the table owner.
ALTER TABLE "QuizChallengeInvite" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "NotificationPreference" ADD COLUMN IF NOT EXISTS "challengeInviteNotifications" BOOLEAN NOT NULL DEFAULT true;

COMMIT;
