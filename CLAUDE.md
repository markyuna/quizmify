# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Working with this repo

- **Language**: always write explanations, reports and replies to the user in Spanish (code, identifiers and code comments stay in English).
- **Report before code**: for non-trivial changes, describe the investigation/plan and get a go-ahead before editing.
- **Shared database**: local `npm run dev` and one-off scripts hit the same production Supabase DB — there is no separate dev database. Treat local runs with the same care as production.
- **Restart after `prisma generate`**: `next dev` caches the old generated client; always restart the dev server after `npx prisma generate` or schema changes won't take effect.
- **No Vercel previews for `claude/*` branches** (`git.deploymentEnabled` in `vercel.json`): they used up the Hobby plan's daily deployments. Only merges to `main` and other branches deploy, so check a change with a local build.
- **Data-modification approval**: get explicit confirmation before any script-driven DB write or delete, even a single row.

## Commands

`npm run dev` / `build` / `lint` are the standard `next` / `eslint` scripts; Prisma via `npx prisma generate` / `db push` / `studio`. `npm test` runs `tests/*.test.mjs` with Node's built-in runner (no framework) — only modules without `@/` imports can be tested this way.

Migrations/`db push` run against `DIRECT_URL` (see `prisma.config.ts`), while the app itself connects via `DATABASE_URL` through a `pg.Pool` + `PrismaPg` driver adapter (`src/lib/db.ts`) — Prisma 7 with `relationMode = "prisma"`, no native FKs.

## Architecture

Quizmify is a Next.js 16 app-router application. Users sign in with Google OAuth (or email/password), pick a topic and difficulty, and play MCQ quizzes. It has a full gamification layer (XP, levels, streaks, trophies, certificates), a Stripe-backed Pro tier, guest mini-games for unauthenticated visitors, and email notifications driven by Vercel Cron.

**This is not the Next.js you know.** Next.js 16 has breaking API/convention changes from training data — read `node_modules/next/dist/docs/` before writing framework code, and heed deprecation notices (see `AGENTS.md`).

### Data layer — two databases

- **PostgreSQL via Supabase + Prisma** (`src/lib/db.ts`): persists users, games, questions, attempts, XP/levels, streaks, trophies, certificates, friendships, referrals, guest attempts, and notification logs. Prisma client is generated into `src/generated/prisma/` (non-standard output path set in `prisma/schema.prisma`). Always import from `@/generated/prisma/client`, not from `@prisma/client`.

- **`updateMany()` with a condition is not a lock.** With `relationMode = "prisma"` it selects the matching ids, then updates them without checking the condition again, so simultaneous requests all get `count: 1`. **Any transaction that spends or awards something (Neurons, XP, Pro days) starts with `lockUser(tx, userId)`** (`src/lib/userLock.ts`) and reads what it depends on after it. The exceptions are repeats that a unique constraint already stops (the daily challenge, a referral). Without a user to lock, use one raw `UPDATE … WHERE … RETURNING` (see `resetPassword()`).

- **Supabase JS client** (`src/lib/supabase-admin.ts`): used as a question cache (`mcq_questions` table, mirrored by the `McqQuestion` model for reference — Prisma never queries it directly). The cache-then-generate pipeline lives in `src/lib/questionSourcing.ts`'s `sourceQuestions()`: fetch a pool of cached questions (`amount * 3`, deduped by question text), top it up with OpenAI generation when thin, save new questions back to the cache, then shuffle and slice. Both `/api/game` and the adaptive-difficulty next-batch route share this function so cache growth and randomization behave identically.

Many models carry inline schema comments explaining *why* a field exists (e.g. why `Certificate.topic` defaults to `""` instead of `null`, why `DailyChallenge.date` is a string, why XP is never clamped but level is capped for free users, why `UserDailyAttempt` exists purely to dedupe XP, why `NeuronTransaction` is an append-only ledger rather than a running counter, why `CuratedQuizCompletion` and `CategoryRecommendationMascota` exist) — read `prisma/schema.prisma` directly rather than re-deriving that reasoning.

### Auth

NextAuth v4 with the Prisma adapter and both Google and Credentials (bcrypt) providers. Session strategy is **JWT**, not database — Credentials sign-in can't revalidate against a DB session on every request, so all providers use JWT once signed in; the adapter still creates/links `User`/`Account` rows for Google sign-ins. `getAuthSession()` (`src/lib/nextauth.ts`) is the server-side helper used in every route/page that needs the current user — it also enforces a 30-minute idle timeout server-side (`IDLE_TIMEOUT_MS`), bumped by the client's idle-timeout hook via `useSession().update()`.

**Login and register pages** share `AuthLayout` (Google button first, then the email form) and `AuthField` (`src/components/auth/`). The messages in `src/schemas/form/auth.ts` are keys of `Auth.errors`, translated by the field. Google errors come back as `/login?error=OAuth…`. The idle sign-out passes the current page as `callbackUrl`. A page that needs an account does the same: `redirect(authPath("/login", <its address>))`, never plain `/login` or `/`.

**Forgotten password** (`src/lib/passwordReset.tsx`, limits in `passwordResetConfig.ts`): `/forgot-password` → email with a link → `/reset-password` → signed in. Routes under `/api/auth/password-reset/*` (request, `check`, `confirm`). `PasswordResetToken` is created by hand from `prisma/sql/password-reset.sql`.

- **Never reveal whether an email has an account**: the request always gets the same answer, and the lookup and the email happen in `after()` so the time doesn't tell either. Over the limit (3 an hour, 10 a day per account) it silently sends nothing. A Google-only account is told by email to use Google.
- **The token never reaches a server log or a statistic**: only its SHA-256 is stored, the link carries it after `#`, the page strips it from the address at once and `VercelInsights.tsx` drops the hash. Opening the link doesn't use it up (mail scanners open links); saving does, along with the account's other links.
- Sessions open on other devices aren't closed (JWT): they end after 30 idle minutes.

### Profile photo

`ProfilePhotoCard.tsx` on `/account` (all users, not Pro-gated) → `/api/user/avatar` (`POST` multipart upload, `PATCH { source: "mascot" | "google" }`, `DELETE`); helpers in `src/lib/profilePhoto.ts`. Uploads go to the public `avatars` Supabase bucket (2 MB, jpeg/png/webp, type sniffed from magic bytes) at `<userId>/<timestamp>.<ext>`; a replaced upload is deleted. The mascot option is resolved server-side from `personalityAnimal`, so only the user's own animal can be picked. `User.googleImage` keeps the Google picture restorable (refreshed by `events.signIn`, lazily backfilled from `image`). Since the photo lives in the JWT, the card calls `update({ refreshProfile: true })` and the `jwt` callback re-reads `image` from the DB only for that payload.

### Paywall / Pro tier

`src/lib/paywall.ts` is the single source of truth for entitlement — every Pro gate should read through `isEffectivelyPro()`, `isUserPro()`, or `isUserAtFreeLimit()` rather than checking `subscriptionStatus` directly. Pro access comes from two independent sources that both need to be true-or-active: a real Stripe subscription (`subscriptionStatus === "pro"`) or a temporary grant (`premiumUntil` in the future, set by referrals or the free trial). Free-tier accounts are capped at `FREE_XP_CAP` (`src/lib/stripe.ts`, derived from `FREE_LEVEL_CAP = 2`) — `/api/quiz/submit` clamps stored XP just below that cap rather than ever letting it reach the ceiling.

`/upgrade` (server component) shows signed-out visitors a way to sign up and come back, free accounts the checkout (also during a trial, with the days left), and buyers their plan. `hasBoughtPro()` tells a purchase from a grant, only for deciding whether to offer the purchase. After paying, `ProPaymentPending` waits for the webhook: "welcome" is only ever shown to an account that is Pro in the database.

