import type { CareTypeId, ClinicTag, ClinicTint } from "./home";

export type SearchResult = {
  slug: string;
  name: string;
  area: string;
  careType: CareTypeId;
  distanceKm: number;
  score: number;
  rating: number;
  reviews: number;
  closesAt: string | null;
  tags: ClinicTag[];
  tint: ClinicTint;
  phone: string;
  /** Pin position on the map preview, in percent of its width/height. */
  pin: { x: number; y: number };
};

export const searchMeta = {
  city: "Amsterdam",
  total: 48,
  pageSize: 6,
  currentPage: 1,
};

export const ratingOptions = ["4.5", "4.0", "3.5"] as const;
export const distanceOptions = ["1", "3", "5", "10"] as const;
export const sortOptions = ["best", "score", "distance", "reviews"] as const;
export type SortOption = (typeof sortOptions)[number];

export const searchResults: SearchResult[] = [
  {
    slug: "tandartspraktijk-de-pijp",
    name: "Tandartspraktijk De Pijp",
    area: "Amsterdam-Zuid",
    careType: "dentist",
    distanceKm: 0.8,
    score: 9.5,
    rating: 4.8,
    reviews: 412,
    closesAt: "17:30",
    tags: ["newPatients", "wheelchair"],
    tint: "green",
    phone: "+31201234567",
    pin: { x: 38, y: 42 },
  },
  {
    slug: "kraamzorg-amstel",
    name: "Kraamzorg Amstel",
    area: "Amsterdam-Oost",
    careType: "maternity-care",
    distanceKm: 1.4,
    score: 9.4,
    rating: 4.9,
    reviews: 236,
    closesAt: null,
    tags: ["homeVisits", "english"],
    tint: "sand",
    phone: "+31201234568",
    pin: { x: 72, y: 30 },
  },
  {
    slug: "mondzorg-oost",
    name: "Mondzorg Oost",
    area: "Amsterdam-Oost",
    careType: "dentist",
    distanceKm: 2.1,
    score: 9.3,
    rating: 4.7,
    reviews: 268,
    closesAt: "20:00",
    tags: ["evening", "english"],
    tint: "blue",
    phone: "+31201234569",
    pin: { x: 64, y: 18 },
  },
  {
    slug: "fysio-westerpark",
    name: "Fysiotherapie Westerpark",
    area: "Amsterdam-West",
    careType: "physiotherapist",
    distanceKm: 3.4,
    score: 9.2,
    rating: 4.7,
    reviews: 189,
    closesAt: "20:00",
    tags: ["evening", "saturday"],
    tint: "green",
    phone: "+31201234570",
    pin: { x: 18, y: 58 },
  },
  {
    slug: "huisartsen-zuidas",
    name: "Huisartsen Zuidas",
    area: "Zuidas",
    careType: "general-practitioner",
    distanceKm: 3.9,
    score: 9.1,
    rating: 4.6,
    reviews: 331,
    closesAt: "18:00",
    tags: ["newPatients", "wheelchair"],
    tint: "blue",
    phone: "+31201234571",
    pin: { x: 46, y: 74 },
  },
  {
    slug: "verloskundigen-jordaan",
    name: "Verloskundigen Jordaan",
    area: "Amsterdam-Centrum",
    careType: "midwife",
    distanceKm: 1.6,
    score: 8.8,
    rating: 4.5,
    reviews: 89,
    closesAt: "17:00",
    tags: ["children", "english"],
    tint: "sand",
    phone: "+31201234572",
    pin: { x: 30, y: 26 },
  },
];
