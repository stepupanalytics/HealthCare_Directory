import type { FieldError, ResponseCode } from "@healthcare/shared";

/**
 * An expected failure with an HTTP status and a response code.
 * Throw it anywhere; the error-handler middleware turns it into the response.
 */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: ResponseCode,
    readonly errors?: FieldError[],
  ) {
    super(code);
    this.name = "AppError";
  }
}
