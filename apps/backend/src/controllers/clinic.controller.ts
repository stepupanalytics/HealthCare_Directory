import type { NextFunction, Request, Response } from "express";
import { ClinicCodes, clinicSlugParamsSchema } from "@healthcare/shared";
import { getParams } from "../http/request.js";
import { sendError, sendSuccess } from "../http/response.js";
import * as clinicService from "../services/clinic.service.js";

// Profile data only changes on import or owner edit; let browsers/CDN reuse it briefly.
const PROFILE_CACHE_CONTROL = "public, max-age=60, stale-while-revalidate=300";

// GET /api/clinics/:slug
export async function getClinicBySlug(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { slug } = getParams(req, clinicSlugParamsSchema);

    const profile = await clinicService.getClinicProfile(slug);
    if (!profile) {
      sendError(res, 404, ClinicCodes.CLINIC_NOT_FOUND);
      return;
    }

    res.set("Cache-Control", PROFILE_CACHE_CONTROL);
    sendSuccess(res, ClinicCodes.CLINIC_FETCHED, profile);
  } catch (err) {
    next(err);
  }
}
