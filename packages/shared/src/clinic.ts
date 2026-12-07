export type OpeningHours = {
  day: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  ranges: [open: string, close: string][];
}[];

export type Accessibility = {
  entrance: boolean | null;
  parking: boolean | null;
  restroom: boolean | null;
  seating: boolean | null;
  hearingLoop: boolean | null;
};

export interface ClinicService {
  slug: string;
  nameNl: string;
  nameEn: string;
}

export interface GoogleRatingSummary {
  rating: number | null;
  reviewsCount: number;
  /** Counts per star, e.g. { oneStar: 3, ..., fiveStar: 120 }. Null when Google gave none. */
  distribution: Record<string, number> | null;
}

/** Response of GET /api/clinics/:slug */
export interface ClinicProfile {
  id: number;
  slug: string;
  name: string;
  status: "active" | "closed";
  description: { nl: string | null; en: string | null };
  phone: string | null;
  website: string | null;
  address: {
    street: string | null;
    postalCode: string | null;
    city: string;
    citySlug: string;
    neighborhood: string | null;
  };
  location: { lat: number; lng: number };
  openingHours: OpeningHours | null;
  accessibility: Accessibility | null;
  coverImageUrl: string | null;
  googleMapsUrl: string | null;
  services: ClinicService[];
  score: number | null;
  google: GoogleRatingSummary;
  isClaimed: boolean;
  updatedAt: string;
}
