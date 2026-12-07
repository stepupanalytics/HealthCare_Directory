// Single source for review tag reference data.
// Used by the seed generator; migration 0005 inserts the same rows.
// Service type slugs that don't exist yet (e.g. "kraamzorg") are skipped by the
// INSERT ... JOIN and get linked automatically once that service type is seeded.

const DENTAL = [
  "tandarts",
  "mondhygienist",
  "orthodontist",
  "kindertandarts",
  "spoedtandarts",
  "cosmetische-tandheelkunde",
  "implantologie",
  "parodontologie",
  "endodontologie",
  "kaakchirurgie",
  "tandprothetiek",
] as const;

const MATERNITY = ["kraamzorg", "verloskundige"] as const;
const GP = ["huisarts"] as const;
const PHYSIO = ["fysiotherapeut"] as const;
const PSYCH = ["psycholoog"] as const;

export type ReviewTagSeed = {
  slug: string;
  nl: string;
  en: string;
  serviceTypes: readonly string[];
};

export const REVIEW_TAGS: readonly ReviewTagSeed[] = [
  { slug: "friendly-staff", nl: "Vriendelijk personeel", en: "Friendly staff", serviceTypes: [...DENTAL, ...MATERNITY, ...GP, ...PHYSIO] },
  { slug: "listens", nl: "Luistert echt", en: "Really listens", serviceTypes: [...DENTAL, ...MATERNITY, ...GP, ...PHYSIO, ...PSYCH] },
  { slug: "explains", nl: "Neemt de tijd voor uitleg", en: "Takes time to explain", serviceTypes: [...DENTAL, ...MATERNITY, ...GP, ...PHYSIO, ...PSYCH] },
  { slug: "short-wait", nl: "Korte wachttijd", en: "Short waiting time", serviceTypes: [...DENTAL, ...GP, ...PHYSIO] },
  { slug: "easy-booking", nl: "Makkelijk een afspraak", en: "Easy to book", serviceTypes: [...DENTAL, "verloskundige", ...GP, ...PHYSIO, ...PSYCH] },
  { slug: "clean", nl: "Schone praktijk", en: "Clean practice", serviceTypes: [...DENTAL, ...GP, ...PHYSIO] },
  { slug: "painless", nl: "Pijnloos", en: "Painless", serviceTypes: DENTAL },
  { slug: "children", nl: "Goed met kinderen", en: "Good with children", serviceTypes: [...DENTAL, ...GP] },
  { slug: "modern-equipment", nl: "Moderne apparatuur", en: "Modern equipment", serviceTypes: DENTAL },
  { slug: "clear-costs", nl: "Duidelijk over kosten", en: "Clear about costs", serviceTypes: DENTAL },
  { slug: "reassuring", nl: "Geruststellend", en: "Reassuring", serviceTypes: MATERNITY },
  { slug: "breastfeeding", nl: "Hulp bij borstvoeding", en: "Breastfeeding support", serviceTypes: MATERNITY },
  { slug: "aftercare", nl: "Goede nazorg", en: "Good aftercare", serviceTypes: MATERNITY },
  { slug: "flexible", nl: "Flexibel", en: "Flexible", serviceTypes: [...MATERNITY, ...PSYCH] },
  { slug: "quick-referral", nl: "Snelle doorverwijzing", en: "Quick referrals", serviceTypes: GP },
  { slug: "effective-treatment", nl: "Effectieve behandeling", en: "Effective treatment", serviceTypes: [...PHYSIO, ...PSYCH] },
  { slug: "good-exercises", nl: "Nuttige oefeningen", en: "Useful exercises", serviceTypes: PHYSIO },
  { slug: "safe-space", nl: "Voelt veilig", en: "Feels safe", serviceTypes: PSYCH },
];

const lit = (s: string) => `'${s.replace(/'/g, "''")}'`;

/** Idempotent SQL that inserts the tags and links them to existing service types. */
export function reviewTagsSql(): string {
  const tags = REVIEW_TAGS.map(
    (t, i) => `  (${lit(t.slug)}, ${lit(t.nl)}, ${lit(t.en)}, ${(i + 1) * 10})`,
  ).join(",\n");
  const links = REVIEW_TAGS.flatMap((t) =>
    t.serviceTypes.map((st) => `  (${lit(t.slug)}, ${lit(st)})`),
  ).join(",\n");

  return `INSERT INTO review_tags (slug, name_nl, name_en, sort_order) VALUES
${tags}
ON CONFLICT (slug) DO NOTHING;

INSERT INTO review_tag_service_types (tag_id, service_type_id)
SELECT rt.id, st.id
FROM (VALUES
${links}
) AS v(tag_slug, service_type_slug)
JOIN review_tags rt ON rt.slug = v.tag_slug
JOIN service_types st ON st.slug = v.service_type_slug
ON CONFLICT DO NOTHING;`;
}
