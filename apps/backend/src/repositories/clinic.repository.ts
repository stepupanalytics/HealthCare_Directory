import { and, asc, eq, ne } from "drizzle-orm";
import { db } from "../db/client.js";
import {
  cities,
  clinicClaims,
  clinicRankings,
  clinicServiceTypes,
  clinics,
  serviceTypes,
} from "../db/schema.js";

export type ClinicRow = typeof clinics.$inferSelect;

export type ClinicWithRanking = {
  clinic: ClinicRow;
  city: { name: string; slug: string };
  score: number | null;
  scoreDetails: Record<string, unknown> | null;
};

export type ClinicServiceRow = {
  slug: string;
  nameNl: string;
  nameEn: string;
};

/** A clinic by slug, with its city and ranking row. Hidden clinics are never returned. */
export async function findVisibleBySlug(
  slug: string,
): Promise<ClinicWithRanking | null> {
  const [row] = await db
    .select({
      clinic: clinics,
      city: { name: cities.name, slug: cities.slug },
      score: clinicRankings.score,
      scoreDetails: clinicRankings.scoreDetails,
    })
    .from(clinics)
    .innerJoin(cities, eq(cities.id, clinics.cityId))
    .leftJoin(clinicRankings, eq(clinicRankings.clinicId, clinics.id))
    .where(and(eq(clinics.slug, slug), ne(clinics.status, "hidden")))
    .limit(1);
  return row ?? null;
}

/** Active service types (treatments) linked to a clinic, by English name. */
export async function findServicesByClinicId(
  clinicId: number,
): Promise<ClinicServiceRow[]> {
  return db
    .select({
      slug: serviceTypes.slug,
      nameNl: serviceTypes.nameNl,
      nameEn: serviceTypes.nameEn,
    })
    .from(clinicServiceTypes)
    .innerJoin(serviceTypes, eq(serviceTypes.id, clinicServiceTypes.serviceTypeId))
    .where(
      and(
        eq(clinicServiceTypes.clinicId, clinicId),
        eq(serviceTypes.isActive, true),
      ),
    )
    .orderBy(asc(serviceTypes.nameEn));
}

/** True when a business admin has an approved claim on the clinic. */
export async function hasApprovedClaim(clinicId: number): Promise<boolean> {
  const rows = await db
    .select({ id: clinicClaims.id })
    .from(clinicClaims)
    .where(
      and(eq(clinicClaims.clinicId, clinicId), eq(clinicClaims.status, "approved")),
    )
    .limit(1);
  return rows.length > 0;
}
