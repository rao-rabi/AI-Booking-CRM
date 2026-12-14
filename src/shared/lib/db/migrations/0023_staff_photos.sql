CREATE TABLE "staff_photos" (
	"staff_id" uuid PRIMARY KEY NOT NULL,
	"workspace_id" uuid NOT NULL,
	"content_type" text NOT NULL,
	"bytes" "bytea" NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "staff_photos_type" CHECK ("staff_photos"."content_type" in ('image/jpeg', 'image/png', 'image/webp')),
	CONSTRAINT "staff_photos_size" CHECK (octet_length("staff_photos"."bytes") <= 307200)
);
--> statement-breakpoint
ALTER TABLE "staff_photos" ADD CONSTRAINT "staff_photos_workspace_id_staff_id_staff_workspace_id_id_fk" FOREIGN KEY ("workspace_id","staff_id") REFERENCES "public"."staff"("workspace_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Every member sees the team's photos; only the owner changes them. The public booking
-- page reads them through the server, never with a visitor's session.
ALTER TABLE public.staff_photos ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY staff_photos_member_read ON public.staff_photos FOR SELECT TO authenticated
  USING (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY staff_photos_owner_write ON public.staff_photos FOR ALL TO authenticated
  USING (public.is_owner(workspace_id)) WITH CHECK (public.is_owner(workspace_id));
