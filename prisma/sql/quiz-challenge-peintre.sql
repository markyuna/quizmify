-- Challenges made from a painter game (QuizChallenge.peintreGameId in
-- prisma/schema.prisma): a challenge now comes from either a quiz or a painter
-- game. Existing rows don't change. Run once, before deploying the code that
-- uses it; the code already deployed keeps working after it.
BEGIN;

ALTER TABLE "QuizChallenge" ALTER COLUMN "gameId" DROP NOT NULL;
ALTER TABLE "QuizChallenge" ADD COLUMN IF NOT EXISTS "peintreGameId" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "QuizChallenge_peintreGameId_key" ON "QuizChallenge"("peintreGameId");

COMMIT;
