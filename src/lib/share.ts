/** Safe to import from the browser and the server. */

/**
 * Every link the app offers to share, tagged with utm_campaign so
 * /admin/funnel shows how many visits and sign-ups each one brings.
 */
export const SHARE_CAMPAIGNS = [
  "challenge",
  "quiz-result",
  "word-of-day",
  "photo-of-day",
  "math-target",
  "animal-test",
  "friend-invite",
] as const;
export type ShareCampaign = (typeof SHARE_CAMPAIGNS)[number];

export function isShareCampaign(value: string): value is ShareCampaign {
  return (SHARE_CAMPAIGNS as readonly string[]).includes(value);
}

/** Absolute, tagged version of a path of this site. */
export function buildShareUrl(origin: string, path: string, campaign: ShareCampaign): string {
  const url = new URL(path, origin);
  url.searchParams.set("utm_campaign", campaign);
  return url.toString();
}

/** The image apps show for a challenge link. */
export function challengePreviewPath(challengeId: string): string {
  return `/challenge/${challengeId}/preview.png`;
}

/** What a challenge can be made from. */
export const CHALLENGE_KINDS = ["quiz", "peintre"] as const;
export type ChallengeKind = (typeof CHALLENGE_KINDS)[number];

/** Topic stored on the games of /quiz/mistakes: questions only their player missed. */
export const MISTAKES_TOPIC = "Practice Mistakes";

/** Whether a finished quiz makes sense as a challenge for someone else. */
export function isChallengeableTopic(topic: string): boolean {
  return topic !== MISTAKES_TOPIC;
}
