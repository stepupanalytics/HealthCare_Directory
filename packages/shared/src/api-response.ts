import type { ResponseCode } from "./response-codes.js";

export interface FieldError {
  field: string;
  code: ResponseCode;
}

export interface ApiSuccess<T> {
  success: true;
  code: ResponseCode;
  data: T;
}

export interface ApiFailure {
  success: false;
  code: ResponseCode;
  errors?: FieldError[];
}

/** The shape of every API response. */
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
