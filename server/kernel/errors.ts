export type ErrorCode = "invalid" | "unauthorized" | "not_found" | "conflict" | "price_changed" | "rate_limited" | "unavailable";

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}