- **Price**: `getProPrice()` (`src/lib/proPrice.ts`) reads it from the Stripe price the checkout charges (cached 1 h, 5,99 € if Stripe can't be asked). Never write it in a catalog; the terms of sale (`src/content/legal/cgu-cgv.ts`) state it and must match.
- **Opening a payment** always goes through `createCheckoutSession()` (`src/lib/stripeCheckout.ts`), for Pro and Neuron packs: it replaces a saved Stripe customer that Stripe no longer knows (made in test mode, or deleted), which otherwise blocks every payment of that account.
- **Benefits**: one list, `ProPerks` (`src/components/pro/`), used by the page and the paywall modal. Only list what the code really does.
- Pro accounts can buy Neurons: just their first game of the day in each game is free.
- A button that sends the visitor to another site (Stripe, Google) resets itself with `usePageRestored()`, or it stays on "redirecting…" when they press Back.

Stripe env vars: `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`.

### API routes

All routes live in `src/app/api/` — `ls` it for the map. Request/response Zod schemas: `src/schemas/form/quiz.ts`. Cron targets (`/api/cron/*`) are declared in `vercel.json`. Adaptive-difficulty quizzes fetch their second half from a `next-batch` route (see below).

### AI question generation

`src/lib/questionGeneration.ts` builds prompts and calls OpenAI (`src/lib/openai.ts`, direct client with `response_format: { type: "json_object" }`) to generate/dedupe/shuffle MCQ batches. `src/lib/gpt.ts` exports `strict_output`, a separate lower-level wrapper that retries JSON parsing up to 3 times — not on the active `/api/game` path but available for other structured-output needs. Default model for MCQ generation: `process.env.OPENAI_MODEL ?? "gpt-4o"`. A handful of lighter-weight call sites (`strict_output`'s own default, `categoryTopics.ts`, `recommendations.ts`) hardcode `gpt-4.1-mini` instead — that's independent of `OPENAI_MODEL` and only applies to topic suggestions/recommendations, not the main quiz-generation path.

**Known-fact guard**: `src/lib/questionCorrections.ts` holds the prompt's accuracy rules and a list of facts the model has got wrong before; `sourceQuestions()` drops any cached or generated question that breaks one, before it is saved or served. A newly reported factual error gets a rule there and a case in `tests/questionCorrections.test.mjs`, besides the fix to the stored rows.

**AI prompt scoping**: every generation prompt gets a `CRITICAL SCOPE CONSTRAINT` block injected (`questionGeneration.ts`, built from `categoryName`/`countryScope`) so a topic stays pinned to its category — e.g. "Les fleuves" under "La France" can't drift into rivers worldwide. `categorySlug` is persisted on `Game` at creation time; the `next-batch` route re-derives `categoryName`/`countryScope` from that stored value rather than doing a fresh lookup, so the second half of an adaptive-difficulty quiz gets the exact same scope constraint as the first half.

**Adaptive difficulty**: quizzes with `amount >= MIN_QUESTIONS_FOR_ADAPTIVE_DIFFICULTY` (`src/lib/adaptiveDifficulty.ts`) generate only the first half up front; the second half is generated by a `next-batch` route once the player reaches it, adjusted based on in-quiz performance.

**Request limits** (`src/lib/requestLimit.ts`, tested): 20 quizzes an hour per player (counted in the database, plus in memory for those still generating), 40 per IP for guests (a classroom shares one), 30 second halves an hour, 10 Akinator questions a minute. In memory each server instance counts on its own, and nothing is stored. A new route that calls OpenAI needs its own limit there; a refusal is a 429 with a stable code, translated by the UI. `next-batch` generates once per game at a time, and simultaneous requests get the same questions.

**Puzzle Mode**: a Pro-only feature (`src/lib/puzzleImage.ts`) that generates a DALL-E image for the quiz topic and persists it to Supabase Storage (OpenAI's own image URLs expire after ~1 hour). A game's `puzzleImageUrl` being non-null is what drives the jigsaw-reveal UI in `MCQ.tsx` — there's no separate boolean flag. Every image prompt (here and in Puzzle du Jour) carries a family-friendly `SAFE_CONTENT_CLAUSE`, since harmless topics like famous artworks tripped OpenAI's moderation as sexual. On a moderation rejection Puzzle Mode retries once with an abstract, figure-free prompt; if that's rejected too, `/api/game` returns `PUZZLE_TOPIC_BLOCKED` (422) and the UI asks for another topic or no Puzzle Mode. Distinct from **Puzzle du Jour** below, which is a separate daily jigsaw game, not tied to a quiz's `puzzleImageUrl`.

### Guest games

Unauthenticated visitors get 3 daily mini-games (word-of-the-day, photo-of-the-day, math-target), each at `/games/<key>` (the old `/games?game=<key>` redirects there). Each registers a `GuestGameDefinition` (challenge generator + grader) in `src/lib/games/registerAll.ts`; shared plumbing in `src/lib/guestPlay.ts` handles daily rotation (`DailyGameChallenge`, one row per game/day/language), the one-attempt-per-guest-per-day guard, and claiming attempts onto a real account on signup (`GuestAttempt.claimedByUserId`). The guest identity is a non-PII opaque `guestId` minted client-side and stored in a cookie — it's a partition key, not a security boundary, mirroring the `quizmify_ref` referral cookie.

### Gamification

XP and levels are tracked on the `User` model (`xp`, `level`). XP math lives in `src/lib/xp.ts` (`calculateEarnedXpBreakdown`, `calculateLevel`); the dashboard reads progress via `getLevelProgress(totalXp)`. Streaks (`src/lib/streak.ts`, with monthly streak-protection tokens) and trophies (perfect score / streak) round out the loop. Certificates (`src/lib/certificates.ts`) are earned milestones (`quizzes_50`, `category_mastery`, `streak_7`) rendered to PDF via `pdfkit` (`src/lib/pdf/`) — `pdfkit` is excluded from Next's server bundling (`serverExternalPackages` in `next.config.ts`) because it reads font metrics relative to its own `__dirname`. XP and Neuronas (below) are two independent currencies — don't assume XP logic applies to Neurons or vice versa.

### Neuronas (virtual currency)

Neurons (`User.neuronsBalance`) are a second, independent currency — deliberately never sharing calculation logic with `src/lib/xp.ts` (a past bug leaked `completionXp` across systems when they shared a computation, so `src/lib/neurons.ts` stays its own module by design).

- **Earning**: `creditNeuronsForQuiz()` awards 50 Neurons per 10 accumulated correct answers, counted only across medium/hard-difficulty games (`ELIGIBLE_DIFFICULTIES`) — easy games earn nothing. The total is derived fresh on every call from `Attempt` history plus the `NeuronTransaction` ledger (never a separate running counter), so nothing can drift out of sync. Must run inside the same `$transaction` as the rest of `/api/quiz/submit`. `getNeuronsProgress()` exposes the same "how close to the next batch" math for dashboard reads outside a transaction.
- **Personality-test bonus**: `withPersonalityBonus()` merges a one-time +50 Neuron bonus into the same `tx.user.update()` call that first sets `personalityAnimal` (i.e. only on transition from `null` to a value), via Prisma's nested `neuronTransactions` write — ledger row, balance increment, and animal assignment happen as one write.
- **Spending**: `src/lib/neurons/costs.ts` holds `NEURON_UNLOCK_COSTS`, currently one entry — unlocking Puzzle du Jour costs 50 Neurons. Kept separate from `ALL_GAMES` (`src/lib/games/allGames.ts`), which is presentation-layer config for listing games; the Neuron price a `pro-neuron` entry displays is imported from here. Expect more `gameKey` entries here as more Neuron-unlockable games ship.
- **Charging**: always through `spendNeurons()` (`src/lib/neurons.ts`), which locks the player, checks the balance and writes the ledger row. The create routes also look for an open game again after `lockUser()`, so a double click gets the same game instead of paying twice.
- **Buying packs** (`neurons/shop.ts`, `NeuronsShop.tsx`, `/api/checkout/neurons`): the buyer accepts the terms of sale first (`TermsCheckbox`, shared with Pro). A pack can be returned for `NEURON_PACK_REFUND_DAYS` (14) while none of its Neurons is spent, the ones owned before counting as spent first; this is the legal right of withdrawal, so never make packs plainly non-refundable. The buyer does it themselves in "Your recent purchases" on `/history?tab=neurons` (`neurons/refunds.ts`, rules in `neurons/lots.ts`, tested): the Neurons leave first, then Stripe refunds; if Stripe refuses, the purchase stays `refunding` and the admins are told to refund by hand. Refunding in Stripe directly, and any Pro refund, takes nothing back by itself. The receipt email with date and time is required by law.
- **Purchase email** (`src/lib/purchaseConfirmation.tsx`): sent once per payment by the Stripe webhook, for packs and Pro, in the language of the checkout (`metadata.locale`). It writes out the refund conditions because the law asks for a copy the buyer keeps: change it together with `cgu-cgv.ts` and the checkbox texts.
- **Ledger**: `NeuronTransaction` (append-only, types include `earn_quiz` and `bonus_personality`) is the source of truth `creditNeuronsForQuiz` reconciles against — it never re-credits a batch already reflected in the ledger.

### Puzzle du Jour

A Pro-only daily jigsaw puzzle, separate from "Puzzle Mode" (see AI question generation above) — don't conflate the two. Routes under `/api/puzzle-du-jour/*`; core config in `src/lib/puzzleDuJour.ts` and image generation in `puzzleDuJourImage.ts`.

- Gated by `isEffectivelyPro()` (same paywall helper as everywhere else) in both `route.ts` and `eligibility/route.ts`.
- `PUZZLE_DU_JOUR_DAILY_LIMIT = 2` puzzle rows per user per UTC day; a topic rejected by moderation never creates a row, so it doesn't count against the limit.
- Fixed grid per difficulty — easy 4×4, medium 7×7, hard 10×10 (`PUZZLE_DU_JOUR_GRID`) — picked from the product spec's ranges, not randomized within them.
- Flat XP per difficulty (20/35/50, `PUZZLE_DU_JOUR_XP`) — deliberately not derived from `calculateEarnedXpBreakdown`, since there's no "correct answers" concept here.
- Deliberately isolated from `guestPlay.ts` — it shares nothing with the guest daily-games system.
- Can also be unlocked with Neurons (`NEURON_UNLOCK_COSTS.puzzleDuJour`, currently 50) rather than only via Pro status — check `neurons/costs.ts` and the eligibility route together when working on access logic.
- Creation UI (`PuzzleDuJourCreation.tsx`): `PuzzleDuJourHeader.tsx` renders the multicolour "Puzzle" title (one brand colour per letter) plus an `animate-puzzle-bounce` SVG piece — keyframes live in `globals.css`, `prefers-reduced-motion`-guarded. Topic suggestions from `GET /api/puzzle-du-jour/suggestions` render through `PopularThemesCarousel.tsx`, a dumb component that shows nothing for <2 themes, a plain grid for 2–4, and a paginated carousel (2 mobile / 4 desktop, prev/next, dot indicators, ←/→ keys, fade+slide) for 5+. The fetch uses an `AbortController` + 8s timeout and falls back to an empty list on error.

### Akinator

A "20 questions" game: the AI holds a secret character and the player asks yes/no questions to work out who it is. Same shape as Morpion — `src/app/akinator/page.tsx` (creation) + `src/app/akinator/[gameId]/page.tsx` (play, client components reading `gameId` via `useParams()`), routes under `src/app/api/akinator/*` (`route.ts` create, `eligibility`, `[gameId]`, `[gameId]/question`, `[gameId]/guess`).

- Free users pay `AKINATOR_COST_PER_GAME` (`src/lib/neurons/costs.ts`, currently 50) — a direct per-play debit like Morpion, taken in the same `$transaction` that creates the game, logged as a `spend_akinator` `NeuronTransaction`. Pro is unlimited (`isEffectivelyPro`).
- Secret character comes from `src/lib/akinator/characters.ts` (`AKINATOR_CHARACTERS`, 10 curated, localised names) — a hardcoded catalog, `characterKey` persisted on `AkinatorGame`.
- `AkinatorGame.conversation` is a JSON `AkinatorTurn[]` (`{ question, verdict, explanation }`); `src/lib/akinator/ai.ts` replays it into OpenAI chat messages on every `/question` call (chat completions are stateless). `answerQuestion` uses JSON mode + `temperature: 0.2` and the system prompt forbids leaking the name. `validateGuess` does a local normalise-and-compare against the character's aliases first, then one cheap OpenAI call for nicknames/spellings.
- `MAX_QUESTIONS = 20`, `AKINATOR_WIN_XP = 15` (`src/lib/akinator/config.ts`). A correct guess flips the game to `won` after `lockUser()` (so a double-submit can't double-credit XP) and awards XP with the same "xp accrues, level capped for free users" block as `/api/morpion/[gameId]/move`. `score = 20 - questionsAsked`.

### Challenges and share links

A finished quiz can be shared as a challenge ("Challenge a friend", on the MCQ result screen and `/statistics/[gameId]`): a friend plays the same questions at `/challenge/[id]`, with or without an account, and sees who won. Logic in `src/lib/challenge.ts`, routes under `/api/challenge/*`.

- `QuizChallenge` (one per game) and `QuizChallengePlay` (one per player) are created by hand from `prisma/sql/quiz-challenge.sql`, then `quiz-challenge-guest-name.sql`, `quiz-challenge-peintre.sql` and `quiz-challenge-results.sql`. Nothing is copied into the challenge: topic, name and score are read from the creator's game. A play is an ordinary `Game` with its own copy of the questions, so scoring, XP, the free limit and the guest claim work as for any quiz; it doesn't use up a guest's one free quiz (`challengePlay: { is: null }` in `/api/game`).
- **Painter games** can be shared too (`peintreGameId` instead of `gameId`). A play is still an ordinary easy quiz, holding the deck's questions in the player's own language: free, no Neurons either way. Its `categorySlug` is `PEINTRE_CHALLENGE_SLUG`, which isn't a category: a new place that turns past topics into quiz links must leave those out.
- **Names**: the creator's is public to whoever has the link (`formatPublicPlayerName`). Players' names are shown only to the creator. Someone who plays as a guest can type a name first (`QuizChallengePlay.guestName`, cleaned by `src/lib/playerName.ts`), shown as typed and marked "no account"; their account name is never shown for that play, even after they sign up — `/challenge/[id]` tells them so before they start. The privacy policy describes this.
- **Results for the creator**: `/challenge/[id]`, "My challenges" on the dashboard (`MyChallenges.tsx`, `listOwnChallenges()`) and a notice (`src/lib/challengeNotifications.tsx`: Web Push, else email, off with `NotificationPreference.challengeResultNotifications`). **Every route that ends a quiz must call `recordChallengeFinish(gameId)` in `after()`**: it stamps `QuizChallengePlay.finishedAt` once and sends at most one notice per challenge until its creator opens the page, which moves `QuizChallenge.resultsSeenAt`. Links to a creator's own challenge need `prefetch={false}` for that reason, and the notice links through `/login?callbackUrl=` because sessions expire after 30 idle minutes.
- **Inviting friends** (`src/lib/challengeInvites.ts`, `InviteFriends.tsx` in the share dialog and on the creator's `/challenge/[id]`, `POST /api/challenge/[id]/invites`): `QuizChallengeInvite` (`prisma/sql/quiz-challenge-invite.sql`), one per friend and challenge, `CHALLENGE_INVITES_PER_DAY` (20) per sender. The friend gets one notice (`notifyChallengeInvite()`, off with `NotificationPreference.challengeInviteNotifications`) and sees the invite in the bell and in "My challenges" until they finish the quiz, for 30 days at most. It goes away with the challenge or the friendship. A friend who played signed out is never listed as having played: the creator was told a guest did.
- The page is `noindex` (free-text topics) and its metadata and preview image are in the language of the questions, since apps fetch previews without a locale. Preview images: `renderShareImage()` (`src/lib/shareImage.tsx`); no emoji in them (`next/og` would download the glyphs), and flat colours only (chat apps drop images that are heavy or slow). The share dialog shows `/challenge/[id]/preview.png` so the CDN has it cached before the link is sent.
- **Every link the app offers to share** goes through `buildShareUrl()` (`src/lib/share.ts`), which tags it with a `SHARE_CAMPAIGNS` value; `/admin/funnel` breaks down visits and sign-ups by it. A new campaign needs its label in `AdminFunnel.shareLinks`.

### Personality test — "Quel animal es-tu ?"

Config in `src/lib/personalityTests/quelAnimalEsTu.config.ts`; routes under `/api/personality-tests/[testKey]/*` (`submit`, `confirm`, `retry`, `status`) plus `claim` (migrate a guest attempt onto a real account, mirroring `GuestAttempt.claimedByUserId`) and `mascot-nudge-dismiss`.

- Scores land on one of 6 animals (`ANIMAL_KEYS`: lion, dauphin, hibou, renard, loup, ours) via per-question `weights`.
- A second, independent axis (`categoryWeights`, present only on later questions) scores interest across the 18 real category slugs (`CATEGORY_SLUGS` — a hand-maintained literal list mirroring `src/lib/categories.ts`; must be kept in sync by hand) and feeds cold-start topic recommendations via `src/lib/categoryRecommendations.ts`. This axis never affects the animal result.
- First-time completion also grants the +50 Neuron bonus (`withPersonalityBonus`, see Neuronas above).
- UI touchpoints: `MascotDiscoveryNudge.tsx` (dashboard nudge), `PersonalityMascotCard.tsx`, `HeroMascot.tsx`.

### Curated quizzes

Hand-curated, image-based question sets that bypass AI generation entirely. Registry in `src/lib/curatedQuizzes/registry.ts` (`CURATED_QUIZZES`).

- **Empty today.** The only curated quiz, "Qui est le peintre?", was promoted to its own standalone game — see **Painter game** below. `quiEstLePeintre.ts` is kept on disk for reference; the machinery (`findCuratedQuiz`, the curated branches in `/api/game` and `/api/quiz/submit`, `CuratedQuizCompletion`) is left intact and inert for the next curated set.
- `findCuratedQuiz(categorySlug, topicNormalized)` is the only lookup path — keyed on the topic's canonical `topicNormalized` text, **never** the visitor's active UI locale.

### Painter game — "Qui est le peintre?"

A standalone game (`src/lib/peintre/`, routes `src/app/api/peintre/*`, pages `src/app/peintre/`), cloned from Crucigrama's skeleton minus the AI layer. Login-required; free users pay `PEINTRE_COST_PER_GAME` (`src/lib/neurons/costs.ts`, 50) per play, debited in the create `$transaction` (`spend_peintre` `NeuronTransaction`); Pro's first completed game per UTC day is free via `UserDailyFreeGame` (`gameKey "peintre"`).

- Content: static **decks** in `src/lib/peintre/decks.ts` (`PEINTRE_DECKS`, `findPeintreDeck`) — an art-movement question set of 10 "who painted this?" image MCQs each. Ships with `classiques` (the old curated 10) and `renaissance`. Painter names are literal French canonical strings (not i18n'd); titles/questions/explanations are localized under `Peintre.decks.<deckKey>` in `messages/{fr,es,en}.json`. Deck images: `curated-quiz-images/qui-est-le-peintre/<deckKey-or-flat>/<slug>.webp` (each deck carries its own `imageBaseUrl`).
- Flat XP on completion (`src/lib/peintre/config.ts`): `PEINTRE_XP_BASE = 10` + `PEINTRE_XP_PERFECT_BONUS = 10` for a 10/10 — deliberately not `calculateEarnedXpBreakdown`, same stance as Crucigrama/Puzzle du Jour.
- `PeintreGame` model (`deckKey`/`status` validated Strings, `answers` JSON). Grading is server-side only in `[gameId]/submit` (correct answers never reach the client mid-game); the `in_progress`→`completed` flip comes after `lockUser()` so a double-submit can't double-credit.
- Listed in `ALL_GAMES` as `kind: "pro-neuron"`, `href: "/peintre"`, `neuronCost: PEINTRE_COST_PER_GAME`.

### Category pages

`/quiz/categoria/[slug]`: `Categories.<slug>.seoTitle` is both the `<title>` and the `<h1>` (what people search for, ≤49 characters because the template adds the brand); `name` stays the short label used everywhere else and in AI prompts. `CategorySampleQuestions.tsx` shows ten questions with answers for the categories listed in `src/content/categoryQuestions/`. They are written and checked by hand in all three languages: never fill them from the AI question cache. Only promise "questions and answers" in the title of a category that has them.

- Both pages (`/categories` and this one) are one column of sections, like the homepage: `CategoryBreadcrumb` → header on a picture → sections, ending with the shared `GameCarousel`. No padding or `<main>` of their own: the root layout's `<main>` pads the page.
- `CATEGORY_GROUP_KEYS` (`src/lib/categories.ts`) also orders the header menus. Keep the groups few and with several categories each, or their rows on `/categories` stay half empty.
- `CategoryQuizList` gets only what a card shows (`CategoryTopicItem`), never the whole rows. Don't print dates in it: server and browser can be on different days, which breaks hydration. Filters ignore accents with `toSearchable()` (`src/lib/utils.ts`).
- `PERSONALITY_CATEGORY_SLUG` has no topics: it shows `PersonalityTestPromo` instead of the list. The old "Qui est le peintre?" topic links to `/peintre`.

### Public game pages

Every game has a public, localized page (`GAME_PAGES`, `src/lib/games/gamePages.ts`): title and description in `PageMeta`, the title being also the `<h1>`; intro, steps and questions in `src/content/gamePages/{fr,es,en}.ts` (Server Components only, prices and XP interpolated from their config).

- Daily games are played right on their page (`src/app/games/[game]/page.tsx`). Games that need an account show `<GameIntro>` to signed-out visitors **instead of redirecting to `/login`**, and the game itself once signed in, at the same address.
- Its buttons go through `authPath()` (`src/lib/callbackUrl.ts`), so signing up or in comes back to the game.
- `/games` lists all of them. **A new game needs** an `ALL_GAMES` entry, a `GAME_PAGES` entry with its texts, and its path in `LOCALIZED_PATHS`.
- Photo of the Day shows country names in the player's language (`src/lib/countryNames.ts`) but sends and grades the English one.

### Game start and end screens

The five per-play games (Morpion, Akinator, Crucigrama, Painter, Puzzle du Jour) share one start screen and one ending, in `src/components/games/`.

- **Start** (`GameStart.tsx`): `GameStartShell` → the game's `<XHeader>` (a bouncing drawing and the title in brand colours, all built on `GameStartHeader`) → one `GAME_START_CARD` of options (`DifficultyPicker`, `TopicInput`) → the play button. `useGameAccess()` (`src/hooks/`) reads the game's `/eligibility` route once and `NeuronGameCta` shows it: the price on the button with the balance under it, "free today" for a Pro's first game, a placeholder while loading. **A player short of Neurons gets `InsufficientNeuronsCta` in place of the button, never a disabled button.** Puzzle du Jour has its own access states, so it composes `GameStartCta` + `GamePlayButton` itself.
- **End** (`GameResult.tsx`): what happened, the XP counting up, "play again" and three other games (`getSuggestedGames()`: two per-play games, then a free daily one). Pass `reveal={false}` for a game reopened already finished, so the page doesn't scroll to it. A new game ends with this panel, not with its own card or dialog.
- These pages add no padding, min-height or background of their own: the root layout's `<main>` pads the page.

### Game boards

What the boards share, so a change to one doesn't undo it:

- **Nothing scrolls the page sideways.** The Crucigrama grid shrinks its cells to the screen (letters stay at 16px, below which iOS zooms into a focused field); Puzzle's piece tray scrolls inside its own box, in 2 rows, or 3 for the hard grid.
- **Crucigrama**: the clue of the word being typed sits in a bar above the grid, with previous/next arrows that skip solved words. `sticky` doesn't work here (see Quiz screens), so `showClueBar()` scrolls it back below the header on focus, only if the typed cell stays visible. Typing skips the locked letters of solved words.
- **Akinator**: image and question box first, answers below, newest on top.
- **Progress** goes through `GameProgress`. Motion classes in `globals.css`: `animate-mark-in`, `animate-piece-snap`, `animate-win-pulse`, plus the quiz's `animate-answer-pop` / `animate-answer-shake`; all off under `prefers-reduced-motion`.
- Morpion shows the player's mark before the server answers and takes it back if the move fails.

### Quiz screens

Creation (`/quiz`, `QuizCreation.tsx`), play and result (`/play/mcq/[gameId]`, `MCQ.tsx`) and statistics (`/statistics/[gameId]`). Party mode (`/play/party/[gameId]`) has its own play screen, below.

- **Pinned action bars** ("Generate" below `lg`, "Next" on phones): mark the element with `data-bottom-bar="lg"|"sm"` and give it `h-[var(--bottom-bar-height)]`; `globals.css` then makes the page leave room for it and moves the chat bubble above it. It must be outside any `backdrop-blur` ancestor, which would capture its `fixed` position, and `sticky` doesn't work here (`body` is `overflow-x: hidden`).
- **Result and statistics share** `src/components/results/`: `ScoreSummary` (score ring), `ResultActions` (three labelled actions, the rest as icons) and `RelatedTopics` (server component: up to 3 topics of the same category, `getRelatedTopics()`, never calls OpenAI). `/quiz/mistakes` creates a game when opened, so links to it need `prefetch={false}`.
- After an answer `MCQ.tsx` scrolls the feedback into view, clear of the bar. Anything rendered from the current time must start from a fixed value (see `now`) or hydration breaks.
- `QuizRewards` (XP, level, free limit, Neurons) and `QuizCelebrations` (level up, trophy) show what `/api/quiz/submit` answered, in both modes.

### Party mode

One player against the clock, chosen on `/quiz` (`?mode=party` turns it on, which is what "play again" uses). Screens in `src/components/party/`, pace in `src/hooks/usePartyGame.ts`, rules in `src/lib/partyMode.ts` (tested). Points are for show: XP comes from `/api/quiz/submit` like any quiz. Never call it "Kahoot" in a text: it's someone else's brand.

- **Pace**: 3-2-1, then each question. A right answer moves on by itself; a wrong one or a timeout waits for "next" with the explanation.
- **The clock, the question and its four answers fit on a phone without scrolling** (from 320×568): keep new things off that screen. The chat bubble hides there (`data-hide-chat-bubble`), and each colour keeps a 4.5 contrast with its text.
- **Nothing gets lost**: the answers are kept in localStorage (`partyProgress.ts`) until the server has saved the game, so a reload goes on, or saves again. The final save also resends the answers `/api/checkAnswer` didn't get.
- **Sounds** (`partySounds.ts`) are made with Web Audio: no files. Muted per device.

### Dashboard

`/dashboard` (`src/app/dashboard/page.tsx`, blocks in `src/components/dashboard/`), in order: header (level, streak, Neurons) → ways to play → for you → progress → community → popular topics → free-limit card. "My challenges" sits before "for you" for players who created or received one. A player without any quiz gets `GettingStarted` (three steps) instead of the progress block.

- **The page awaits only what the header and the play buttons need**; every other block fetches its own data inside `<Suspense>`. Load it through `loadSection()`, which reports the error and returns null so the block hides itself instead of taking the page down.
- **Nothing here may generate the daily challenge**: use `getTodaysChallengeSummary()` (read-only), not `getOrCreateTodaysChallenge()`. The topic recommendation is the only OpenAI call, capped at 8 s with a plain fallback sentence.
- Cards share `DASHBOARD_CARD` / `DashboardCard`; titles go through `SectionHeading`. Text wraps, it is never truncated.

### Player pages

`/history` (tabs: quizzes, Neurons), `/leaderboard`, `/friends` and `/account` share `PlayerPageHeader`, `DASHBOARD_CARD` surfaces and one `max-w-3xl` column. Tabs, filters and pages are addresses (`TabBar`, `Pagination`), rendered on the server; `/leaderboard` has no API route.

- **Signed-out visitors go to `authPath("/login", <this address>)`**, never plain `/login`, so they come back to what they opened.
- **Full names are for friends only.** Everyone else gets `formatPublicPlayerName()` (`src/lib/playerName.ts`), applied on the server so the full name never reaches the browser. That includes people the player has asked but who haven't accepted, `/friends/add/[userId]` and the "Invite to Pro" list.
- **Ranking** (`getLeaderboardPage()`): equal figures share a place (1, 2, 2, 4), like `getUserGlobalRank()` on the dashboard. Recognise the player by id (`friendState === "self"`), never by rank.
- **Neuron ledger**: a new `NeuronTransactionType` needs its label in `NeuronHistoryList.tsx`, or it doesn't compile. Dates use `User.timezone`.
- On/off settings on `/account` use `SettingSwitch` (`src/components/account/`).

### Contact, legal and about pages

`/contact`, `/mentions-legales`, `/confidentialite`, `/cgu-cgv` and `/about` share `PlayerPageHeader`, `DASHBOARD_CARD` surfaces and one narrow column. All have an address per language.

- **Contact** (`ContactForm.tsx`, `/api/contact`, schema in `src/schemas/form/contact.ts`): the sender picks a topic (`CONTACT_TOPICS`), which another page can choose with `/contact?topic=payment`. **A message that didn't go out is never reported as sent**, not even to a suspected bot: the form keeps the text and shows the public address (`PUBLIC_CONTACT_EMAIL`). The hidden anti-bot field stays out of the form's own validation and has a name browsers don't autofill. `contactLimit.ts` counts in memory, so nothing about the sender is stored, as the privacy policy says. The email's `replyTo` is the sender.
- **Legal texts** live in `src/content/legal/` and `LegalPage.tsx` lays them out: numbered index from 6 sections, `list: "labelled"` for "Label: text" bullets, web and email addresses turned into links. Change the "updated" date with the text. The packs and their prices in the terms come from `NEURON_PACKAGES`. The publisher's details are in `publisher.ts`; the phone (`PUBLIC_CONTACT_PHONE`) is only for the legal notice, the terms and the purchase email. No consumer mediator is named yet: French law asks for one, to be added to the terms once there is a contract with it.
- **Deleting an account** removes its uploaded photos first (`deleteAllAvatarFiles()`) and stops if it can't: they are public files that nothing leads to afterwards. Anything new stored outside the database for a player must be deleted there too.

### Homepage layout

`src/app/page.tsx`, in order: Hero (with the topic search) → daily challenge + community → games → categories → topics → why Quizmify → mascot CTA.

- Sections carry **no side padding, background or outer margins**: the root layout's `<main>` provides the padding, the page's `space-y-*` the gaps. Titles all go through `SectionHeading.tsx` (`src/components/home/`), with the "see all" link on the title row.
- On phones the games, categories and topics are sideways-scrolling shelves; from `md` they are grids.
- **Shared motion classes** (`globals.css`): `card-lift` (hover lift + press), `sheen` (light band on hover; it clips, so never on a card whose badge hangs outside its box) and `<Reveal>` (`src/components/Reveal.tsx`, fade-in on scroll; hides only blocks below the fold, after hydration, so the server HTML is always visible). All off under `prefers-reduced-motion`.

### Homepage community band

`CommunitySection.tsx` (`src/components/home/`), streamed behind `<Suspense>` right after the Hero in `src/app/page.tsx`: the daily challenge card beside the community figures. Data in `src/lib/community.ts`.

- **Anonymous aggregates for everyone** (`getCommunityStats`): players today, games today, games in the last hour — one raw-SQL query over `Attempt` (`createdAt` index), today's `DailyChallengeAttempt` and today's `GuestAttempt` (guests included), wrapped in `unstable_cache` (60 s, single global key, no cookies inside). Deliberately skips `User.lastSeenAt`, `Game.timeStarted` and the Pro game tables — none has an index a global time window can use — so figures are a floor. Players are deduped across sources (`UserDailyAttempt`/`claimedByUserId` map a daily guest game back to its account).
- **Small-number guard**: any figure below `COMMUNITY_MIN_DISPLAY_COUNT` (5) is hidden; if all are, a generic line shows instead.
- **Activity ticker for everyone** (`getRecentCommunityActivity`, `CommunityActivityTicker.tsx`): the last `COMMUNITY_ACTIVITY_LIMIT` (20) finished games over `COMMUNITY_ACTIVITY_WINDOW_DAYS` (3) across every game type, one line per player+game/topic, as a slow CSS `animate-marquee` strip linking to the topic/game. Same 60 s global cache and same small-number guard. The only place non-friends' identities appear: `formatPublicPlayerName` (`src/lib/playerName.ts`; "Marcos S.", never a full surname or an email-like name), and only for users with `User.showInCommunityFeed` on (default true, toggle in `/account` via `CommunityVisibilityCard` → `/api/user/community-visibility`); opted-out users' games are dropped entirely. Unlike the stats, it scans the Pro game tables (no global date index) — fine while they're small.
- **Daily challenge block** (`DailyChallengeBand.tsx` + `getDailyChallengeSpotlight` in `community.ts`): today's challenge topic + the most recent finished attempt's score (name via `formatPublicPlayerName`, users with `showInCommunityFeed` off are skipped entirely), and a CTA to `/daily-challenge` (which presents the challenge to anonymous visitors). Read-only by design: it never calls `getOrCreateTodaysChallenge`, so a homepage visit can't trigger an OpenAI generation; before the challenge exists in that language it shows only the CTA. Cached 60 s per language via `unstable_cache`.
- **Signed-in only** (`getOnlineFriendsSummary`): accepted friends online within `PRESENCE_ONLINE_WINDOW_MS`, max 5 avatars + "+N", link to `/friends`; no friends → invite to `/referrals`. Lighter than `getFriendsOverview` (2 queries, PK lookup), per-user and uncached. Never renders anyone outside the viewer's friends. No polling.

### Friends chat

Text-only 1:1 chat between accepted friends (panel UI in `src/components/chat/`, see `ChatRoot.tsx`: a floating glass window, never full screen; on phones it is modal over a dimmed page); new-message push/email: see Notifications. Logic in `src/lib/chat.ts`, routes under `src/app/api/chat/*` (`contacts`, `conversations/[userId]/messages` GET+POST, `conversations/[userId]/read`, `unread-count`, `blocks/[userId]` POST/DELETE, `messages/[messageId]/report`).

- **Access is never stored**: every read and send re-runs `canChat()` (accepted friendship + no `UserBlock` either way). `ChatConversation` is keyed on the ordered user pair (`orderedUserPair`), not on `Friendship.id`, so history survives unfriend/re-friend while access doesn't.
- **Blocks** (`src/lib/userBlocks.ts`, a leaf module to avoid a `chat → community → friends` import cycle): `blockUser` deletes the pair's `Friendship` + friend bell notifications in one transaction; `sendFriendRequest` refuses blocked pairs. A blocked user gets `NOT_FRIENDS`, never `BLOCKED` — a block looks like an unfriend from their side.
- **Contacts search** (`listChatContacts`): friends match the full query against their full name; non-friends only match the query's first word as a case-insensitive name prefix (`startsWith`), so the search can't confirm the surname of a stranger the list shows as `formatPublicPlayerName` ("Marcos S."). `chatDiscoverable = false` hides a user from non-friends only; non-friends never get `lastSeenAt`.
- **Limits** (`src/lib/chatRateLimit.ts`, counted from DB rows, soft caps): 20 messages/min, 20 friend requests/day, 50 pending outgoing. Known gap: declined/cancelled requests delete their `Friendship` row and stop counting.
- **Read receipts**: no extra storage — `listChatMessages` returns `otherLastReadAt` (the other side's `user{A,B}LastReadAt`, never the viewer's own) and my message is "read" when `createdAt <= otherLastReadAt` (✓ sent / ✓✓ read in `ChatConversationView`). Shown to every friend; there is no opt-out. Refreshed by the 4 s poll.
- **Emojis**: bodies are plain UTF‑8 text. `ChatEmojiPicker.tsx` is a dependency-free picker over the curated `emojiData.ts` (inserts at the caret; Escape is `preventDefault`ed so `ChatPanel` doesn't close). Messages of ≤3 emojis and nothing else render larger (`isEmojiOnly`).
- **Unread** = messages from the other side newer than the viewer's `userA/BLastReadAt`, only for current friends; drives the chat bubble, not the bell.
- **Reports** store `bodySnapshot` and email `CHAT_REPORTS_EMAIL_TO` (falls back to `CONTACT_EMAIL_TO`) via `after()`, so email failures never fail the request.
- Error responses are stable codes (`{ error: "NOT_FRIENDS" }`, see `src/lib/chatApi.ts`), translated by the UI — never user-facing copy.

### Notifications

The bell (`NotificationBell.tsx`) reads `src/lib/notificationFeed.ts`, which merges `InAppNotification` rows (one per sender and type, written by `inAppNotifications.ts` and `proOffers.ts`) with pending challenge invites. Its count is polled every 120 s and the chat's every 60 s, plus on window focus: each poll costs Vercel CPU.

Transactional/reminder emails (streak reminders, daily challenge nudges, weekly summaries, premium-ending warnings) are sent via Resend using React Email templates (`src/emails/`). `src/lib/notifications.ts` + the `/api/cron/notifications` route drive sending; `NotificationLog`'s `[userId, type, dateKey]` unique constraint is the real anti-duplicate guard, not just an application-level check. Users opt in/out per-category via `NotificationPreference`. Env: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`.

- **Two daily runs** (Vercel Hobby allows one run per cron per day): `/api/cron/notifications-eu` at 18:00 UTC (a re-export of the same `GET`) for Europe's evening, `/api/cron/notifications` at 23:00 UTC for the Americas'. Every engagement reminder shares one local-evening window (`ENGAGEMENT_HOUR_WINDOW`, 17–23 via `isReasonableLocalHour`), so each user is reached only by the run in their evening; users without a stored timezone are reached by the first run. US Pacific / Asia / Oceania fall outside both runs.
- **One engagement email per user per day**: `ENGAGEMENT_NOTIFICATION_TYPES` (streak, win-back, daily challenge, Neurons) share a cap. The cron runs them in that priority order with an in-memory set seeded from `NotificationLog` (`getRecentlyEngagedUserIds`, last 12 h — wider than the 5 h gap between the two runs, narrower than the 19 h one). `weekly_summary` and `premium_ending_soon` are outside the cap.
- **Win-back** (`winback`): "last active" is `max(lastSeenAt, lastQuizDate, createdAt)` (`getLastActiveAt`) — `lastQuizDate` alone misses non-quiz games. Sent once in the 7–20-day window and once in 21–45 days (`WINBACK_STAGES`), then silence; never to accounts dormant longer, so a deploy can't mass-email old users. Dedupe key `<last-active date>:d7|d21`, so a user who returns and lapses again gets a fresh cycle. On its day it replaces the daily challenge reminder (it mentions the topic).
- **Daily challenge reminder social proof** (`src/lib/dailyChallengeSocial.ts`, 2 bulk queries per run): names only the recipient's accepted friends who played the same-language challenge (`formatPublicPlayerName`, `showInCommunityFeed` opt-outs dropped entirely); with no such friend, an anonymous player count behind `COMMUNITY_MIN_DISPLAY_COUNT`.
- **Neurons reminder** (`neurons_reminder`, ISO-week dedupe): free users (`isEffectivelyPro` false) with `neuronsBalance < MIN_NEURON_GAME_COST` (`neurons/costs.ts`, derived from every game price) who were active in the last 6 days. Lowest priority, so it only lands on a day no other engagement email went out.
- **Web Push** (`src/lib/push.ts`, `public/sw.js`): streak and Daily Challenge reminders go out as a push *instead of* the email to users with a `PushSubscription` row (one per device, toggled in `/account` by `PushNotificationsToggle.tsx` via `/api/push/subscription`; `/api/push/test` sends a test). Email is the fallback when no push is accepted; the `NotificationLog` claim is the same either way, so the daily cap holds. No channel column: the existing `NotificationPreference` toggles decide *whether*, the subscription decides *how*. Subscriptions reported gone (404/410) are deleted; endpoints are allowlisted to the real push services (the cron POSTs to them). `sw.js` has no `fetch` handler — nothing is cached. iOS only allows push in home-screen-installed apps (16.4+). Push copy lives in the `PushNotifications` message namespace. Env: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` — with any missing, push is off and everything stays on email.

- **Chat message notifications** (`src/lib/chatNotifications.ts`, one toggle: `NotificationPreference.chatMessageNotifications`): push users get a Web Push from the send route (`after()` → `notifyNewChatMessage`) only for the *first* unread message per conversation, skipped if the recipient was seen in the last 90 s (visible tab); title = sender's name, body = first 100 chars. Everyone else gets an evening email digest from the cron (`loadChatDigests` → `ChatUnreadDigestEmail`): messages unread for >1 h, newer than the last `chat_unread_digest` log and the recipient's last read, current friends only, names + counts and **never message text**. Outside the engagement cap. Both link to `/?chat=<friendId>` (or `?chat=open`), which `ChatProvider` reads once on load and strips (`src/lib/chatLinks.ts`); `ChatPanel` loads contacts page 1 so a deep-linked conversation still shows the friend's name. In-app: `ChatPushBanner` (top of the chat contacts list) offers to turn push on for this device — shown only while push is possible but off, the chat preference is on and it wasn't dismissed in the last 30 days; `ChatNewMessageToast` (mounted by `ChatRoot`) rides the bubble's 60 s unread poll — `/api/chat/unread-count` returns `{ count, latest }` (`getChatUnreadSummary`) — and toasts "X wrote to you" with a button to open the chat when the newest unread message is newer than at the last poll (first poll = baseline; never while the panel is open or on `/play/`). Push device state lives in `usePushSubscription` (shared with `PushNotificationsToggle`).

### Admin & traffic analytics

`/admin` (sections listed in `src/components/admin/AdminNav.tsx`: traffic, funnel, games, users, errors). Access: `getAdminSession()` / `requireAdminPage()` in `src/lib/admin.ts`, `isAdminUserId()` in the leaf module `src/lib/adminIds.ts` (avoids an import cycle with `nextauth.ts`), an allowlist of User ids in `ADMIN_USER_IDS` (ids, not emails: credentials sign-up doesn't verify the address). Check it in **every** admin page (`requireAdminPage()`: signed out → `/login?callbackUrl=/admin`, signed-in non-admin → 404) and API route (404, never a 403). The login page returns to `?callbackUrl=` only through `safeCallbackUrl()` (`src/lib/callbackUrl.ts`, same-site paths only).

- **Collection** (`src/lib/traffic/`, `TrafficTracker.tsx` in the root layout → `POST /api/traffic`, then `/api/traffic/ping`): one `TrafficPageView` row per route view, first-party and cookieless. Never stores the IP, the raw user agent or a user id; `visitorHash` is an HMAC of day + IP + UA, so it changes daily and multi-day "visitors" is a sum of daily uniques. `normalizePath()` strips record ids from paths — **add new `[id]` routes to its `ID_ROUTES`**. Only `VERCEL_ENV === "production"` records (previews and local share the prod DB); `TRAFFIC_COLLECT=1` forces it, for a throwaway database only.
- **Excluded**: signed-in admins (server-side), any browser that opened `/admin` or used the opt-out switch on `/confidentialite` (`TRAFFIC_OPT_OUT_KEY` in localStorage), and DNT/GPC browsers.
- **Traffic quality** is per visitor per day: `bot` (declared/automated browser), `human` (real input on some page), `suspect` (neither — mostly scrapers with ordinary user agents). The dashboard defaults to `human`.
- **Reporting** (`report.ts`): one SQL round trip. Visits aren't stored, they're rebuilt with a 30-min gap measured from `lastSeenAt` (so a long game on one page isn't split). Filters select whole visits. The previous period is cut at the same elapsed time.
- **Retention**: 25 months (`TRAFFIC_RETENTION_MONTHS`), purged by the daily-challenge cron. The privacy policy states this figure and what is collected — change them together.
- The tables are created by hand from `prisma/sql/traffic-page-view.sql` and `prisma/sql/traffic-event.sql`, which also enable RLS like every other table (`db push` alone doesn't).
- **Funnel** (`/admin/funnel`, `src/lib/adminStats/funnel.ts`): steps recorded server-side with `trackFunnelEvent()` (`src/lib/traffic/events.ts`) into `TrafficEvent` — one row per visitor, day and step, no user id, time cut to the hour. A row is only written if the visitor has a `TrafficPageView` today, which is how opt-out/DNT reach the server; opting out also deletes that day's rows (`DELETE /api/traffic`). **A new game's create route must call `trackFunnelEvent("account_game", userId)`.** Steps are counted independently, not as a strict sequence.
- **Games / Users** (`/admin/games`, `/admin/users`): server-rendered from existing tables through the `GAME_ACTIVITY` union (`src/lib/adminStats/activity.ts`) — **add new game tables there**. Admin accounts are excluded. Retention percentages stay hidden below `RETENTION_MIN_ACCOUNTS` (30) accounts.
- **Errors** (`/admin/errors`, `src/lib/errors/`): `AppError` holds one row per distinct error and UTC day, created by hand from `prisma/sql/app-error.sql`. Uncaught server errors arrive through `src/instrumentation.ts`; caught ones only if the code says so: **use `reportRouteError(scope, error)` in a route's outer catch and `reportError(scope, error)` elsewhere, not a bare `console.error`** (after handling expected outcomes such as `INSUFFICIENT_NEURONS`). Browser errors only when `error.tsx`/`global-error.tsx` is shown (`/api/client-error`, public, capped per day). `sanitizeMessage()` strips emails, ids and quoted text. Kept `ERROR_RETENTION_DAYS` (90), as stated in the privacy policy. Same production-only rule as traffic.
- **Admin alerts** (`src/lib/adminAlerts.tsx`): push to each admin's devices, else email: first occurrence of an error each day, new accounts, Pro payments; max 5 per kind and hour. Language: `getUserPreferredLocale()`. Texts in `src/emails/adminStrings.ts`.
- **Weekly report** (`src/lib/adminWeeklyReport.tsx`, data in `adminStats/weekly.ts`): emailed on Mondays by the daily-challenge cron, once per ISO week (`NotificationLog` type `admin_weekly_report`). A previous week that wasn't fully measured shows as "no data", never as 0.
- **CSV** (`/api/admin/export/[report]`): same figures and filters as each page. Always go through `toCsv()`: it neutralises cells a spreadsheet would run as a formula (names and campaigns come from strangers).

### Internationalization

`next-intl` with **cookie-based** locale selection (`src/i18n/get-locale.ts`) — no `[locale]` route segment. Locale is read from the address on localized pages (below), else from a cookie, falling back to `Accept-Language`, falling back to `DEFAULT_LOCALE` (`src/i18n/locales.ts`). Message catalogs are `messages/{en,es,fr}.json`.

**Localized addresses** (`src/i18n/localized-paths.ts`): the public pages in `LOCALIZED_PATHS`, plus the category pages, also exist at `/es/…` and `/en/…` so search engines can index each language (crawlers send no cookie). French keeps the bare address, which still follows the visitor's cookie. `src/proxy.ts` rewrites the prefixed address to the same page, passes the language in a request header and saves it in the cookie; a prefixed address of any other page redirects to the bare one. To add a page: list it there and set `alternates: await localizedAlternates("/path")`; the sitemap follows by itself. Link to these pages with `LocaleLink` (`src/components/LocaleLink.tsx`), not `next/link`, and pass `usePathname()` through `splitLocale()` before comparing it.

Server code that needs the current locale outside of a React tree (e.g. `/api/game`) calls `getRequestLocale()` directly rather than a next-intl hook.

**Policy**: all new UI text ships in all three locales (fr/es/en) from day one — never add a key to one catalog and backfill the others later.

**Page metadata**: `<title>`s and meta descriptions are localized too, from the `PageMeta` namespace (`PageMeta.<page>.title` / `.description`), via `generateMetadata()` + `getTranslations("PageMeta")` — never a hardcoded `export const metadata = { title: "…" }`. Don't append `| Quizmify`: the root layout's `"%s | Quizmify"` template adds it (use `title.absolute` for a title that already names the brand). Crawlers send no locale cookie, so outside the localized addresses above they index the `DEFAULT_LOCALE` (fr) version.

### Frontend patterns

- **UI components**: shadcn/ui primitives in `src/components/ui/`. Custom components in `src/components/` and `src/components/dashboard/`.
- **Styling**: Tailwind CSS v4 (PostCSS plugin, no `tailwind.config.js`).
- **Animations**: Framer Motion.
- **Halos in the background**: the `glow` utility (`globals.css`), never `blur-3xl` on a coloured disc. Safari redraws a blurred element wrongly when only part of the page changes: pressing a button left a dark rectangle behind it.
- **Forms**: react-hook-form + Zod via `@hookform/resolvers`.
- **Data fetching**: TanStack Query v5 for client-side fetching in quiz play components.
- **Theme**: custom `ThemeProvider.tsx` (`src/components/ThemeProvider.tsx`) — no `next-themes` dependency. `defaultTheme = "dark"`. Toggles the `dark` class + `colorScheme` on `document.documentElement`, persists to `localStorage`, and syncs across tabs via the `storage` event; a blocking inline script in `layout.tsx` applies the class before hydration to avoid a flash of the wrong theme.

### Loading splash

`SplashScreen.tsx` (root layout): 3 s animated logo on phones and iPad, never on desktop, once per session. `getSplashInitScript()` decides before the first paint (`data-splash` on `<html>`); the animation and its removal are CSS alone (`globals.css`).

### Navigation

`PrimaryNav.tsx` (`src/components/nav/`) is the site header nav.

- **Desktop**: Radix-based `DropdownMenu` for both Categories and Games. The Categories dropdown links straight to each `/quiz/categoria/{slug}` page, not to `/categories` — `/categories` (`src/app/categories/page.tsx`) is a fully built grouped-category index page, linked from the homepage's categories section and the installed app's bottom nav, but not from the header.
- **Mobile**: a custom accordion (`MobileDisclosure`, plain `useState` + rotating `ChevronDown`). There is no Radix Accordion in the project; don't reach for one.

- **Installed app** (`AppBottomNav.tsx`, mounted in the root layout): a five-tab bottom bar, shown by CSS alone through the `app-mobile` Tailwind variant (`display-mode: standalone`, below `lg`), so it never appears in a browser tab. It isn't rendered while a game is being played — **add new in-game routes to its `IN_GAME` pattern** — and slides away while the chat is open. `--app-nav-height` (`globals.css`) is its height, 0 when absent: anything pinned to the bottom edge must offset itself by it. `viewportFit: "cover"` in `layout.tsx` is what makes `env(safe-area-inset-*)` non-zero on iOS.
- **Home-screen app on iPhone/iPad** (`app-shell` variant, `globals.css`; `PageScroller.tsx`): the document never scrolls there, the box below the header does, because iOS can leave `fixed` elements behind when the document scrolls. So scroll the page with `scrollPageBy()` / `scrollIntoView()`, never `window.scroll*`, and give anything new that is pinned to the screen from the root layout `app-shell:absolute`. `PageScroller` also restores the position on back/forward. Chromium can't reproduce the iOS bug: it needs an iPhone to confirm.

### Games catalog

`ALL_GAMES` (`src/lib/games/allGames.ts`) is the single source of truth for **every** game the app lists in a "games" surface — the 3 free guest mini-games plus Puzzle du Jour, Morpion, and "Qui est le peintre?". Each entry carries `kind` (`guest` | `pro-neuron` | `curated` — `curated` unused today), `href`, an `(i18nNamespace, i18nKey)` title pair, image, and presentational hints (`neuronCost`, `showProBadge`). Add a game here once and it shows up in every surface.

The surfaces all iterate `ALL_GAMES` and render `<GameCard>` (`src/components/games/GameCard.tsx`, a presentational, no-`"use client"`, no-fetch component with `tile`/`list`/`dropdown` variants): `GameCarousel.tsx` (homepage, `/categories` and `/quiz/categoria/[slug]`), `GameTiles.tsx` (the pages about games), and the header (`PrimaryNav.tsx`, `MobileMenu.tsx`). Puzzle du Jour's tile is `<PuzzleDuJourGameCard>` instead — a client island that owns the eligibility fetch + unlock-modal flow; the nav keeps a plain `<GameCard>`.

`GAMES_CATALOG` (`src/lib/games/catalog.ts`) still exists but is now **derived** — `ALL_GAMES.filter(kind === "guest")` remapped to the flatter `{ key, titleKey, teaserKey, image, icon }` shape — for the callers that only deal with guest games (`/games/[game]/page.tsx`, the guest-play plumbing). The Neuron price of a `pro-neuron` game lives in `neurons/costs.ts` (`NEURON_UNLOCK_COSTS`, `MORPION_COST_PER_GAME`) and is referenced from `ALL_GAMES` — see Neuronas above.

### Environment variables required

```
DATABASE_URL              # Supabase Postgres (pooler URL, used at runtime via PrismaPg adapter)
DIRECT_URL                # Direct Postgres URL (for migrations / prisma db push)
NEXT_PUBLIC_SUPABASE_URL  # Supabase project URL
SUPABASE_SERVICE_ROLE_KEY # Supabase service role key (server-only)
AUTH_GOOGLE_ID            # Google OAuth client ID
AUTH_GOOGLE_SECRET        # Google OAuth client secret
NEXTAUTH_SECRET           # NextAuth secret
NEXTAUTH_URL              # App base URL
OPENAI_API_KEY            # OpenAI API key
OPENAI_MODEL              # (optional) defaults to gpt-4o
OPENAI_IMAGE_MODEL        # (optional) Puzzle Mode + Puzzle du Jour image model, defaults to gpt-image-2.6-sunburst (gpt-image-1 was shut down 2026-10-23)
ADMIN_USER_IDS            # (optional) comma-separated User ids allowed into /admin; unset = nobody
TRAFFIC_COLLECT           # (optional) "1" records traffic outside production -- throwaway databases only
STRIPE_SECRET_KEY         # Stripe API key
STRIPE_PRICE_ID           # Stripe Price ID for the Pro subscription
STRIPE_WEBHOOK_SECRET     # Stripe webhook signing secret
RESEND_API_KEY            # Resend API key (notification emails)
RESEND_FROM_EMAIL         # Verified sender address for Resend
CONTACT_EMAIL_TO          # Destination inbox for /contact form submissions (distinct from RESEND_FROM_EMAIL)
CHAT_REPORTS_EMAIL_TO     # (optional) moderation inbox for chat message reports; falls back to CONTACT_EMAIL_TO
NEXT_PUBLIC_VAPID_PUBLIC_KEY # (optional) Web Push VAPID public key — push is off without all three
VAPID_PRIVATE_KEY         # (optional) Web Push VAPID private key
VAPID_SUBJECT             # (optional) Web Push contact, a mailto: or https URL (https://www.quizmify.com)
```

`SUPABASE_SERVICE_ROLE_KEY` must be the **secret** key (`sb_secret_…`, or the
legacy `service_role` JWT). A publishable/anon key is subject to RLS and will
fail every Storage write — which is how Puzzle Mode's bucket setup breaks.
