CREATE TABLE "cities" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "cities_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"slug" varchar(120) NOT NULL,
	"name" varchar(120) NOT NULL,
	"province" varchar(120),
	"country_code" varchar(2) DEFAULT 'NL' NOT NULL,
	"clinic_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cities_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "clinics" ADD COLUMN "street" varchar(255);--> statement-breakpoint
ALTER TABLE "clinics" ADD COLUMN "city_id" bigint;--> statement-breakpoint
-- Backfill: one city row per distinct clinics.city. Slug follows slugify() in src/utils/slug.ts
-- (accented letters are not stripped here; none of the current cities have any).
INSERT INTO "cities" ("slug", "name")
SELECT DISTINCT ON (s.slug) s.slug, s.name
FROM (
  SELECT trim(both '-' from regexp_replace(lower(replace(trim("city"), '&', ' en ')), '[^a-z0-9]+', '-', 'g')) AS slug,
         trim("city") AS name
  FROM "clinics"
) s
ORDER BY s.slug, s.name
ON CONFLICT ("slug") DO NOTHING;--> statement-breakpoint
UPDATE "clinics" c
SET "city_id" = ci."id"
FROM "cities" ci
WHERE ci."slug" = trim(both '-' from regexp_replace(lower(replace(trim(c."city"), '&', ' en ')), '[^a-z0-9]+', '-', 'g'));--> statement-breakpoint
-- Backfill street from Apify's own "street" field in the stored raw import.
UPDATE "clinics" c
SET "street" = NULLIF(trim(ir."raw_data"->>'street'), '')
FROM "imported_records" ir
WHERE ir."clinic_id" = c."id" AND ir."result" = 'created';--> statement-breakpoint
-- Fallback for rows without raw data: the part of the full address before the first comma.
UPDATE "clinics"
SET "street" = NULLIF(trim(split_part("address", ',', 1)), '')
WHERE "street" IS NULL AND "address" IS NOT NULL;--> statement-breakpoint
UPDATE "cities" ci
SET "clinic_count" = (SELECT count(*) FROM "clinics" c WHERE c."city_id" = ci."id" AND c."status" = 'active');
