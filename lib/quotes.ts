import { QuoteError, type QuoteErrorKind } from "./providers/errors";
import type { QuoteRequest } from "./quote-request";

type BaseQuote = {
  provider: string;
  from: string;
  to: string;
  sendAmount: number;
  rate: number;
};

export type RankedQuote = BaseQuote & { fee: number; received: number };
export type UnpricedQuote = BaseQuote & { fee: null; received: null; beforeFee: number };
export type Quote = RankedQuote | UnpricedQuote;

export type Provider = {
  name: string;
  getQuote(request: QuoteRequest): Promise<Quote>;
};

export type ProviderError = {
  provider: string;
  kind: QuoteErrorKind | "unknown";
};

export type QuoteResult = {
  quotes: RankedQuote[];
  unpriced: UnpricedQuote[];
  errors: ProviderError[];
};

export function rankQuotes(quotes: readonly RankedQuote[]): RankedQuote[] {
  return [...quotes].sort((a, b) => b.received - a.received);
}

export async function collectQuotes(
  providers: readonly Provider[],
  request: QuoteRequest,
): Promise<QuoteResult> {
  const results = await Promise.all(providers.map((provider) => settleQuote(provider, request)));
  const quotes: RankedQuote[] = [];
  const unpriced: UnpricedQuote[] = [];
  const errors: ProviderError[] = [];
  for (const result of results) {
    if ("error" in result) errors.push(result.error);
    else if (result.quote.fee === null) unpriced.push(result.quote);
    else quotes.push(result.quote);
  }
  return { quotes: rankQuotes(quotes), unpriced, errors };
}

async function settleQuote(
  provider: Provider,
  request: QuoteRequest,
): Promise<{ quote: Quote } | { error: ProviderError }> {
  try {
    return { quote: await provider.getQuote(request) };
  } catch (reason) {
    return {
      error: {
        provider: provider.name,
        kind: reason instanceof QuoteError ? reason.kind : "unknown",
      },
    };
  }
}
