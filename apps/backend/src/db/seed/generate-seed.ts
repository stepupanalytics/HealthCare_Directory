/**
 * Generates seed.sql from Apify Google Maps JSON exports.
 *
 *   npx tsx generate-seed.ts data/amsterdam.json data/rotterdam.json ... > seed.sql
 *   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f seed.sql
 *
 * One file = one data_imports row. Every record is written to imported_records
 * (raw JSON + result), so the full import history is kept.
 * The SQL runs in one transaction and refuses to run twice for the same file.
 */

// seed command

// psql "postgresql://postgres:postgres@localhost:5432/healthcare_directory" -v ON_ERROR_STOP=1 -f apps\backend\src\db\seed\seed.sql

import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { normalizePostalCode, slugify } from "../../utils/index.js";
import { reviewTagsSql } from "../reference/review-tags.js";

const SERVICE_TYPES = [
  { slug: "tandarts", nl: "Tandarts", en: "Dentist" },
  { slug: "mondhygienist", nl: "Mondhygiënist", en: "Dental hygienist" },
  { slug: "orthodontist", nl: "Orthodontist", en: "Orthodontist" },
  { slug: "kindertandarts", nl: "Kindertandarts", en: "Pediatric dentist" },
  { slug: "spoedtandarts", nl: "Spoedtandarts", en: "Emergency dentist" },
  {
    slug: "cosmetische-tandheelkunde",
    nl: "Cosmetische tandheelkunde",
    en: "Cosmetic dentistry",
  },
  { slug: "implantologie", nl: "Implantologie", en: "Dental implants" },
  { slug: "parodontologie", nl: "Parodontologie", en: "Periodontics" },
  { slug: "endodontologie", nl: "Endodontologie", en: "Endodontics" },
  { slug: "kaakchirurgie", nl: "Kaakchirurgie", en: "Oral surgery" },
  {
    slug: "tandprothetiek",
    nl: "Tandprothetiek",
    en: "Dentures & prosthetics",
  },
] as const;

type ServiceSlug = (typeof SERVICE_TYPES)[number]["slug"];

// Keys are lower-case Google category labels. null = known, deliberately ignored.
const CATEGORY_MAP: Record<string, ServiceSlug | null> = {
  // general dentist
  dentist: "tandarts",
  "dental clinic": "tandarts",
  tandarts: "tandarts",
  tandartspraktijk: "tandarts",
  // hygienist
  "dental hygienist": "mondhygienist",
  mondhygiënist: "mondhygienist",
  // orthodontics
  orthodontist: "orthodontist",
  // kids
  "pediatric dentist": "kindertandarts",
  kindertandarts: "kindertandarts",
  // emergency
  "emergency dental service": "spoedtandarts",
  "tandarts voor noodgevallen": "spoedtandarts",
  // cosmetic
  "cosmetic dentist": "cosmetische-tandheelkunde",
  "cosmetische tandarts": "cosmetische-tandheelkunde",
  "teeth whitening service": "cosmetische-tandheelkunde",
  tandenbleekservice: "cosmetische-tandheelkunde",
  "esthetische service": "cosmetische-tandheelkunde",
  // implants
  "dental implants periodontist": "implantologie",
  "dental implants provider": "implantologie",
  "aanbieder van tandimplantaten": "implantologie",
  "parodontoloog voor implantaten": "implantologie",
  // periodontics
  periodontist: "parodontologie",
  parodontoloog: "parodontologie",
  // endodontics
  endodontist: "endodontologie",
  // oral surgery
  "oral surgeon": "kaakchirurgie",
  // dentures / prosthetics
  "denture care center": "tandprothetiek",
  prosthodontist: "tandprothetiek",
  gebitsprothesecentrum: "tandprothetiek",
  // not patient-facing / not a service type
  "dental laboratory": null,
  "dental radiology": null,
  arts: null,
};

// ---------------------------------------------------------------------------
// Apify record (only the fields we use)
// ---------------------------------------------------------------------------

type ApifyPlace = {
  placeId?: string;
  title?: string;
  subTitle?: string | null;
  language?: string;
  categories?: string[];
  address?: string;
  street?: string | null;
  city?: string;
  postalCode?: string;
  neighborhood?: string | null;
  website?: string | null;
  phoneUnformatted?: string | null;
  location?: { lat: number; lng: number };
  openingHours?: { day: string; hours: string }[];
  additionalInfo?: Record<string, Record<string, boolean>[]>;
  imageUrl?: string | null;
  url?: string;
  permanentlyClosed?: boolean;
  temporarilyClosed?: boolean;
  totalScore?: number | null;
  reviewsCount?: number | null;
  reviewsDistribution?: Record<string, number>;
  claimThisBusiness?: boolean;
  scrapedAt?: string;
};

