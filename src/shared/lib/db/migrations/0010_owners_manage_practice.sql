-- The team, the treatments offered and NHS charges are the owner's to change.
-- Every member still reads them: the schedule and booking forms need them.
DROP POLICY staff_member_access ON public.staff;--> statement-breakpoint
DROP POLICY services_member_access ON public.services;--> statement-breakpoint
CREATE POLICY staff_member_read ON public.staff FOR SELECT TO authenticated
  USING (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY staff_owner_write ON public.staff FOR ALL TO authenticated
  USING (public.is_owner(workspace_id)) WITH CHECK (public.is_owner(workspace_id));--> statement-breakpoint
CREATE POLICY services_member_read ON public.services FOR SELECT TO authenticated
  USING (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY services_owner_write ON public.services FOR ALL TO authenticated
  USING (public.is_owner(workspace_id)) WITH CHECK (public.is_owner(workspace_id));--> statement-breakpoint
GRANT UPDATE (nhs_charges) ON public.workspaces TO authenticated;
