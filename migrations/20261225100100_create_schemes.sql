-- create schemes
--
-- The reviewed scheme wording that an editor publishes from the app. The match
-- rules never come from here: they are the tested code bundled in the page.
-- The app shows a remote sentence only when the row's catalog_version is at
-- least the bundled one, and keeps the bundled official links unless the new
-- link is on a government host (src/lib/catalogSync.ts).

create table public.schemes (
  scheme_key      text primary key check (scheme_key ~ '^[a-z0-9][a-z0-9-]{1,59}$'),
  catalog_version integer not null check (catalog_version > 0),
  category        text not null check (
    category in ('health', 'pension', 'women', 'nutrition', 'education', 'farmer', 'housing', 'livelihood')
  ),
  source_url      text not null check (source_url ~ '^https://'),
  payload         jsonb not null check (jsonb_typeof(payload) = 'object' and payload ->> 'id' = scheme_key),
  updated_at      timestamptz not null default now(),
  updated_by      text references auth."user"(id) on delete set null
);

create index schemes_updated_by_idx on public.schemes (updated_by);

create trigger schemes_stamp before insert or update on public.schemes
  for each row execute function private.stamp_editor();

alter table public.schemes enable row level security;

-- The catalog is public information copied from government pages. Every row is
-- meant for every visitor, and no row holds personal data.
create policy "schemes_select_everyone" on public.schemes for select
  to anon, authenticated using (true);

create policy "schemes_insert_editors" on public.schemes for insert
  to authenticated with check (
    exists (select 1 from public.catalog_editors e where e.user_id = (select auth.uid()))
  );

create policy "schemes_update_editors" on public.schemes for update
  to authenticated
  using (exists (select 1 from public.catalog_editors e where e.user_id = (select auth.uid())))
  with check (exists (select 1 from public.catalog_editors e where e.user_id = (select auth.uid())));

create policy "schemes_delete_editors" on public.schemes for delete
  to authenticated using (
    exists (select 1 from public.catalog_editors e where e.user_id = (select auth.uid()))
  );

grant select on public.schemes to anon, authenticated;
grant insert, update, delete on public.schemes to authenticated;
