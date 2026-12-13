ALTER TABLE "members" ADD COLUMN "display_name" text;--> statement-breakpoint
ALTER TABLE "members" ADD COLUMN "job_title" text;--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_display_name_length" CHECK (char_length("display_name") <= 80);--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_job_title_length" CHECK (char_length("job_title") <= 80);--> statement-breakpoint
-- Everyone edits their own name and job title, and nothing else: not their role, not anyone else's row.
GRANT UPDATE (display_name, job_title) ON public.members TO authenticated;--> statement-breakpoint
CREATE POLICY members_update_own_profile ON public.members FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
