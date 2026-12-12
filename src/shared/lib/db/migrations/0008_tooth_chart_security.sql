-- The tooth chart and treatment notes are medical records: practice-only, and every
-- change is logged by the same trigger as the rest of the record (migration 0006).
ALTER TABLE public.tooth_chart_entries ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.treatment_records ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY tooth_chart_member_access ON public.tooth_chart_entries FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY treatment_records_member_access ON public.treatment_records FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE TRIGGER tooth_chart_logged AFTER INSERT OR UPDATE OR DELETE ON public.tooth_chart_entries
  FOR EACH ROW EXECUTE FUNCTION public.log_record_change();--> statement-breakpoint
CREATE TRIGGER treatment_records_logged AFTER INSERT OR UPDATE OR DELETE ON public.treatment_records
  FOR EACH ROW EXECUTE FUNCTION public.log_record_change();
