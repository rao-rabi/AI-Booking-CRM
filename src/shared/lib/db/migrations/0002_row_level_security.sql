-- App queries run as "authenticated" through withRls(), so these policies protect
-- the app as well as Supabase's public API. The server connection bypasses them
-- only for system work such as writing the security log.

-- SECURITY DEFINER lets policies check membership without recursing into
-- the members table's own policy.
CREATE FUNCTION public.is_member(target_workspace uuid) RETURNS boolean
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
  AS $$
    SELECT EXISTS (
      SELECT 1 FROM public.members
      WHERE workspace_id = target_workspace AND user_id = (SELECT auth.uid())
    );
  $$;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.is_member(uuid) FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.is_member(uuid) TO authenticated;--> statement-breakpoint

-- Signed-out visitors get nothing, now or for tables added later.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;--> statement-breakpoint
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;--> statement-breakpoint
-- TRUNCATE ignores RLS, so no user may run it.
REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM authenticated;--> statement-breakpoint
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM authenticated;--> statement-breakpoint
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.ai_events ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.idempotency_keys ENABLE ROW LEVEL SECURITY;--> statement-breakpoint

-- Members see their own workspace and its members. Changes go through the server.
CREATE POLICY workspaces_select ON public.workspaces FOR SELECT TO authenticated
  USING (public.is_member(id));--> statement-breakpoint
CREATE POLICY members_select ON public.members FOR SELECT TO authenticated
  USING (public.is_member(workspace_id));--> statement-breakpoint
REVOKE INSERT, UPDATE, DELETE ON public.workspaces, public.members FROM authenticated;--> statement-breakpoint

CREATE POLICY staff_member_access ON public.staff FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY services_member_access ON public.services FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY customers_member_access ON public.customers FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY bookings_member_access ON public.bookings FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY messages_member_access ON public.messages FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY idempotency_keys_member_access ON public.idempotency_keys FOR ALL TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint

-- The AI audit trail can be read and added to, never edited away or deleted.
CREATE POLICY ai_events_select ON public.ai_events FOR SELECT TO authenticated
  USING (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY ai_events_insert ON public.ai_events FOR INSERT TO authenticated
  WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY ai_events_record_decision ON public.ai_events FOR UPDATE TO authenticated
  USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
REVOKE DELETE ON public.ai_events FROM authenticated;--> statement-breakpoint
REVOKE UPDATE ON public.ai_events FROM authenticated;--> statement-breakpoint
GRANT UPDATE (decision) ON public.ai_events TO authenticated;--> statement-breakpoint

-- The security log is written by the server only and is invisible to users.
REVOKE ALL ON public.security_events FROM authenticated;
