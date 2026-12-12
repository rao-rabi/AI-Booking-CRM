-- Medical records: members of the practice only, every change logged here, every
-- read logged by the app, and the log itself can never be edited or deleted.
ALTER TABLE public.medical_profiles ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.allergies ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.record_access_log ENABLE ROW LEVEL SECURITY;--> statement-breakpoint

CREATE POLICY medical_profiles_member_access ON public.medical_profiles FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY allergies_member_access ON public.allergies FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint

-- Members read their practice's log and add their own views to it; nothing else.
CREATE POLICY record_access_log_select ON public.record_access_log FOR SELECT TO authenticated
  USING (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY record_access_log_insert ON public.record_access_log FOR INSERT TO authenticated
  WITH CHECK (public.is_member(workspace_id) AND user_id = (SELECT auth.uid()) AND action = 'view');--> statement-breakpoint
REVOKE UPDATE, DELETE ON public.record_access_log FROM authenticated;--> statement-breakpoint

-- SECURITY DEFINER: changes are logged even though members may only insert views.
CREATE FUNCTION public.log_record_change() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
  AS $$
    DECLARE
      changed record := COALESCE(NEW, OLD);
    BEGIN
      -- Deleting a whole practice cascades here; there is nothing left to log against.
      IF NOT EXISTS (SELECT 1 FROM public.workspaces WHERE id = changed.workspace_id) THEN
        RETURN NULL;
      END IF;
      INSERT INTO public.record_access_log (workspace_id, customer_id, user_id, action, record)
      VALUES (
        changed.workspace_id,
        changed.customer_id,
        (SELECT auth.uid()),
        (CASE TG_OP WHEN 'INSERT' THEN 'create' ELSE lower(TG_OP) END)::public.record_action,
        TG_TABLE_NAME
      );
      RETURN NULL;
    END;
  $$;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.log_record_change() FROM PUBLIC, anon, authenticated;--> statement-breakpoint

CREATE TRIGGER medical_profiles_logged AFTER INSERT OR UPDATE OR DELETE ON public.medical_profiles
  FOR EACH ROW EXECUTE FUNCTION public.log_record_change();--> statement-breakpoint
CREATE TRIGGER allergies_logged AFTER INSERT OR UPDATE OR DELETE ON public.allergies
  FOR EACH ROW EXECUTE FUNCTION public.log_record_change();
