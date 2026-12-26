-- Optional name typed by someone who plays a challenge without an account
-- (QuizChallengePlay.guestName in prisma/schema.prisma). Only adds an empty
-- column: no existing row changes. Run once, before deploying the code that
-- uses it.
ALTER TABLE "QuizChallengePlay" ADD COLUMN IF NOT EXISTS "guestName" VARCHAR(30);
