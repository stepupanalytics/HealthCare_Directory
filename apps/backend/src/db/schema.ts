import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  customType,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

const id = () =>
  bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity();
const ref = (name: string) => bigint(name, { mode: "number" });
const timestamptz = (name: string) =>
  timestamp(name, { withTimezone: true, mode: "date" });
const createdAt = () => timestamptz("created_at").notNull().defaultNow();

const geographyPoint = customType<{ data: string; driverData: string }>({
  dataType() {
    return "geography(Point, 4326)";
  },
});

import type { Accessibility, OpeningHours } from "@healthcare/shared";
export type { Accessibility, OpeningHours };

export const superAdmins = pgTable("super_admins", {
  id: id(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  fullName: varchar("full_name", { length: 200 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamptz("last_login_at"),
  createdAt: createdAt(),
});

export const businessAdmins = pgTable("business_admins", {
  id: id(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  fullName: varchar("full_name", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  emailVerifiedAt: timestamptz("email_verified_at"),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamptz("last_login_at"),
  createdAt: createdAt(),
});

export const serviceTypes = pgTable("service_types", {
  id: id(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  nameNl: varchar("name_nl", { length: 150 }).notNull(),
  nameEn: varchar("name_en", { length: 150 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: createdAt(),
});

// One row per city. Drives the /tandarts/[city] pages.
export const cities = pgTable("cities", {
  id: id(),
  slug: varchar("slug", { length: 120 }).notNull().unique(), // "den-haag"
  name: varchar("name", { length: 120 }).notNull(), // "Den Haag"
  province: varchar("province", { length: 120 }), // "Zuid-Holland"; NULL until known
  countryCode: varchar("country_code", { length: 2 }).notNull().default("NL"),
  clinicCount: integer("clinic_count").notNull().default(0), // active clinics; refreshed after every import
  createdAt: createdAt(),
});

export const clinics = pgTable(
  "clinics",
  {
    id: id(),
    googlePlaceId: varchar("google_place_id", { length: 255 }).unique(), // matches the same clinic on every re-import
    slug: varchar("slug", { length: 200 }).notNull().unique(),
    name: varchar("name", { length: 255 }).notNull(),
    descriptionNl: text("description_nl"),
    descriptionEn: text("description_en"),
    email: varchar("email", { length: 255 }), // where inquiry emails are sent
    phone: varchar("phone", { length: 40 }),
    website: varchar("website", { length: 500 }),
    street: varchar("street", { length: 255 }), // street + house number: "Rossumplein 15"
    cityId: ref("city_id").notNull(),
    // Stored normalized: uppercase, no spaces ("1106 AX" -> "1106AX").
    // Normalize user input the same way before searching; add the space back for display.
    postalCode: varchar("postal_code", { length: 20 }),
    neighborhood: varchar("neighborhood", { length: 150 }), // "Amsterdam-West"; NULL when Google has none
    latitude: numeric("latitude", {
      precision: 9,
      scale: 6,
      mode: "number",
    }).notNull(),
    longitude: numeric("longitude", {
      precision: 9,
      scale: 6,
      mode: "number",
    }).notNull(),
    location: geographyPoint("location").generatedAlwaysAs(
      sql`ST_SetSRID(ST_MakePoint(longitude::float8, latitude::float8), 4326)::geography`,
    ),
    openingHours: jsonb("opening_hours").$type<OpeningHours>(), // parsed shape, see OpeningHours
    accessibility: jsonb("accessibility").$type<Accessibility>(), // NULL = no accessibility info at all
    coverImageUrl: varchar("cover_image_url", { length: 500 }),
    googleMapsUrl: varchar("google_maps_url", { length: 500 }),
    avgRating: numeric("avg_rating", {
      precision: 2,
      scale: 1,
      mode: "number",
    }), // from reviews on this platform, not Google
    reviewsCount: integer("reviews_count").notNull().default(0),
    status: varchar("status", {
      length: 20,
      enum: ["active", "hidden", "closed"],
    })
      .notNull()
      .default("active"),
    createdAt: createdAt(),
    updatedAt: timestamptz("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check(
      "clinics_status_check",
      sql`${t.status} IN ('active', 'hidden', 'closed')`,
    ),
    foreignKey({
      name: "fk_clinics_city",
      columns: [t.cityId],
      foreignColumns: [cities.id],
    }),
    index("idx_clinics_city").on(t.cityId, t.status),
    index("idx_clinics_postal_code").on(t.postalCode),
    index("idx_clinics_neighborhood").on(
      t.cityId,
      sql`lower(${t.neighborhood})`,
    ),
    index("idx_clinics_location").using("gist", t.location),
    index("idx_clinics_name_trgm").using("gin", t.name.op("gin_trgm_ops")),
  ],
);

export const clinicServiceTypes = pgTable(
  "clinic_service_types",
  {
    clinicId: ref("clinic_id").notNull(),
    serviceTypeId: ref("service_type_id").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.clinicId, t.serviceTypeId] }),
    foreignKey({
      name: "fk_cst_clinic",
      columns: [t.clinicId],
      foreignColumns: [clinics.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_cst_service_type",
      columns: [t.serviceTypeId],
      foreignColumns: [serviceTypes.id],
    }),
    index("idx_cst_service_type").on(t.serviceTypeId, t.clinicId),
  ],
);

// An approved claim lets that business admin manage the clinic.
export const clinicClaims = pgTable(
  "clinic_claims",
  {
    id: id(),
    clinicId: ref("clinic_id").notNull(),
    businessAdminId: ref("business_admin_id").notNull(),
    status: varchar("status", {
      length: 20,
      enum: ["pending", "approved", "rejected", "revoked"],
    })
      .notNull()
      .default("pending"),
    message: text("message"),
    reviewedBy: ref("reviewed_by"),
    reviewedAt: timestamptz("reviewed_at"),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "clinic_claims_status_check",
      sql`${t.status} IN ('pending', 'approved', 'rejected', 'revoked')`,
    ),
    foreignKey({
      name: "fk_claims_clinic",
      columns: [t.clinicId],
      foreignColumns: [clinics.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_claims_business_admin",
      columns: [t.businessAdminId],
      foreignColumns: [businessAdmins.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_claims_super_admin",
      columns: [t.reviewedBy],
      foreignColumns: [superAdmins.id],
    }),
    index("idx_claims_clinic").on(t.clinicId, t.status),
    // Only one approved owner claim per business admin per clinic
    uniqueIndex("uq_claims_approved")
      .on(t.clinicId, t.businessAdminId)
      .where(sql`status = 'approved'`),
  ],
);

// Permanent log of every time access to a clinic was given or taken away.
// Rows are only ever inserted, never updated or deleted.
export const clinicAccessHistory = pgTable(
  "clinic_access_history",
  {
    id: id(),
    clinicId: ref("clinic_id").notNull(),
    businessAdminId: ref("business_admin_id").notNull(),
    claimId: ref("claim_id"),
    action: varchar("action", {
      length: 20,
      enum: ["granted", "revoked"],
    }).notNull(),
    reason: text("reason"),
    performedBy: ref("performed_by").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "clinic_access_history_action_check",
      sql`${t.action} IN ('granted', 'revoked')`,
    ),
    foreignKey({
      name: "fk_access_clinic",
      columns: [t.clinicId],
      foreignColumns: [clinics.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_access_business_admin",
      columns: [t.businessAdminId],
      foreignColumns: [businessAdmins.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_access_claim",
      columns: [t.claimId],
      foreignColumns: [clinicClaims.id],
    }).onDelete("set null"),
    foreignKey({
      name: "fk_access_super_admin",
      columns: [t.performedBy],
      foreignColumns: [superAdmins.id],
    }),
    index("idx_access_history").on(t.clinicId, t.createdAt.desc()),
  ],
);

export const reviews = pgTable(
  "reviews",
  {
    id: id(),
    clinicId: ref("clinic_id").notNull(),
    reviewerName: varchar("reviewer_name", { length: 120 }).notNull(),
    reviewerEmail: varchar("reviewer_email", { length: 255 }).notNull(), // never shown; used to verify the review
    rating: smallint("rating").notNull(),
    comment: text("comment"),
    status: varchar("status", {
      length: 20,
      enum: ["pending", "published", "rejected"],
    })
      .notNull()
      .default("pending"),
    emailVerifiedAt: timestamptz("email_verified_at"),
    // Language the review was written in; reviews are shown untranslated.
    language: varchar("language", { length: 2, enum: ["nl", "en"] })
      .notNull()
      .default("nl"),
    helpfulCount: integer("helpful_count").notNull().default(0),
    clinicReply: text("clinic_reply"),
    clinicRepliedAt: timestamptz("clinic_replied_at"),
    createdAt: createdAt(),
  },
  (t) => [
    check("reviews_rating_check", sql`${t.rating} BETWEEN 1 AND 5`),
    check(
      "reviews_status_check",
      sql`${t.status} IN ('pending', 'published', 'rejected')`,
    ),
    check("reviews_language_check", sql`${t.language} IN ('nl', 'en')`),
    check("reviews_helpful_count_check", sql`${t.helpfulCount} >= 0`),
    foreignKey({
      name: "fk_reviews_clinic",
      columns: [t.clinicId],
      foreignColumns: [clinics.id],
    }).onDelete("cascade"),
    index("idx_reviews_clinic").on(t.clinicId, t.status, t.createdAt.desc()),
  ],
);

// "What stood out?" tags a reviewer can pick (e.g. "friendly-staff").
// Reference data: rows come from src/db/reference/review-tags.ts. Deactivate instead of deleting.
export const reviewTags = pgTable("review_tags", {
  id: id(),
  slug: varchar("slug", { length: 60 }).notNull().unique(),
  nameNl: varchar("name_nl", { length: 120 }).notNull(),
  nameEn: varchar("name_en", { length: 120 }).notNull(),
  sortOrder: smallint("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: createdAt(),
});

// Which tags are offered for which type of care ("painless" for dentists, not for maternity care).
export const reviewTagServiceTypes = pgTable(
  "review_tag_service_types",
  {
    tagId: ref("tag_id").notNull(),
    serviceTypeId: ref("service_type_id").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.tagId, t.serviceTypeId] }),
    foreignKey({
      name: "fk_rtst_tag",
      columns: [t.tagId],
      foreignColumns: [reviewTags.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_rtst_service_type",
      columns: [t.serviceTypeId],
      foreignColumns: [serviceTypes.id],
    }).onDelete("cascade"),
    index("idx_rtst_service_type").on(t.serviceTypeId, t.tagId),
  ],
);

// Tags picked on a review. "Clients mention" counts = selections on published reviews.
// The API enforces max 3 per review and that each tag fits one of the clinic's service types.
export const reviewTagSelections = pgTable(
  "review_tag_selections",
  {
    reviewId: ref("review_id").notNull(),
    tagId: ref("tag_id").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.reviewId, t.tagId] }),
    foreignKey({
      name: "fk_rts_review",
      columns: [t.reviewId],
      foreignColumns: [reviews.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_rts_tag",
      columns: [t.tagId],
      foreignColumns: [reviewTags.id],
    }),
    index("idx_rts_tag").on(t.tagId, t.reviewId),
  ],
);

// Ranking criteria not decided yet; the breakdown goes in score_details.
export const clinicRankings = pgTable(
  "clinic_rankings",
  {
    clinicId: ref("clinic_id").primaryKey(),
    score: numeric("score", { precision: 6, scale: 2, mode: "number" })
      .notNull()
      .default(0),
    scoreDetails: jsonb("score_details").$type<Record<string, unknown>>(),
    calculatedAt: timestamptz("calculated_at").notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      name: "fk_rankings_clinic",
      columns: [t.clinicId],
      foreignColumns: [clinics.id],
    }).onDelete("cascade"),
    index("idx_rankings_cursor").on(t.score.desc(), t.clinicId.desc()),
  ],
);

export const dataImports = pgTable(
  "data_imports",
  {
    id: id(),
    startedBy: ref("started_by"), // super admin who ran it (NULL = automatic)
    source: varchar("source", { length: 40 })
      .notNull()
      .default("apify_google_maps"),
    sourceReference: varchar("source_reference", { length: 255 }),
    serviceTypeId: ref("service_type_id"),
    city: varchar("city", { length: 120 }),
    status: varchar("status", {
      length: 20,
      enum: ["running", "completed", "failed"],
    })
      .notNull()
      .default("running"),
    totalRecords: integer("total_records").notNull().default(0),
    createdCount: integer("created_count").notNull().default(0),
    updatedCount: integer("updated_count").notNull().default(0),
    skippedCount: integer("skipped_count").notNull().default(0),
    failedCount: integer("failed_count").notNull().default(0),
    startedAt: timestamptz("started_at").notNull().defaultNow(),
    finishedAt: timestamptz("finished_at"),
  },
  (t) => [
    check(
      "data_imports_status_check",
      sql`${t.status} IN ('running', 'completed', 'failed')`,
    ),
    foreignKey({
      name: "fk_imports_super_admin",
      columns: [t.startedBy],
      foreignColumns: [superAdmins.id],
    }),
    foreignKey({
      name: "fk_imports_service_type",
      columns: [t.serviceTypeId],
      foreignColumns: [serviceTypes.id],
    }),
  ],
);

export const importedRecords = pgTable(
  "imported_records",
  {
    id: id(),
    importId: ref("import_id").notNull(),
    clinicId: ref("clinic_id"),
    googlePlaceId: varchar("google_place_id", { length: 255 }),
    rawData: jsonb("raw_data").$type<unknown>().notNull(),
    result: varchar("result", {
      length: 20,
      enum: ["created", "updated", "skipped", "failed"],
    }).notNull(),
    errorMessage: text("error_message"),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "imported_records_result_check",
      sql`${t.result} IN ('created', 'updated', 'skipped', 'failed')`,
    ),
    foreignKey({
      name: "fk_records_import",
      columns: [t.importId],
      foreignColumns: [dataImports.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_records_clinic",
      columns: [t.clinicId],
      foreignColumns: [clinics.id],
    }).onDelete("set null"),
    index("idx_records_import").on(t.importId),
  ],
);

export const inquiries = pgTable(
  "inquiries",
  {
    id: id(),
    clinicId: ref("clinic_id").notNull(),
    serviceTypeId: ref("service_type_id"),
    patientName: varchar("patient_name", { length: 200 }).notNull(),
    patientEmail: varchar("patient_email", { length: 255 }).notNull(),
    patientPhone: varchar("patient_phone", { length: 40 }),
    message: text("message").notNull(),
    consentAt: timestamptz("consent_at").notNull(), // patient agreed to share details (GDPR)
    emailStatus: varchar("email_status", {
      length: 20,
      enum: ["queued", "sent", "failed", "no_clinic_email"],
    })
      .notNull()
      .default("queued"),
    emailSentAt: timestamptz("email_sent_at"),
    emailError: text("email_error"),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "inquiries_email_status_check",
      sql`${t.emailStatus} IN ('queued', 'sent', 'failed', 'no_clinic_email')`,
    ),
    foreignKey({
      name: "fk_inquiries_clinic",
      columns: [t.clinicId],
      foreignColumns: [clinics.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_inquiries_service_type",
      columns: [t.serviceTypeId],
      foreignColumns: [serviceTypes.id],
    }),
    index("idx_inquiries_clinic").on(t.clinicId, t.createdAt.desc()),
  ],
);
