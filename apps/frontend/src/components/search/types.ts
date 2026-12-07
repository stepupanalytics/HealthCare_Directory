import type { ClinicTint } from "@/data/home";

/** Display-ready result: every string is already localized on the server. */
export type ResultItem = {
  slug: string;
  name: string;
  href: string;
  telHref: string;
  careType: string;
  location: string;
  score: string;
  scoreLabel: string;
  rating: string;
  reviews: string;
  openLabel: string;
  isOpenNow: boolean;
  tags: string[];
  tint: ClinicTint;
  pin: { x: number; y: number };
  callLabel: string;
  saveLabel: string;
  pinLabel: string;
};

export type ResultsLabels = {
  call: string;
  profile: string;
  compare: string;
  score: string;
  photo: string;
  compareHref: string;
  map: { label: string; zoomIn: string; zoomOut: string; attribution: string };
  compareBar: { selected: string; compare: string; clear: string };
};

export type Option = { value: string; label: string };

export type FilterLabels = {
  label: string;
  toggles: Option[];
  ratingAny: string;
  ratings: Option[];
  distanceAny: string;
  distances: Option[];
  all: string;
  clear: string;
};
