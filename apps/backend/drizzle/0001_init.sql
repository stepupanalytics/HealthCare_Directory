CREATE TABLE "business_admins" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "business_admins_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"full_name" varchar(200) NOT NULL,
	"phone" varchar(40),
	"email_verified_at" timestamp with time zone,
	"is_active" boolean DEFAULT true NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "business_admins_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "clinic_access_history" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "clinic_access_history_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"clinic_id" bigint NOT NULL,
	"business_admin_id" bigint NOT NULL,
	"claim_id" bigint,
	"action" varchar(20) NOT NULL,
	"reason" text,
	"performed_by" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "clinic_access_history_action_check" CHECK ("clinic_access_history"."action" IN ('granted', 'revoked'))
);
--> statement-breakpoint
CREATE TABLE "clinic_claims" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "clinic_claims_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"clinic_id" bigint NOT NULL,
	"business_admin_id" bigint NOT NULL,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"message" text,
	"reviewed_by" bigint,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "clinic_claims_status_check" CHECK ("clinic_claims"."status" IN ('pending', 'approved', 'rejected', 'revoked'))
);
--> statement-breakpoint
CREATE TABLE "clinic_rankings" (
	"clinic_id" bigint PRIMARY KEY NOT NULL,
	"score" numeric(6, 2) DEFAULT 0 NOT NULL,
	"score_details" jsonb,
	"calculated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "clinic_service_types" (
	"clinic_id" bigint NOT NULL,
	"service_type_id" bigint NOT NULL,
	CONSTRAINT "clinic_service_types_clinic_id_service_type_id_pk" PRIMARY KEY("clinic_id","service_type_id")
);
--> statement-breakpoint
CREATE TABLE "clinics" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "clinics_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"google_place_id" varchar(255),
	"slug" varchar(200) NOT NULL,
	"name" varchar(255) NOT NULL,
	"description_nl" text,
	"description_en" text,
	"email" varchar(255),
	"phone" varchar(40),
	"website" varchar(500),
	"address" varchar(500),
	"city" varchar(120) NOT NULL,
	"postal_code" varchar(20),
	"latitude" numeric(9, 6) NOT NULL,
	"longitude" numeric(9, 6) NOT NULL,
	"location" geography(Point, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(longitude::float8, latitude::float8), 4326)::geography) STORED,
	"opening_hours" jsonb,
	"cover_image_url" varchar(500),
	"google_maps_url" varchar(500),
	"avg_rating" numeric(2, 1),
	"reviews_count" integer DEFAULT 0 NOT NULL,
	"status" varchar(20) DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "clinics_google_place_id_unique" UNIQUE("google_place_id"),
	CONSTRAINT "clinics_slug_unique" UNIQUE("slug"),
	CONSTRAINT "clinics_status_check" CHECK ("clinics"."status" IN ('active', 'hidden', 'closed'))
);
--> statement-breakpoint
CREATE TABLE "data_imports" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "data_imports_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"started_by" bigint,
	"source" varchar(40) DEFAULT 'apify_google_maps' NOT NULL,
	"source_reference" varchar(255),
	"service_type_id" bigint,
	"city" varchar(120),
	"status" varchar(20) DEFAULT 'running' NOT NULL,
	"total_records" integer DEFAULT 0 NOT NULL,
	"created_count" integer DEFAULT 0 NOT NULL,
	"updated_count" integer DEFAULT 0 NOT NULL,
	"skipped_count" integer DEFAULT 0 NOT NULL,
	"failed_count" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "data_imports_status_check" CHECK ("data_imports"."status" IN ('running', 'completed', 'failed'))
);
--> statement-breakpoint
CREATE TABLE "imported_records" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "imported_records_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"import_id" bigint NOT NULL,
	"clinic_id" bigint,
	"google_place_id" varchar(255),
	"raw_data" jsonb NOT NULL,
	"result" varchar(20) NOT NULL,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "imported_records_result_check" CHECK ("imported_records"."result" IN ('created', 'updated', 'skipped', 'failed'))
);
--> statement-breakpoint
CREATE TABLE "inquiries" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "inquiries_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"clinic_id" bigint NOT NULL,
	"service_type_id" bigint,
	"patient_name" varchar(200) NOT NULL,
	"patient_email" varchar(255) NOT NULL,
	"patient_phone" varchar(40),
	"message" text NOT NULL,
	"consent_at" timestamp with time zone NOT NULL,
	"email_status" varchar(20) DEFAULT 'queued' NOT NULL,
	"email_sent_at" timestamp with time zone,
	"email_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inquiries_email_status_check" CHECK ("inquiries"."email_status" IN ('queued', 'sent', 'failed', 'no_clinic_email'))
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "reviews_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"clinic_id" bigint NOT NULL,
	"reviewer_name" varchar(120) NOT NULL,
	"reviewer_email" varchar(255) NOT NULL,
	"rating" smallint NOT NULL,
	"comment" text,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"email_verified_at" timestamp with time zone,
	"clinic_reply" text,
	"clinic_replied_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_rating_check" CHECK ("reviews"."rating" BETWEEN 1 AND 5),
	CONSTRAINT "reviews_status_check" CHECK ("reviews"."status" IN ('pending', 'published', 'rejected'))
);
--> statement-breakpoint
CREATE TABLE "service_types" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "service_types_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"slug" varchar(100) NOT NULL,
	"name_nl" varchar(150) NOT NULL,
	"name_en" varchar(150) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "service_types_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "super_admins" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "super_admins_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"full_name" varchar(200) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "super_admins_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "clinic_access_history" ADD CONSTRAINT "fk_access_clinic" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_access_history" ADD CONSTRAINT "fk_access_business_admin" FOREIGN KEY ("business_admin_id") REFERENCES "public"."business_admins"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_access_history" ADD CONSTRAINT "fk_access_claim" FOREIGN KEY ("claim_id") REFERENCES "public"."clinic_claims"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_access_history" ADD CONSTRAINT "fk_access_super_admin" FOREIGN KEY ("performed_by") REFERENCES "public"."super_admins"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_claims" ADD CONSTRAINT "fk_claims_clinic" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_claims" ADD CONSTRAINT "fk_claims_business_admin" FOREIGN KEY ("business_admin_id") REFERENCES "public"."business_admins"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_claims" ADD CONSTRAINT "fk_claims_super_admin" FOREIGN KEY ("reviewed_by") REFERENCES "public"."super_admins"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_rankings" ADD CONSTRAINT "fk_rankings_clinic" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_service_types" ADD CONSTRAINT "fk_cst_clinic" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_service_types" ADD CONSTRAINT "fk_cst_service_type" FOREIGN KEY ("service_type_id") REFERENCES "public"."service_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_imports" ADD CONSTRAINT "fk_imports_super_admin" FOREIGN KEY ("started_by") REFERENCES "public"."super_admins"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_imports" ADD CONSTRAINT "fk_imports_service_type" FOREIGN KEY ("service_type_id") REFERENCES "public"."service_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "imported_records" ADD CONSTRAINT "fk_records_import" FOREIGN KEY ("import_id") REFERENCES "public"."data_imports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "imported_records" ADD CONSTRAINT "fk_records_clinic" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inquiries" ADD CONSTRAINT "fk_inquiries_clinic" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inquiries" ADD CONSTRAINT "fk_inquiries_service_type" FOREIGN KEY ("service_type_id") REFERENCES "public"."service_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "fk_reviews_clinic" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_access_history" ON "clinic_access_history" USING btree ("clinic_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "idx_claims_clinic" ON "clinic_claims" USING btree ("clinic_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_claims_approved" ON "clinic_claims" USING btree ("clinic_id","business_admin_id") WHERE status = 'approved';--> statement-breakpoint
CREATE INDEX "idx_rankings_cursor" ON "clinic_rankings" USING btree ("score" DESC NULLS LAST,"clinic_id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "idx_cst_service_type" ON "clinic_service_types" USING btree ("service_type_id","clinic_id");--> statement-breakpoint
CREATE INDEX "idx_clinics_city" ON "clinics" USING btree (lower("city"),"status");--> statement-breakpoint
CREATE INDEX "idx_clinics_postal_code" ON "clinics" USING btree ("postal_code");--> statement-breakpoint
CREATE INDEX "idx_clinics_location" ON "clinics" USING gist ("location");--> statement-breakpoint
CREATE INDEX "idx_clinics_name_trgm" ON "clinics" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_records_import" ON "imported_records" USING btree ("import_id");--> statement-breakpoint
CREATE INDEX "idx_inquiries_clinic" ON "inquiries" USING btree ("clinic_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "idx_reviews_clinic" ON "reviews" USING btree ("clinic_id","status","created_at" DESC NULLS LAST);