ALTER TABLE "workspaces" ADD COLUMN "address_line1" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "address_line2" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "town" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "postcode" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "email" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "website" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "booking_enabled" boolean DEFAULT true NOT NULL;--> statement-breakpoint
-- Owners edit their practice's details and hours in Settings (workspaces_owner_update
-- already limits updates to owners); every other column stays read-only to the app.
GRANT UPDATE (name, opening_hours, slug, booking_enabled, address_line1, address_line2, town, postcode, phone, email, website) ON public.workspaces TO authenticated;
