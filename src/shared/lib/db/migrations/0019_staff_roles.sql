-- Renamed rather than recreated: existing staff keep their access, and the owner
-- policies that read this column stay valid.
ALTER TYPE "public"."member_role" RENAME VALUE 'staff' TO 'clinician';--> statement-breakpoint
ALTER TYPE "public"."member_role" ADD VALUE 'nurse';--> statement-breakpoint
ALTER TYPE "public"."member_role" ADD VALUE 'receptionist';--> statement-breakpoint

-- Clinical records (UK GDPR special category) are for the clinical team only.
-- Compared as text: a new enum value can't be used in the transaction that adds it.
CREATE FUNCTION public.has_clinical_access(target_workspace uuid) RETURNS boolean
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
  AS $$
    SELECT EXISTS (
      SELECT 1 FROM public.members
      WHERE workspace_id = target_workspace AND user_id = (SELECT auth.uid())
        AND role::text IN ('owner', 'clinician', 'nurse')
    );
  $$;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.has_clinical_access(uuid) FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.has_clinical_access(uuid) TO authenticated;--> statement-breakpoint

DROP POLICY medical_profiles_member_access ON public.medical_profiles;--> statement-breakpoint
CREATE POLICY medical_profiles_clinical_access ON public.medical_profiles FOR ALL TO authenticated
  USING (public.has_clinical_access(workspace_id)) WITH CHECK (public.has_clinical_access(workspace_id));--> statement-breakpoint
DROP POLICY tooth_chart_member_access ON public.tooth_chart_entries;--> statement-breakpoint
CREATE POLICY tooth_chart_clinical_access ON public.tooth_chart_entries FOR ALL TO authenticated
  USING (public.has_clinical_access(workspace_id)) WITH CHECK (public.has_clinical_access(workspace_id));--> statement-breakpoint
DROP POLICY treatment_records_member_access ON public.treatment_records;--> statement-breakpoint
CREATE POLICY treatment_records_clinical_access ON public.treatment_records FOR ALL TO authenticated
  USING (public.has_clinical_access(workspace_id)) WITH CHECK (public.has_clinical_access(workspace_id));--> statement-breakpoint

-- Reception greets and books patients, so they see allergy alerts but can't change them.
DROP POLICY allergies_member_access ON public.allergies;--> statement-breakpoint
CREATE POLICY allergies_member_read ON public.allergies FOR SELECT TO authenticated
  USING (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY allergies_clinical_insert ON public.allergies FOR INSERT TO authenticated
  WITH CHECK (public.has_clinical_access(workspace_id));--> statement-breakpoint
CREATE POLICY allergies_clinical_update ON public.allergies FOR UPDATE TO authenticated
  USING (public.has_clinical_access(workspace_id)) WITH CHECK (public.has_clinical_access(workspace_id));--> statement-breakpoint
CREATE POLICY allergies_clinical_delete ON public.allergies FOR DELETE TO authenticated
  USING (public.has_clinical_access(workspace_id));
