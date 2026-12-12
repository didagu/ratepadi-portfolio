export type QuoteErrorKind = "invalid_response" | "unavailable";

export class QuoteError extends Error {
  constructor(
    readonly kind: QuoteErrorKind,
    message: string,
  ) {
    super(message);
    this.name = "QuoteError";
  }
}
