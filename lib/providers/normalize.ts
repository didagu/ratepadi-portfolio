import { z } from "zod";
import { QuoteError } from "./errors";
import { numeric, roundMoney } from "./money";
import type { QuoteRequest } from "../quote-request";
import type { Quote } from "../quotes";

const rateQuote = z.object({
  rate: numeric.pipe(z.number().positive().max(10_000)),
  fee: numeric.pipe(z.number().nonnegative()).nullable(),
});

const payoutQuote = z.object({
  destinationMinor: z.number().int().positive().max(10_000_000_000),
  feeMinor: z.number().int().nonnegative(),
});

export function normalizeRateQuote(provider: string, request: QuoteRequest, payload: unknown): Quote {
  const result = rateQuote.safeParse(payload);
  if (!result.success) throw new QuoteError("invalid_response", "Invalid rate quote");

  const { rate, fee } = result.data;
  const base = baseQuote(provider, request, rate);

  if (fee === null) {
    return { ...base, fee, received: null, beforeFee: roundMoney(request.amount * rate) };
  }

  const sendMinor = Math.round(request.amount * 100);
  const feeMinor = Math.round(fee * 100);
  if (roundMoney(fee) !== fee) throw new QuoteError("invalid_response", "Invalid fee precision");
  validateFee(sendMinor, feeMinor);
  return { ...base, fee, received: roundMoney(((sendMinor - feeMinor) * rate) / 100) };
}

export function normalizePayoutQuote(provider: string, request: QuoteRequest, payload: unknown): Quote {
  const result = payoutQuote.safeParse(payload);
  if (!result.success) throw new QuoteError("invalid_response", "Invalid payout quote");

  const { feeMinor, destinationMinor } = result.data;
  const sendMinor = Math.round(request.amount * 100);
  validateFee(sendMinor, feeMinor);
  const rate = destinationMinor / (sendMinor - feeMinor);

  return {
    ...baseQuote(provider, request, rate),
    fee: feeMinor / 100,
    received: destinationMinor / 100,
  };
}

function validateFee(sendMinor: number, feeMinor: number) {
  if (feeMinor >= sendMinor) throw new QuoteError("invalid_response", "Fee must be below send amount");
}

function baseQuote(provider: string, request: QuoteRequest, rate: number) {
  return { provider, from: request.from, to: request.to, sendAmount: request.amount, rate };
}