// ---------------------------------------------------------------------------
// Cleaning helpers
// ---------------------------------------------------------------------------

/** Original (non-translated) name, without emoji and SEO tails after " | ". */
export function cleanName(p: ApifyPlace): string {
  // In English-language scrapes Google sometimes translates the name; the original is in subTitle.
  const raw = p.language === "en" && p.subTitle ? p.subTitle : (p.title ?? "");
  return raw
    .replace(/[\p{Extended_Pictographic}️‍]/gu, "")
    .split(" | ")[0]
    .replace(/\s+/g, " ")
    .trim();
}

/** Drops utm_* tracking parameters. */
export function cleanWebsite(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    for (const key of [...u.searchParams.keys()]) {
      if (key.toLowerCase().startsWith("utm_")) u.searchParams.delete(key);
    }
    return u.toString();
  } catch {
    return url;
  }
}

/** Street View thumbnails show the building, not the clinic: don't use them as cover. */
export function cleanCoverImage(url?: string | null): string | null {
  if (!url || url.includes("streetviewpixels")) return null;
  return url;
}

// --- opening hours ----------------------------------------------------------

const DAY_NUMBER: Record<string, 1 | 2 | 3 | 4 | 5 | 6 | 7> = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 7,
  maandag: 1,
  dinsdag: 2,
  woensdag: 3,
  donderdag: 4,
  vrijdag: 5,
  zaterdag: 6,
  zondag: 7,
};

type DayHours = { day: 1 | 2 | 3 | 4 | 5 | 6 | 7; ranges: [string, string][] };

const fmt = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

