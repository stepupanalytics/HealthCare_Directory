import type { ErrorRequestHandler, RequestHandler } from "express";
import { GeneralCodes } from "@healthcare/shared";
import { AppError } from "../http/app-error.js";
import { sendError } from "../http/response.js";

/** Any request that no route matched. */
export const notFoundHandler: RequestHandler = (_req, res) => {
  sendError(res, 404, GeneralCodes.ROUTE_NOT_FOUND);
};

/** Turns every error passed to next(err) into an API response. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    sendError(res, err.status, err.code, err.errors);
    return;
  }

  // Malformed JSON body, raised by express.json().
  if (err?.type === "entity.parse.failed") {
    sendError(res, 400, GeneralCodes.INVALID_JSON);
    return;
  }

  console.error(err);
  sendError(res, 500, GeneralCodes.INTERNAL_ERROR);
};
