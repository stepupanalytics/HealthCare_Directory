import type { FieldError, ResponseCode } from "@healthcare/shared";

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
