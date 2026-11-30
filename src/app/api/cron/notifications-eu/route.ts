// Second daily run of the notifications cron, scheduled at 18:00 UTC in
// vercel.json so European users get their reminders in their evening (the
// main /api/cron/notifications run at 23:00 UTC is past midnight there).
// A separate path rather than a second schedule on the same one, so each
// cron entry is unambiguous. Same handler, same CRON_SECRET check; the
// local-evening hour gates and NotificationLog dedupe in that route decide
// who each run actually reaches.
export const runtime = "nodejs";
export const maxDuration = 60;

export { GET } from "../notifications/route";
