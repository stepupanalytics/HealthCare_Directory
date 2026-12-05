import type { Response } from "express";
import type {
  ApiFailure,
  ApiSuccess,
  FieldError,
  ResponseCode,
} from "@healthcare/shared";

/** { success: true, code, data } */
export function sendSuccess<T>(
  res: Response,
  code: ResponseCode,
  data: T,
  status = 200,
): void {
  const body: ApiSuccess<T> = { success: true, code, data };
  res.status(status).json(body);
}

/** { success: false, code, errors? } */
export function sendError(
  res: Response,
  status: number,
  code: ResponseCode,
  errors?: FieldError[],
): void {
  const body: ApiFailure = errors?.length
    ? { success: false, code, errors }
    : { success: false, code };
  res.status(status).json(body);
}
