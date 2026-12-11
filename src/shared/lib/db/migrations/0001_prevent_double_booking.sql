-- One staff member cannot have two live bookings at overlapping times.
-- Ranges are half-open, so back-to-back bookings (10:00-10:30, 10:30-11:00) are allowed.
-- btree_gist lets the constraint compare staff_id with = inside a GiST index.
CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA extensions;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_no_overlap" EXCLUDE USING gist (
	"staff_id" WITH =,
	tstzrange("starts_at", "ends_at", '[)') WITH &&
) WHERE ("status" <> 'cancelled');
