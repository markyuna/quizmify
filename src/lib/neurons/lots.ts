// Pure rules of returning a Neuron pack. No imports, so tests can load it.

/** One row of the Neuron ledger. */
export type LedgerRow = { type: string; amount: number; relatedGameId: string | null };

/** A credited pack. */
export type CreditedPack = { id: string; neurons: number };

/**
 * Which of the player's packs are still whole. Neurons are spent oldest first,
 * so the ones owned before a pack are spent before it (terms of sale).
 *
 * `rows` is the whole ledger, oldest first, and `packs` the credited purchases
 * in the same order: each has one positive "purchase" row. A returned pack has
 * a negative one, whose relatedGameId is the purchase's id.
 */
export function getWholePacks(rows: LedgerRow[], packs: CreditedPack[]): Set<string> {
  const lots: { id: string | null; size: number; left: number }[] = [];
  // Spent beyond what there was (old negative balances): the next credit pays it.
  let owed = 0;
  let nextPack = 0;

  for (const row of rows) {
    if (row.type === "purchase" && row.amount < 0) {
      const returned = lots.find((lot) => lot.id === row.relatedGameId);
      if (returned) returned.left = 0;
    } else if (row.amount > 0) {
      const pack = row.type === "purchase" ? packs[nextPack++] : undefined;
      const paid = Math.min(owed, row.amount);
      owed -= paid;
      lots.push({ id: pack?.neurons === row.amount ? pack.id : null, size: row.amount, left: row.amount - paid });
    } else {
      let spend = -row.amount;
      for (const lot of lots) {
        const used = Math.min(lot.left, spend);
        lot.left -= used;
        spend -= used;
      }
      owed += spend;
    }
  }

  return new Set(lots.flatMap((lot) => (lot.id && lot.left === lot.size ? [lot.id] : [])));
}

/**
 * The moment the right of withdrawal ends: the end of the last of `days` days
 * after the day of purchase (UTC), moved on if that day is in a weekend.
 */
export function getReturnDeadline(boughtAt: Date, days: number): Date {
  const end = new Date(Date.UTC(boughtAt.getUTCFullYear(), boughtAt.getUTCMonth(), boughtAt.getUTCDate() + days + 1));
  const lastDay = () => new Date(end.getTime() - 1).getUTCDay();
  while (lastDay() === 6 || lastDay() === 0) end.setUTCDate(end.getUTCDate() + 1);
  return end;
}
