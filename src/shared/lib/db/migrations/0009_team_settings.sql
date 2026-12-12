CREATE TYPE "public"."clinician_role" AS ENUM('dentist', 'hygienist', 'therapist');--> statement-breakpoint
ALTER TABLE "staff" ADD COLUMN "role" "clinician_role" DEFAULT 'dentist' NOT NULL;--> statement-breakpoint
ALTER TABLE "staff" ADD COLUMN "gdc_number" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "nhs_charges" jsonb;--> statement-breakpoint
ALTER TABLE "staff" ADD CONSTRAINT "staff_gdc_number_digits" CHECK ("staff"."gdc_number" ~ '^[0-9]{3,7}$');