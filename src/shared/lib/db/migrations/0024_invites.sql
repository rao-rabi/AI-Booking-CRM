CREATE TABLE "invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"email" text NOT NULL,
	"role" "member_role" NOT NULL,
	"token_hash" text NOT NULL,
	"invited_by" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"accepted_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invites_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "invites_not_owner" CHECK ("invites"."role" <> 'owner'),
	CONSTRAINT "invites_email_lower" CHECK ("invites"."email" = lower("invites"."email"))
);
--> statement-breakpoint
ALTER TABLE "invites" ADD CONSTRAINT "invites_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "invites_workspace_idx" ON "invites" USING btree ("workspace_id");--> statement-breakpoint
-- The owner sees, creates and revokes their practice's invites. Accepting one happens on
-- the server after it checks the token and the email, so no policy covers it.
ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY invites_owner_read ON public.invites FOR SELECT TO authenticated
  USING (public.is_owner(workspace_id));--> statement-breakpoint
CREATE POLICY invites_owner_create ON public.invites FOR INSERT TO authenticated
  WITH CHECK (public.is_owner(workspace_id) AND invited_by = (SELECT auth.uid()));--> statement-breakpoint
CREATE POLICY invites_owner_revoke ON public.invites FOR UPDATE TO authenticated
  USING (public.is_owner(workspace_id)) WITH CHECK (public.is_owner(workspace_id));--> statement-breakpoint
REVOKE DELETE ON public.invites FROM authenticated;--> statement-breakpoint
REVOKE UPDATE ON public.invites FROM authenticated;--> statement-breakpoint
GRANT UPDATE (revoked_at) ON public.invites TO authenticated;
