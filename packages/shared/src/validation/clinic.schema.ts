import { z } from "zod";
import { ValidationCodes } from "../response-codes.js";

const SLUG_FORMAT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Each rule's message is a response code, so the frontend can translate it.
export const clinicSlugParamsSchema = z.object({
  slug: z
    .string(ValidationCodes.SLUG_REQUIRED)
    .min(1, ValidationCodes.SLUG_REQUIRED)
    .max(200, ValidationCodes.SLUG_TOO_LONG)
    .regex(SLUG_FORMAT, ValidationCodes.SLUG_INVALID_FORMAT),
});

export type ClinicSlugParams = z.infer<typeof clinicSlugParamsSchema>;
