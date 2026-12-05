DROP INDEX "idx_clinics_city";--> statement-breakpoint
DROP INDEX "idx_clinics_neighborhood";--> statement-breakpoint
ALTER TABLE "clinics" ALTER COLUMN "city_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "clinics" ADD CONSTRAINT "fk_clinics_city" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_clinics_city" ON "clinics" USING btree ("city_id","status");--> statement-breakpoint
CREATE INDEX "idx_clinics_neighborhood" ON "clinics" USING btree ("city_id",lower("neighborhood"));--> statement-breakpoint
ALTER TABLE "clinics" DROP COLUMN "address";--> statement-breakpoint
ALTER TABLE "clinics" DROP COLUMN "city";