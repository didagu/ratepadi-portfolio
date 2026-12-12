import { z } from "zod";

/** Amounts can arrive as JSON numbers or decimal strings. */
export const numeric = z
  .union([z.number(), z.string().trim().regex(/^\d+(\.\d+)?$/)])
  .transform(Number)
  .pipe(z.number().finite());

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}
