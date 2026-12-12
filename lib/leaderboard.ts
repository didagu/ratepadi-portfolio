import { rankQuotes, type RankedQuote } from "./quotes";

export type LeaderboardRow = {
  quote: RankedQuote;
  rank: number;
  best: boolean;
  /** How much less the recipient gets than with the best provider, in the receive currency. */
  gap: number;
  /** Bar length, 100 for the best provider. Scaled across the field, not from zero. */
  barPercent: number;
};

export type Leaderboard = {
  rows: LeaderboardRow[];
  best: RankedQuote | null;
  /** Difference between the best and the worst quote: what comparing is worth. */
  spread: number;
};

// Quotes sit within a percent or two of each other, so bars drawn from zero would all
// look the same. The worst provider gets this length and the rest are spread above it.
const SHORTEST_BAR = 30;

/** Ranks quotes by what the recipient gets. Equal amounts share a rank. */
export function buildLeaderboard(quotes: readonly RankedQuote[]): Leaderboard {
  const sorted = rankQuotes(quotes);
  if (sorted.length === 0) return { rows: [], best: null, spread: 0 };

  const best = sorted[0];
  const spread = round(best.received - sorted[sorted.length - 1].received);
  let rank = 0;
  const rows = sorted.map((quote, index) => {
    if (index === 0 || quote.received !== sorted[index - 1].received) rank = index + 1;
    const gap = round(best.received - quote.received);
    const barPercent = spread === 0 ? 100 : 100 - ((100 - SHORTEST_BAR) * gap) / spread;
    return { quote, rank, best: gap === 0, gap, barPercent: Math.round(barPercent) };
  });
  return { rows, best, spread };
}

function round(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function formatMoney(amount: number, currency: string, fractionDigits = 2): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
}
