export const careTypeIds = [
  "dentist",
  "maternity-care",
  "general-practitioner",
  "physiotherapist",
  "midwife",
  "orthodontist",
  "dental-hygienist",
  "psychologist",
] as const;
export type CareTypeId = (typeof careTypeIds)[number];

/** Shown first in the search form's "Type of care" select. */
export const searchCareTypes: CareTypeId[] = [
  "dentist",
  "maternity-care",
  "general-practitioner",
  "physiotherapist",
  "midwife",
];

export const filterIds = ["openNow", "saturday", "evening", "newPatients"] as const;
export type FilterId = (typeof filterIds)[number];

export const filterQuery: Record<FilterId, string> = {
  openNow: "open=now",
  saturday: "open=saturday",
  evening: "open=evening",
  newPatients: "newPatients=1",
};

export type City = { slug: string; name: string; province: string };

export const cities: City[] = [
  { slug: "amsterdam", name: "Amsterdam", province: "Noord-Holland" },
  { slug: "rotterdam", name: "Rotterdam", province: "Zuid-Holland" },
  { slug: "den-haag", name: "Den Haag", province: "Zuid-Holland" },
  { slug: "utrecht", name: "Utrecht", province: "Utrecht" },
  { slug: "eindhoven", name: "Eindhoven", province: "Noord-Brabant" },
];

export type ClinicTint = "green" | "blue" | "sand";
export type ClinicTag =
  | "newPatients"
  | "evening"
  | "children"
  | "homeVisits"
  | "wheelchair"
  | "saturday"
  | "english";

export type ClinicSummary = {
  slug: string;
  name: string;
  area: string;
  careType: CareTypeId;
  score: string;
  rating: string;
  reviews: number;
  /** Closing time today, or null when the practice works by appointment / 24/7. */
  closesAt: string | null;
  tag: ClinicTag;
  tint: ClinicTint;
};

export const topClinics: ClinicSummary[] = [
  {
    slug: "tandartspraktijk-de-pijp",
    name: "Tandartspraktijk De Pijp",
    area: "Amsterdam-Zuid",
    careType: "dentist",
    score: "9.5",
    rating: "4.8",
    reviews: 412,
    closesAt: "17:30",
    tag: "newPatients",
    tint: "green",
  },
  {
    slug: "kraamzorg-amstel",
    name: "Kraamzorg Amstel",
    area: "Amsterdam-Oost",
    careType: "maternity-care",
    score: "9.4",
    rating: "4.9",
    reviews: 236,
    closesAt: null,
    tag: "homeVisits",
    tint: "sand",
  },
  {
    slug: "fysio-westerpark",
    name: "Fysiotherapie Westerpark",
    area: "Amsterdam-West",
    careType: "physiotherapist",
    score: "9.2",
    rating: "4.7",
    reviews: 189,
    closesAt: "20:00",
    tag: "evening",
    tint: "blue",
  },
];
