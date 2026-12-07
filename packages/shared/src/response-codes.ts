export const GeneralCodes = {
  INTERNAL_ERROR: "INTERNAL_ERROR",
  ROUTE_NOT_FOUND: "ROUTE_NOT_FOUND",
  INVALID_JSON: "INVALID_JSON",
  VALIDATION_FAILED: "VALIDATION_FAILED",
} as const;


export const ValidationCodes = {
  FIELD_INVALID: "FIELD_INVALID",
  SLUG_REQUIRED: "SLUG_REQUIRED",
  SLUG_TOO_LONG: "SLUG_TOO_LONG",
  SLUG_INVALID_FORMAT: "SLUG_INVALID_FORMAT",
} as const;

/** Clinic endpoints. */
export const ClinicCodes = {
  CLINIC_FETCHED: "CLINIC_FETCHED",
  CLINIC_NOT_FOUND: "CLINIC_NOT_FOUND",
} as const;

export const ResponseCodes = {
  ...GeneralCodes,
  ...ValidationCodes,
  ...ClinicCodes,
} as const;

export type ResponseCode = (typeof ResponseCodes)[keyof typeof ResponseCodes];

const ALL_CODES = new Set<string>(Object.values(ResponseCodes));

export function isResponseCode(value: unknown): value is ResponseCode {
  return typeof value === "string" && ALL_CODES.has(value);
}
