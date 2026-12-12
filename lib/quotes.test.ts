import { describe, expect, it } from "vitest";
import { demoProviders } from "./providers/demo";
import { QuoteError } from "./providers/errors";
import { normalizePayoutQuote, normalizeRateQuote } from "./providers/normalize";
import { DEFAULT_REQUEST, parseAmount } from "./quote-request";
import { collectQuotes } from "./quotes";

describe("quote normalization", () => {
  it("uses decimal strings, deducts the fee from the send budget and rounds to two decimals", () => {
    const request = { ...DEFAULT_REQUEST, amount: 20.5 };
    expect(normalizeRateQuote("Demo Rate", request, { rate: "1234.55", fee: "1.15" })).toEqual({
      provider: "Demo Rate",
      from: "EUR",
      to: "NGN",
      sendAmount: 20.5,
      rate: 1234.55,
      fee: 1.15,
      received: 23888.54,
    });
  });

  it("keeps the payout as quoted when the adapter returns minor units", () => {
    const request = { ...DEFAULT_REQUEST, amount: 20 };
    expect(normalizePayoutQuote("Demo Payout", request, { destinationMinor: 2_800_000, feeMinor: 250 }))
      .toMatchObject({ rate: 1600, fee: 2.5, received: 28000 });
  });

  it("distinguishes a zero fee from an unknown one", () => {
    expect(normalizeRateQuote("Demo Free", DEFAULT_REQUEST, { rate: 1600, fee: 0 }))
      .toMatchObject({ fee: 0, received: 800000 });
    expect(normalizeRateQuote("Demo Unknown", DEFAULT_REQUEST, { rate: 1600, fee: null }))
      .toMatchObject({ fee: null, received: null, beforeFee: 800000 });
  });

  it("rejects malformed quotes and fees that consume the budget", () => {
    for (const payload of [
      { rate: "invalid", fee: 0 },
      { rate: -1600, fee: 0 },
      { rate: 1600, fee: 0.005 },
      { rate: 1600, fee: 500 },
      { rate: 1600 },
    ]) {
      expect(() => normalizeRateQuote("Demo Invalid", DEFAULT_REQUEST, payload)).toThrow(QuoteError);
    }
    expect(() => normalizePayoutQuote("Demo Invalid", DEFAULT_REQUEST, {
      destinationMinor: 1000.5,
      feeMinor: 0,
    })).toThrow(QuoteError);
  });
});

describe("quotes", () => {
  it("ranks payouts separately from unknown-fee estimates and keeps working when an adapter fails", async () => {
    const result = await collectQuotes([
      ...demoProviders,
      {
        name: "Demo Offline",
        async getQuote() {
          throw new QuoteError("unavailable", "Simulated outage");
        },
      },
    ], DEFAULT_REQUEST);
    expect(result.quotes.map((quote) => quote.provider)).toEqual([
      "Demo Harbour", "Demo Baobab", "Demo Lagoon",
    ]);
    expect(result.unpriced[0]).toMatchObject({
      provider: "Demo Northstar",
      received: null,
      beforeFee: 780000,
    });
    expect(result.unpriced[0].beforeFee).toBeGreaterThan(result.quotes[0].received);
    expect(result.errors).toEqual([{ provider: "Demo Offline", kind: "unavailable" }]);
  });

  it("recalculates and changes the winner for a small transfer", async () => {
    const { quotes } = await collectQuotes(demoProviders, { ...DEFAULT_REQUEST, amount: 10 });
    expect(quotes[0]).toMatchObject({ provider: "Demo Lagoon", received: 15090 });
  });
});

describe("transfer amount", () => {
  it("accepts the bounds and decimal amounts", () => {
    expect(parseAmount("10")).toBe(10);
    expect(parseAmount("42.20")).toBe(42.2);
    expect(parseAmount("10000")).toBe(10000);
  });

  it("rejects values outside the range and non-decimal formats", () => {
    for (const input of ["", "1e2", "10.015", "9.99", "10000.01", "-25", "Infinity"]) {
      expect(parseAmount(input)).toBeNull();
    }
  });
});
