import { Badge } from "@/components/ui/badge";
import { formatMoney, type Leaderboard as Board, type LeaderboardRow } from "@/lib/leaderboard";
import type { Quote, UnpricedQuote } from "@/lib/quotes";

export function Leaderboard({ board, unpriced }: { board: Board; unpriced: UnpricedQuote[] }) {
  return (
    <>
      {board.rows.length > 0 && (
        <section aria-labelledby="leaderboard-title" className="flex flex-col gap-3">
          <h2 id="leaderboard-title" className="px-1 text-sm font-medium text-muted-foreground">
            Ranked by amount received
          </h2>
          <ol className="flex flex-col gap-2.5">
            {board.rows.map((row) => <Row key={row.quote.provider} row={row} />)}
          </ol>
        </section>
      )}
      {unpriced.length > 0 && (
        <section aria-labelledby="unpriced-title" className="flex flex-col gap-3">
          <h2 id="unpriced-title" className="px-1 text-sm font-medium text-muted-foreground">
            Unranked quotes
          </h2>
          <ul className="flex flex-col gap-2.5">
            {unpriced.map((quote) => (
              <li key={quote.provider} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <p className="font-semibold">{quote.provider}</p>
                  <Badge variant="outline" className="border-gold/60 text-foreground">Fee unknown</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {formatMoney(quote.beforeFee, quote.to)} before fees. The amount received is unknown.
                </p>
                <p className="mt-1 text-xs text-muted-foreground"><Rate quote={quote} /></p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Row({ row }: { row: LeaderboardRow }) {
  const { quote } = row;
  return (
    <li
      className={`animate-in rounded-2xl bg-card p-4 ring-1 duration-500 fill-mode-both fade-in slide-in-from-bottom-3 motion-reduce:animate-none ${
        row.best ? "ring-2 ring-primary" : "ring-foreground/10"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-label={`Rank ${row.rank}`}
            className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
              row.best ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            {row.rank}
          </span>
          <div>
            <p className="font-semibold">{quote.provider}</p>
            <p className="text-xs text-muted-foreground">
              {row.best ? (
                <span className="font-medium text-primary">Highest payout</span>
              ) : (
                <>{formatMoney(row.gap, quote.to)} less</>
              )}
            </p>
          </div>
        </div>
        <p className="text-lg font-semibold tabular-nums">{formatMoney(quote.received, quote.to)}</p>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div
          style={{ width: `${row.barPercent}%` }}
          className={`h-full origin-left animate-bar-grow rounded-full motion-reduce:animate-none ${
            row.best ? "bg-primary" : "bg-primary/35"
          }`}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
        <Rate quote={quote} />
        <span className="tabular-nums">Fee {formatMoney(quote.fee, quote.from)}</span>
      </div>
    </li>
  );
}

function Rate({ quote }: { quote: Quote }) {
  return (
    <span className="tabular-nums">
      1 {quote.from} = {quote.rate.toLocaleString("en-GB", { maximumFractionDigits: 2 })} {quote.to}
    </span>
  );
}
