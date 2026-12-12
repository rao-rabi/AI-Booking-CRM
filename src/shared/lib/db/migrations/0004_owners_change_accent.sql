-- Practice settings are the owner's to change. SECURITY DEFINER for the same reason
-- as is_member: the check reads members without recursing into its own policy.
CREATE FUNCTION public.is_owner(target_workspace uuid) RETURNS boolean
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
  AS $$
    SELECT EXISTS (
      SELECT 1 FROM public.members
      WHERE workspace_id = target_workspace
        AND user_id = (SELECT auth.uid())
        AND role = 'owner'
    );
  $$;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.is_owner(uuid) FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.is_owner(uuid) TO authenticated;--> statement-breakpoint

-- Only the accent column, and only by an owner of that practice.
GRANT UPDATE (accent) ON public.workspaces TO authenticated;--> statement-breakpoint
CREATE POLICY workspaces_owner_update ON public.workspaces FOR UPDATE TO authenticated
  USING (public.is_owner(id)) WITH CHECK (public.is_owner(id));
