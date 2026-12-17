# SEMB project rules

- Access rules live in the database (row-level security plus SECURITY DEFINER functions such as `set_user_status`, `review_plan` and the invite functions); the UI only hides controls. Why: the browser is never trusted with roles or status changes.
- Sign-up is gated by the `handle_new_user` trigger on `auth.users`, which rejects sign-ups without a valid invite token and assigns the role. Why: invitation-only access must hold even if someone calls sign-up directly.
- Roles are in `public.user_roles`; account state (pending, active, deactivated) is in `profiles.status`, changed only through `set_user_status`. Why: neither may be user-editable.
- Pages under `src/routes/_authenticated/` read data with the browser client through the query options in `src/lib/queries.ts` (route loader `ensureQueryData` + `useSuspenseQuery`). Why: the layout is client-only and RLS already scopes every read.
- Lesson plans are soft-deleted (`lesson_plans.deleted_at`) and only through `delete_plan`, `restore_plan` and `purge_plan`; every plan read except the trash filters `deleted_at is null`. Why: a plain UPDATE to a hidden row fails RLS, and deleted plans must stay out of lists and counts.
- Plan pages live under `/escolas/$schoolId/...`; the old `/planejamentos` paths only redirect. Why: a plan always belongs to a school.
- Embeds of `profiles` from `lesson_plans` name the foreign key (`profiles!lesson_plans_instructor_id_fkey`). Why: the table has two links to profiles, so an unnamed embed is ambiguous.
- Route paths and all visible text are in Brazilian Portuguese; code identifiers and comments stay in English.
- Colors come from the tokens in `src/styles.css` (`cyan`, `lime`, `warning` beside the shadcn set); SEMB-specific components live in `src/components/semb/`.
- One realtime subscription per signed-in user (`useChatRealtime` in the app shell) invalidates every `["chat", ...]` query. Why: avoids duplicate channels per page.

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
