import type { ClinicProfile } from "@healthcare/shared";
import { toClinicProfile } from "../mappers/clinic.mapper.js";
import * as clinicRepository from "../repositories/clinic.repository.js";

export async function getClinicProfile(
  slug: string,
): Promise<ClinicProfile | null> {
  const row = await clinicRepository.findVisibleBySlug(slug);
  if (!row) return null;

  const [services, isClaimed] = await Promise.all([
    clinicRepository.findServicesByClinicId(row.clinic.id),
    clinicRepository.hasApprovedClaim(row.clinic.id),
  ]);

  return toClinicProfile(row, services, isClaimed);
}
