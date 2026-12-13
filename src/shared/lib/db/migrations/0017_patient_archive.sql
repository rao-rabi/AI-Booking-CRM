ALTER TABLE "customers" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
-- Archiving is logged by the database, like every other change to a patient's record:
-- members may only add views to the log themselves.
CREATE FUNCTION public.log_patient_archive() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
  AS $$
    BEGIN
      INSERT INTO public.record_access_log (workspace_id, customer_id, user_id, action, record)
      VALUES (NEW.workspace_id, NEW.id, (SELECT auth.uid()), 'update', 'archive_status');
      RETURN NULL;
    END;
  $$;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.log_patient_archive() FROM PUBLIC, anon, authenticated;--> statement-breakpoint
CREATE TRIGGER customers_archive_logged AFTER UPDATE OF archived_at ON public.customers
  FOR EACH ROW WHEN (OLD.archived_at IS DISTINCT FROM NEW.archived_at)
  EXECUTE FUNCTION public.log_patient_archive();
