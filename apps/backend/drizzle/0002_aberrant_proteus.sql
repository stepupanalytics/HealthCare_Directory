ALTER TABLE "clinics" ADD COLUMN "neighborhood" varchar(150);--> statement-breakpoint
ALTER TABLE "clinics" ADD COLUMN "accessibility" jsonb;--> statement-breakpoint
CREATE INDEX "idx_clinics_neighborhood" ON "clinics" USING btree (lower("city"),lower("neighborhood"));