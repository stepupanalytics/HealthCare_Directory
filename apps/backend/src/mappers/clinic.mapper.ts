import type { ClinicProfile, GoogleRatingSummary } from "@healthcare/shared";
import type {
  ClinicServiceRow,
  ClinicWithRanking,
} from "../repositories/clinic.repository.js";
import { formatPostalCode, toFiniteNumber } from "../utils/index.js";

/**
 * Google's numbers are kept in clinic_rankings.score_details by the importer.
 * Only these fields are public: score_details also holds internal data
 * (e.g. google_profile_unclaimed) that must never reach the API response.
 */
export function toGoogleRatingSummary(
  details: Record<string, unknown> | null,
): GoogleRatingSummary {
  const dist = details?.google_reviews_distribution;
  return {
    rating: toFiniteNumber(details?.google_rating),
    reviewsCount: toFiniteNumber(details?.google_reviews_count) ?? 0,
    distribution:
      dist && typeof dist === "object" ? (dist as Record<string, number>) : null,
  };
}

/** Database rows -> the public GET /api/clinics/:slug response. */
export function toClinicProfile(
  row: ClinicWithRanking,
  services: ClinicServiceRow[],
  isClaimed: boolean,
): ClinicProfile {
  const c = row.clinic;
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    status: c.status === "closed" ? "closed" : "active",
    description: { nl: c.descriptionNl, en: c.descriptionEn },
    phone: c.phone,
    website: c.website,
    address: {
      street: c.street,
      postalCode: formatPostalCode(c.postalCode),
      city: row.city.name,
      citySlug: row.city.slug,
      neighborhood: c.neighborhood,
    },
    location: { lat: c.latitude, lng: c.longitude },
    openingHours: c.openingHours ?? null,
    accessibility: c.accessibility ?? null,
    coverImageUrl: c.coverImageUrl,
    googleMapsUrl: c.googleMapsUrl,
    services,
    // The importer writes score 0 until the scoring job has run.
    score: row.score && row.score > 0 ? row.score : null,
    google: toGoogleRatingSummary(row.scoreDetails),
    isClaimed,
    updatedAt: c.updatedAt.toISOString(),
  };
}
