-- Challenges between friends (models QuizChallenge and QuizChallengePlay in
-- prisma/schema.prisma). Only adds two tables: no existing table or row is
-- touched. Run once, before deploying the code that uses them.
BEGIN;

-- CreateTable
CREATE TABLE "QuizChallenge" (
    "id" VARCHAR(16) NOT NULL,
    "gameId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QuizChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizChallengePlay" (
    "gameId" TEXT NOT NULL,
    "challengeId" VARCHAR(16) NOT NULL,
    "player" VARCHAR(64) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QuizChallengePlay_pkey" PRIMARY KEY ("gameId")
);

-- CreateIndex
CREATE UNIQUE INDEX "QuizChallenge_gameId_key" ON "QuizChallenge"("gameId");

-- CreateIndex
CREATE UNIQUE INDEX "QuizChallengePlay_challengeId_player_key" ON "QuizChallengePlay"("challengeId", "player");

-- Same as every other table here: RLS on with no policy, so the public
-- Supabase API key can't read them. The app connects as the table owner.
ALTER TABLE "QuizChallenge" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuizChallengePlay" ENABLE ROW LEVEL SECURITY;

COMMIT;
