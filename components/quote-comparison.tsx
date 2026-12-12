"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Leaderboard } from "@/components/leaderboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildLeaderboard, formatMoney } from "@/lib/leaderboard";
import { DEFAULT_REQUEST, MAX_AMOUNT, MIN_AMOUNT, parseAmount } from "@/lib/quote-request";
import { collectQuotes, type QuoteResult } from "@/lib/quotes";
import { demoProviders } from "@/lib/providers/demo";

export function QuoteComparison({ initialResult }: { initialResult: QuoteResult }) {
  const [result, setResult] = useState(initialResult);
  const [formError, setFormError] = useState("");
  const board = buildLeaderboard(result.quotes);

  async function compare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const amount = parseAmount(String(data.get("amount") ?? ""));
    if (amount === null) {
      setFormError("Enter €10–€10,000 with up to two decimal places.");
      return;
    }
    setFormError("");
    setResult(await collectQuotes(demoProviders, { ...DEFAULT_REQUEST, amount }));
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="px-1">
        <h1 className="text-2xl font-semibold tracking-tight">Compare EUR → NGN transfers</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Portfolio demo with fictional providers, rates and fees.
        </p>
      </div>

      <section aria-label="Transfer comparison" className="relative overflow-hidden rounded-3xl bg-hero p-5 text-hero-foreground shadow-lg sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-gold/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-20 size-64 rounded-full bg-primary/50 blur-3xl" />

        <form onSubmit={compare} className="relative flex flex-col gap-2">
          <label htmlFor="amount" className="text-sm font-medium text-hero-foreground/85">
            You send
          </label>
          <div className="flex flex-col gap-2 min-[420px]:flex-row min-[420px]:items-stretch">
            <div className="relative flex-1">
              <span aria-hidden className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-xl font-semibold text-hero-foreground/85">
                €
              </span>
              <Input
                id="amount"
                name="amount"
                type="number"
                inputMode="decimal"
                min={MIN_AMOUNT}
                max={MAX_AMOUNT}
                step="0.01"
                required
                defaultValue={DEFAULT_REQUEST.amount}
                aria-describedby={formError ? "amount-error" : "amount-unit"}
                className="h-14 rounded-2xl border-white/30 bg-white/10 pr-16 pl-10 text-2xl font-semibold text-hero-foreground tabular-nums md:text-2xl dark:bg-white/10"
              />
              <span id="amount-unit" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-hero-foreground/85">
                EUR
              </span>
            </div>
            <Button type="submit" className="h-14 w-full rounded-2xl bg-gold px-5 text-base font-semibold text-hero hover:bg-gold/90 min-[420px]:w-auto">
              Compare
              <ArrowRight aria-hidden />
            </Button>
          </div>
          {formError && <p id="amount-error" role="alert" className="text-sm">{formError}</p>}
        </form>
        <noscript><p className="mt-3 text-sm">Enable JavaScript to compare a different amount.</p></noscript>

        <div className="relative mt-7" aria-live="polite" aria-atomic="true">
          {board.best ? (
            <>
              <p className="text-sm font-medium text-hero-foreground/85">
                They get, with {board.best.provider}
              </p>
              <p className="mt-1 text-[clamp(1.45rem,8.5vw,3.5rem)] leading-none font-semibold tracking-tight text-gold tabular-nums">
                {formatMoney(board.best.received, board.best.to)}
              </p>
              {board.spread > 0 && (
                <p className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-sm">
                  <span className="font-semibold text-gold">
                    {formatMoney(board.spread, board.best.to)}
                  </span>{" "}
                  more than the lowest ranked quote
                </p>
              )}
            </>
          ) : (
            <p className="text-lg font-medium">No ranked demo quotes are available.</p>
          )}
        </div>
      </section>

      <Leaderboard board={board} unpriced={result.unpriced} />
      {result.errors.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Unavailable demo quotes from {result.errors.map((error) => error.provider).join(", ")}.
        </p>
      )}
    </main>
  );
}
