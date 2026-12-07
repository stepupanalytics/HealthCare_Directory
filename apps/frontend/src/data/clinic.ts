import type { Locale } from "@/i18n/config";
import type { CareTypeId, ClinicTint } from "./home";
import { reviewTagsByCareType, type ReviewTagId } from "./review-tags";
import { searchMeta, searchResults, type SearchResult } from "./search";

export const accessIds = ["entrance", "restroom", "parking", "hearingLoop"] as const;
export type AccessId = (typeof accessIds)[number];
export type AccessStatus = "yes" | "no" | "unknown";

export type ScoreLabel = "excellent" | "veryGood" | "good";

export type ClinicReview = {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date: string;
  /** Reviews are shown in the language they were written in. */
  lang: Locale;
  text: string;
  verified: boolean;
  helpful: number;
  tags: ReviewTagId[];
  reply?: string;
};

type Localized = Record<Locale, string>;

/** [open, close] in HH:mm, or null when closed. Monday first. */
export type DayHours = [string, string] | null;

export type ClinicDetail = {
  slug: string;
  name: string;
  careType: CareTypeId;
  services: CareTypeId[];
  verified: boolean;
  street: string;
  postcode: string;
  city: string;
  citySlug: string;
  neighbourhood: string;
  phone: string;
  phoneDisplay: string;
  website: string;
  bookingUrl: string | null;
  reviewItems: ClinicReview[];
  score: number;
  scoreLabel: ScoreLabel;
  rankPct: number;
  weightedRating: number;
  completeness: number;
  rating: number;
  reviews: number;
  /** Review counts for 5★ down to 1★. */
  distribution: [number, number, number, number, number];
  closesAt: string | null;
  /** Count of published reviews that picked each tag. */
  mentions: { id: ReviewTagId; count: number }[];
  acceptingNew: boolean;
  /** ISO 639-1 codes; names come from Intl.DisplayNames. */
  languages: string[];
  insurers: string[];
  emergency: Localized | null;
  infoUpdated: string;
  hours: DayHours[];
  access: Record<AccessId, AccessStatus>;
  parking: Localized;
  transport: Localized;
  lastUpdated: string;
  photoCount: number;
  tints: ClinicTint[];
};

const weekdayHours: DayHours[] = [
  ["08:00", "17:30"],
  ["08:00", "17:30"],
  ["08:00", "20:00"],
  ["08:00", "17:30"],
  ["08:00", "17:30"],
  ["09:00", "13:00"],
  null,
];

const sampleReviews: ClinicReview[] = [
  {
    id: "r1",
    author: "Sanne de Vries",
    rating: 5,
    date: "2026-11-24",
    lang: "nl",
    text: "Heel fijne praktijk. De tandarts nam echt de tijd om alles uit te leggen en de behandeling was pijnloos. Ook mijn kinderen gaan hier graag naartoe.",
    verified: true,
    helpful: 12,
    tags: ["explains", "painless", "children"],
    reply: "Dank je wel, Sanne! Fijn om te horen dat jullie je op je gemak voelen.",
  },
  {
    id: "r2",
    author: "James O'Connor",
    rating: 5,
    date: "2026-11-12",
    lang: "en",
    text: "Registered as a new patient after moving to Amsterdam. Friendly staff who switched to English without any fuss, and I got an appointment within a week.",
    verified: true,
    helpful: 8,
    tags: ["friendly-staff", "easy-booking"],
  },
  {
    id: "r3",
    author: "Mehmet Yılmaz",
    rating: 4,
    date: "2026-10-30",
    lang: "nl",
    text: "Goede zorg en moderne apparatuur. De wachttijd in de wachtkamer was iets langer dan verwacht, maar verder prima geholpen.",
    verified: false,
    helpful: 3,
    tags: ["modern-equipment"],
  },
];

