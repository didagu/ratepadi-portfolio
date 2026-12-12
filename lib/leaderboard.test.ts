import { describe, expect, it } from "vitest";
import { buildLeaderboard, formatMoney } from "./leaderboard";
import type { RankedQuote } from "./quotes";

function quote(provider: string, received: number): RankedQuote {
  return {
    provider,
    from: "EUR",
    to: "NGN",
    sendAmount: 500,
    rate: received / 500,
    fee: 0,
    received,
  };
}

describe("buildLeaderboard", () => {
  it("ranks fictional quotes by amount received and calculates each gap", () => {
    const board = buildLeaderboard([
      quote("Demo Amber", 801.25),
      quote("Demo Birch", 825.50),
      quote("Demo Cedar", 799.75),
    ]);
    expect(board.best?.provider).toBe("Demo Birch");
    expect(board.spread).toBe(25.75);
    expect(board.rows.map((row) => [row.quote.provider, row.rank, row.best, row.gap])).toEqual([
      ["Demo Birch", 1, true, 0],
      ["Demo Amber", 2, false, 24.25],
      ["Demo Cedar", 3, false, 25.75],
    ]);
  });

  it("gives the best a full bar, the worst the shortest, and the rest in between", () => {
    const { rows } = buildLeaderboard([quote("a", 1000), quote("b", 900), quote("c", 800)]);
    expect(rows.map((r) => r.barPercent)).toEqual([100, 65, 30]);
  });

  it("shares a rank and the best marker between equal quotes", () => {
    const { rows } = buildLeaderboard([quote("a", 900), quote("b", 1000), quote("c", 1000)]);
    expect(rows.map((r) => [r.rank, r.best])).toEqual([
      [1, true],
      [1, true],
      [3, false],
    ]);
  });

  it("gives full bars when there is nothing to compare", () => {
    expect(buildLeaderboard([quote("a", 1000)]).rows[0]).toMatchObject({
      rank: 1,
      best: true,
      gap: 0,
      barPercent: 100,
    });
    expect(buildLeaderboard([quote("a", 5), quote("b", 5)]).rows.map((r) => r.barPercent)).toEqual([
      100, 100,
    ]);
  });

  it("handles no quotes and does not reorder its input", () => {
    expect(buildLeaderboard([])).toEqual({ rows: [], best: null, spread: 0 });
    const input = [quote("a", 1), quote("b", 2)];
    buildLeaderboard(input);
    expect(input.map((q) => q.provider)).toEqual(["a", "b"]);
  });
});

describe("formatting", () => {
  it("formats money with the currency's own symbol", () => {
    expect(formatMoney(825.50, "NGN")).toBe("₦825.50");
    expect(formatMoney(4.3, "EUR")).toBe("€4.30");
    expect(formatMoney(24.25, "NGN", 0)).toBe("₦24");
  });
});