function toMinutes(h: number, m: number, mer?: string): number {
  if (mer === "PM" && h < 12) h += 12;
  if (mer === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

const TIME_RE = /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i;

/**
 * Parses one day's text. Handles:
 *   "8 AM to 12:30 PM, 1:30 to 5 PM"  (missing AM/PM is taken from the range's end)
 *   "08:30 to 12:30, 13:30 to 17:00"  (24h, Dutch scrapes)
 *   "Closed" / "Gesloten" / "Open 24 hours" / "24 uur geopend"
 */
export function parseDayHours(text: string): [string, string][] {
  const t = text.replace(/[  ]/g, " ").replace(/[–—]/g, "-").trim();
  const lower = t.toLowerCase();
  if (lower === "closed" || lower === "gesloten") return [];
  if (/open 24|24 uur/.test(lower)) return [["00:00", "24:00"]];

  return t.split(/\s*,\s*/).map((part) => {
    const [a, b] = part.split(/\s+(?:to|tot|-)\s+/i);
    const ma = a?.trim().match(TIME_RE);
    const mb = b?.trim().match(TIME_RE);
    if (!ma || !mb) throw new Error(`cannot parse hours "${text}"`);

    const endMer = mb[3]?.toUpperCase();
    const end = toMinutes(+mb[1], +(mb[2] ?? 0), endMer);
    let start: number;
    if (ma[3]) {
      start = toMinutes(+ma[1], +(ma[2] ?? 0), ma[3].toUpperCase());
    } else {
      // "1:30 to 5 PM": start inherits PM; if that puts it after the end ("11 to 1 PM"), it was AM.
      start = toMinutes(+ma[1], +(ma[2] ?? 0), endMer);
      if (endMer && start > end) start = toMinutes(+ma[1], +(ma[2] ?? 0), "AM");
    }
    const endFixed = end === 0 ? 24 * 60 : end; // "to 12 AM" = midnight
    if (start >= endFixed)
      throw new Error(`range ends before it starts: "${text}"`);
    return [fmt(start), fmt(endFixed)];
  });
}

export function parseOpeningHours(
  list?: { day: string; hours: string }[],
): DayHours[] | null {
  if (!list || list.length === 0) return null;
  return list
    .map(({ day, hours }) => {
      const n = DAY_NUMBER[day.trim().toLowerCase()];
      if (!n) throw new Error(`unknown day "${day}"`);
      return { day: n, ranges: parseDayHours(hours) };
    })
    .sort((x, y) => x.day - y.day);
}

// --- accessibility -------------------------------------------------------------

type Accessibility = {
  entrance: boolean | null;
  parking: boolean | null;
  restroom: boolean | null;
  seating: boolean | null;
  hearingLoop: boolean | null;
};

const ACCESSIBILITY_KEYS: Record<string, keyof Accessibility> = {
  "wheelchair accessible entrance": "entrance",
  "wheelchair accessible parking lot": "parking",
  "wheelchair accessible restroom": "restroom",
  "wheelchair accessible seating": "seating",
  "assistive hearing loop": "hearingLoop",
  "rolstoeltoegankelijke ingang": "entrance",
  "rolstoeltoegankelijke parking": "parking",
  "rolstoeltoegankelijk toilet": "restroom",
  "rolstoeltoegankelijke zitplaatsen": "seating",
  "ondersteunende ringleiding": "hearingLoop",
};

export function parseAccessibility(
  info?: ApifyPlace["additionalInfo"],
): Accessibility | null {
  const group = info?.["Accessibility"] ?? info?.["Toegankelijkheid"];
  if (!group || group.length === 0) return null; // no info at all = NULL, never "false"
  const out: Accessibility = {
    entrance: null,
    parking: null,
    restroom: null,
    seating: null,
    hearingLoop: null,
  };
  for (const item of group) {
    for (const [label, value] of Object.entries(item)) {
      const key = ACCESSIBILITY_KEYS[label.toLowerCase()];
      if (key) out[key] = value;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// SQL helpers
// ---------------------------------------------------------------------------

const lit = (v: string | number | boolean | null | undefined): string => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "NULL";
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  return `'${v.replace(/'/g, "''")}'`;
};
const json = (v: unknown) =>
  v === null || v === undefined ? "NULL" : `${lit(JSON.stringify(v))}::jsonb`;

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

type ClinicRow = {
  placeId: string;
  slug: string;
  name: string;
  phone: string | null;
  website: string | null;
  street: string | null;
  city: string;
  citySlug: string;
  postalCode: string | null;
  neighborhood: string | null;
  lat: number;
  lng: number;
  openingHours: DayHours[] | null;
  accessibility: Accessibility | null;
  coverImageUrl: string | null;
  googleMapsUrl: string | null;
  status: "active" | "hidden" | "closed";
  serviceSlugs: ServiceSlug[];
  ranking: Record<string, unknown>;
};

type RecordRow = {
  placeId: string | null;
  raw: unknown;
  result: "created" | "skipped" | "failed";
  note: string | null;
};

type FileImport = {
  file: string;
  city: string | null;
  startedAt: string | null;
  clinics: ClinicRow[];
  records: RecordRow[];
};

function build(paths: string[]) {
  const seenPlaceIds = new Set<string>();
  const usedSlugs = new Set<string>();
  const unknownCategories = new Map<string, number>();
  const warnings: string[] = [];
  const imports: FileImport[] = [];

  for (const path of paths) {
    const places = JSON.parse(readFileSync(path, "utf8")) as ApifyPlace[];
    const fi: FileImport = {
      file: basename(path),
      city: null,
      startedAt: null,
      clinics: [],
      records: [],
    };

    for (const p of places) {
      const notes: string[] = [];
      if (!fi.startedAt || (p.scrapedAt && p.scrapedAt < fi.startedAt))
        fi.startedAt = p.scrapedAt ?? fi.startedAt;

      if (!p.placeId || !p.title || !p.location || !p.city) {
        fi.records.push({
          placeId: p.placeId ?? null,
          raw: p,
          result: "failed",
          note: "missing placeId, title, location or city",
        });
        continue;
      }
      if (seenPlaceIds.has(p.placeId)) {
        fi.records.push({
          placeId: p.placeId,
          raw: p,
          result: "skipped",
          note: "duplicate: already in an earlier file",
        });
        continue;
      }

      const serviceSlugs = new Set<ServiceSlug>();
      for (const c of p.categories ?? []) {
        const key = c.trim().toLowerCase();
        if (key in CATEGORY_MAP) {
          const s = CATEGORY_MAP[key];
          if (s) serviceSlugs.add(s);
        } else {
          unknownCategories.set(c, (unknownCategories.get(c) ?? 0) + 1);
        }
      }
      if (serviceSlugs.size === 0) {
        fi.records.push({
          placeId: p.placeId,
          raw: p,
          result: "skipped",
          note: `no known dental category: ${(p.categories ?? []).join(", ")}`,
        });
        continue;
      }

      let openingHours: DayHours[] | null = null;
      try {
        openingHours = parseOpeningHours(p.openingHours);
      } catch (e) {
        notes.push(
          `opening hours not parsed (${(e as Error).message}); stored as NULL`,
        );
      }
      if (
        openingHours?.some((d) =>
          d.ranges.some(([o, c]) => o === "00:00" && c === "24:00"),
        )
      ) {
        notes.push(
          "Google lists 'Open 24 hours' on some day; check with the clinic",
        );
      }

      const name = cleanName(p);
      if (name !== p.title) notes.push(`name: "${p.title}" -> "${name}"`);

      const citySlug = slugify(p.city);
      let base = slugify(name);
      if (!base.includes(citySlug)) base = `${base}-${citySlug}`;
      let slug = base;
      for (let i = 2; usedSlugs.has(slug); i++) slug = `${base}-${i}`;
      usedSlugs.add(slug);

      const status: ClinicRow["status"] = p.permanentlyClosed
        ? "closed"
        : p.temporarilyClosed
          ? "hidden"
          : "active";
      if (status !== "active")
        notes.push(
          `status ${status} (Google marks it ${p.permanentlyClosed ? "permanently" : "temporarily"} closed)`,
        );

      seenPlaceIds.add(p.placeId);
      fi.city ??= p.city;
      fi.clinics.push({
        placeId: p.placeId,
        slug,
        name,
        phone: p.phoneUnformatted || null,
        website: cleanWebsite(p.website),
        // Apify's "street" is street + number; fall back to the full address up to the first comma.
        street: p.street?.trim() || p.address?.split(",")[0]?.trim() || null,
        city: p.city.trim(),
        citySlug,
        postalCode: normalizePostalCode(p.postalCode),
        neighborhood: p.neighborhood || null,
        lat: Number(p.location.lat.toFixed(6)),
        lng: Number(p.location.lng.toFixed(6)),
        openingHours,
        accessibility: parseAccessibility(p.additionalInfo),
        coverImageUrl: cleanCoverImage(p.imageUrl),
        googleMapsUrl: p.url ?? null,
        status,
        serviceSlugs: [...serviceSlugs],
        // Ranking criteria are not decided yet: score stays 0, Google's numbers are kept as input.
        ranking: {
          source: "google_import",
          google_rating: p.totalScore ?? null,
          google_reviews_count: p.reviewsCount ?? 0,
          google_reviews_distribution: p.reviewsDistribution ?? null,
          google_profile_unclaimed: p.claimThisBusiness ?? null,
        },
      });
      fi.records.push({
        placeId: p.placeId,
        raw: p,
        result: "created",
        note: notes.length ? notes.join("; ") : null,
      });
      for (const n of notes) warnings.push(`${fi.file} | ${name}: ${n}`);
    }
    imports.push(fi);
  }
  return { imports, unknownCategories, warnings };
}

function toSql({ imports }: ReturnType<typeof build>): string {
  const out: string[] = [];
  const total = imports.reduce((n, f) => n + f.records.length, 0);
  const clinicsTotal = imports.reduce((n, f) => n + f.clinics.length, 0);

  out.push(`-- =====================================================================
-- Seed: ${clinicsTotal} clinics from ${imports.length} Apify Google Maps files (${total} records)
-- Generated by generate-seed.ts on ${new Date().toISOString()}
-- Files: ${imports.map((f) => f.file).join(", ")}
--
-- Run once on a migrated database:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f seed.sql
-- Everything runs in one transaction. It refuses to run if these files were imported before.
-- =====================================================================

BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM data_imports WHERE source_reference IN (${imports.map((f) => lit(f.file)).join(", ")})) THEN
    RAISE EXCEPTION 'seed.sql: these files were already imported (see data_imports)';
  END IF;
END $$;

-- 1. Service types -------------------------------------------------------
INSERT INTO service_types (slug, name_nl, name_en) VALUES
${SERVICE_TYPES.map((s) => `  (${lit(s.slug)}, ${lit(s.nl)}, ${lit(s.en)})`).join(",\n")}
ON CONFLICT (slug) DO NOTHING;

-- 1b. Review tags and the service types that offer them -----------------
${reviewTagsSql()}
`);

  for (const f of imports) {
    const created = f.records.filter((r) => r.result === "created").length;
    const skipped = f.records.filter((r) => r.result === "skipped").length;
    const failed = f.records.filter((r) => r.result === "failed").length;
    const importId = `(SELECT id FROM data_imports WHERE source_reference = ${lit(f.file)})`;

    out.push(`
-- =====================================================================
-- File: ${f.file}  (${f.city ?? "?"}: ${created} created, ${skipped} skipped, ${failed} failed)
-- =====================================================================

INSERT INTO data_imports
  (started_by, source, source_reference, service_type_id, city, status,
   total_records, created_count, updated_count, skipped_count, failed_count, started_at, finished_at)
VALUES
  (NULL, 'apify_google_maps', ${lit(f.file)}, (SELECT id FROM service_types WHERE slug = 'tandarts'), ${lit(f.city)}, 'completed',
   ${f.records.length}, ${created}, 0, ${skipped}, ${failed}, ${lit(f.startedAt)}::timestamptz, now());
`);

    if (f.clinics.length) {
      const fileCities = new Map(f.clinics.map((c) => [c.citySlug, c.city]));
      out.push(`INSERT INTO cities (slug, name) VALUES
${[...fileCities].map(([slug, name]) => `  (${lit(slug)}, ${lit(name)})`).join(",\n")}
ON CONFLICT (slug) DO NOTHING;
`);

      out.push(`INSERT INTO clinics
  (google_place_id, slug, name, phone, website, street, city_id, postal_code, neighborhood,
   latitude, longitude, opening_hours, accessibility, cover_image_url, google_maps_url, status)
VALUES
${f.clinics
  .map(
    (c) =>
      `  (${lit(c.placeId)}, ${lit(c.slug)}, ${lit(c.name)}, ${lit(c.phone)}, ${lit(c.website)}, ${lit(c.street)}, (SELECT id FROM cities WHERE slug = ${lit(c.citySlug)}), ${lit(c.postalCode)}, ${lit(c.neighborhood)},\n   ${c.lat}, ${c.lng}, ${json(c.openingHours)}, ${json(c.accessibility)}, ${lit(c.coverImageUrl)}, ${lit(c.googleMapsUrl)}, ${lit(c.status)})`,
  )
  .join(",\n")};

INSERT INTO clinic_service_types (clinic_id, service_type_id)
SELECT c.id, st.id
FROM (VALUES
${f.clinics.flatMap((c) => c.serviceSlugs.map((s) => `  (${lit(c.placeId)}, ${lit(s)})`)).join(",\n")}
) AS v(place_id, service_slug)
JOIN clinics c        ON c.google_place_id = v.place_id
JOIN service_types st ON st.slug = v.service_slug
ON CONFLICT DO NOTHING;

INSERT INTO clinic_rankings (clinic_id, score, score_details)
SELECT c.id, 0, v.details::jsonb
FROM (VALUES
${f.clinics.map((c) => `  (${lit(c.placeId)}, ${lit(JSON.stringify(c.ranking))})`).join(",\n")}
) AS v(place_id, details)
JOIN clinics c ON c.google_place_id = v.place_id;
`);
    }

    out.push(`INSERT INTO imported_records (import_id, clinic_id, google_place_id, raw_data, result, error_message)
SELECT ${importId}, c.id, v.place_id, v.raw::jsonb, v.result, v.note
FROM (VALUES
${f.records.map((r) => `  (${lit(r.placeId)}, ${lit(JSON.stringify(r.raw))}, ${lit(r.result)}, ${lit(r.note)})`).join(",\n")}
) AS v(place_id, raw, result, note)
LEFT JOIN clinics c ON c.google_place_id = v.place_id AND v.result = 'created';
`);
  }

  out.push(`-- Refresh active clinic counts per city
UPDATE cities ci
SET clinic_count = (SELECT count(*) FROM clinics c WHERE c.city_id = ci.id AND c.status = 'active');
`);
  out.push(`COMMIT;\n`);
  return out.join("\n");
}

// ---------------------------------------------------------------------------

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error(
    "usage: npx tsx generate-seed.ts <apify-export.json> [...more] > seed.sql",
  );
  process.exit(1);
}
const result = build(files);
process.stdout.write(toSql(result));

for (const f of result.imports) {
  const c = (r: string) => f.records.filter((x) => x.result === r).length;
  console.error(
    `${f.file}: ${f.records.length} records -> ${c("created")} created, ${c("skipped")} skipped, ${c("failed")} failed`,
  );
}
if (result.unknownCategories.size) {
  console.error(`\nUnmapped Google categories (add them to CATEGORY_MAP):`);
  for (const [cat, n] of result.unknownCategories)
    console.error(`  ${cat} (${n}x)`);
}
if (result.warnings.length) {
  console.error(
    `\nNotes (${result.warnings.length}), also saved in imported_records.error_message:`,
  );
  for (const w of result.warnings) console.error(`  ${w}`);
}
