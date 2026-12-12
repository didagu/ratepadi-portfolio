export const MIN_AMOUNT = 10;
export const MAX_AMOUNT = 10_000;

export type QuoteRequest = { from: "EUR"; to: "NGN"; amount: number };

export const DEFAULT_REQUEST: QuoteRequest = { from: "EUR", to: "NGN", amount: 500 };

export function parseAmount(raw: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return null;
  const amount = Number(raw);
  return amount >= MIN_AMOUNT && amount <= MAX_AMOUNT ? amount : null;
}
