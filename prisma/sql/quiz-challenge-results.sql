-- Telling people the results of the challenges they created
-- (src/lib/challenge.ts, src/lib/challengeNotifications.tsx). Only adds
-- columns: no existing value changes. Run once, before deploying the code that
-- uses them; the code already deployed ignores them.
BEGIN;

ALTER TABLE "QuizChallenge" ADD COLUMN IF NOT EXISTS "resultsSeenAt" TIMESTAMP(3);
ALTER TABLE "QuizChallengePlay" ADD COLUMN IF NOT EXISTS "finishedAt" TIMESTAMP(3);
ALTER TABLE "NotificationPreference" ADD COLUMN IF NOT EXISTS "challengeResultNotifications" BOOLEAN NOT NULL DEFAULT true;

COMMIT;
