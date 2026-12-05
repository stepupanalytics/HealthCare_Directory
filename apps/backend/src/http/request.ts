import type { Request } from "express";
import type { z } from "zod";
import {
  GeneralCodes,
  ValidationCodes,
  isResponseCode,
  type FieldError,
} from "@healthcare/shared";
import { AppError } from "./app-error.js";

/** Zod issues -> [{ field, code }]. A rule without a response code as its message becomes FIELD_INVALID. */
function toFieldErrors(error: z.ZodError): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    code: isResponseCode(issue.message)
      ? issue.message
      : ValidationCodes.FIELD_INVALID,
  }));
}

function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new AppError(400, GeneralCodes.VALIDATION_FAILED, toFieldErrors(result.error));
  }
  return result.data;
}

/** Validated route params (e.g. :slug). Throws AppError 400 VALIDATION_FAILED. */
export function getParams<S extends z.ZodType>(req: Request, schema: S): z.infer<S> {
  return parse(schema, req.params);
}

/** Validated query string. Throws AppError 400 VALIDATION_FAILED. */
export function getQuery<S extends z.ZodType>(req: Request, schema: S): z.infer<S> {
  return parse(schema, req.query);
}

/** Validated JSON body. Throws AppError 400 VALIDATION_FAILED. */
export function getBody<S extends z.ZodType>(req: Request, schema: S): z.infer<S> {
  return parse(schema, req.body);
}