const dePijp: ClinicDetail = {
  slug: "tandartspraktijk-de-pijp",
  name: "Tandartspraktijk De Pijp",
  careType: "dentist",
  services: ["dentist", "orthodontist", "dental-hygienist"],
  verified: true,
  street: "Ferdinand Bolstraat 112",
  postcode: "1072 LN",
  city: "Amsterdam",
  citySlug: "amsterdam",
  neighbourhood: "De Pijp",
  phone: "+31201234567",
  phoneDisplay: "020 123 4567",
  website: "https://example.com",
  bookingUrl: "https://example.com/booking",
  reviewItems: sampleReviews,
  score: 9.5,
  scoreLabel: "excellent",
  rankPct: 5,
  weightedRating: 4.72,
  completeness: 1,
  rating: 4.8,
  reviews: 412,
  distribution: [341, 44, 11, 5, 11],
  closesAt: "17:30",
  mentions: [
    { id: "friendly-staff", count: 64 },
    { id: "painless", count: 38 },
    { id: "explains", count: 27 },
    { id: "short-wait", count: 19 },
    { id: "children", count: 15 },
    { id: "modern-equipment", count: 11 },
    { id: "clear-costs", count: 3 },
  ],
  acceptingNew: true,
  languages: ["nl", "en", "tr"],
  insurers: ["Zilveren Kruis", "CZ", "VGZ", "Menzis", "DSW"],
  emergency: { en: "Same-day slots for pain", nl: "Dezelfde dag terecht bij pijn" },
  infoUpdated: "2026-11-01",
  hours: weekdayHours,
  access: { entrance: "yes", restroom: "yes", parking: "no", hearingLoop: "unknown" },
  parking: {
    en: "Paid street parking, parking garage nearby, bicycle parking, drop-off at the door.",
    nl: "Betaald parkeren op straat, parkeergarage in de buurt, fietsenstalling, uitstappen voor de deur.",
  },
  transport: {
    en: "Tram 3, 12 and 25, stop Ferdinand Bolstraat (2 min walk).",
    nl: "Tram 3, 12 en 25, halte Ferdinand Bolstraat (2 min lopen).",
  },
  lastUpdated: "2026-12-03",
  photoCount: 12,
  tints: ["green", "blue", "green", "sand", "green"],
};

/** Placeholder detail for results without hand-written data. */
function fromSummary(r: SearchResult): ClinicDetail {
  const total = r.reviews;
  return {
    ...dePijp,
    slug: r.slug,
    name: r.name,
    careType: r.careType,
    services: [r.careType],
    verified: false,
    mentions: reviewTagsByCareType[r.careType]
      .slice(0, 6)
      .map((id, i) => ({ id, count: Math.max(Math.round(total * (0.15 - i * 0.02)), 2) })),
    neighbourhood: r.area.replace(/^Amsterdam-/, ""),
    phone: r.phone,
    phoneDisplay: `020 ${r.phone.slice(-7, -4)} ${r.phone.slice(-4)}`,
    score: r.score,
    scoreLabel: r.score >= 9.3 ? "excellent" : r.score >= 9 ? "veryGood" : "good",
    rankPct: r.score >= 9.3 ? 5 : 15,
    weightedRating: Math.round((r.rating - 0.08) * 100) / 100,
    completeness: 0.8,
    rating: r.rating,
    reviews: total,
    distribution: [
      Math.round(total * 0.8),
      Math.round(total * 0.12),
      Math.round(total * 0.03),
      Math.round(total * 0.02),
      Math.round(total * 0.03),
    ],
    closesAt: r.closesAt,
    acceptingNew: r.tags.includes("newPatients"),
    bookingUrl: null,
    tints: [r.tint, "blue", "green", "sand", r.tint],
  };
}

export const clinicSlugs = searchResults.map((r) => r.slug);

export function getClinicDetail(slug: string): ClinicDetail | null {
  if (slug === dePijp.slug) return dePijp;
  const summary = searchResults.find((r) => r.slug === slug);
  return summary ? fromSummary(summary) : null;
}

export function getNearbyClinics(slug: string, limit = 3): SearchResult[] {
  return searchResults.filter((r) => r.slug !== slug).slice(0, limit);
}

export const clinicCity = searchMeta.city;
