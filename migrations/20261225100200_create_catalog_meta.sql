-- create catalog meta
--
-- One row that says which catalog version the editors last published, and when.
-- A phone reads it at most once a day and fetches the scheme rows only when
-- updated_at has moved, so a quiet day costs one tiny read per phone.

create table public.catalog_meta (
  id              smallint primary key default 1 check (id = 1),
  catalog_version integer not null check (catalog_version > 0),
  reviewed_on     date not null,
  updated_at      timestamptz not null default now(),
  updated_by      text references auth."user"(id) on delete set null
);

-- db lint flags a foreign key with no index, even on a one-row table.
create index catalog_meta_updated_by_idx on public.catalog_meta (updated_by);

create trigger catalog_meta_stamp before update on public.catalog_meta
  for each row execute function private.stamp_editor();

-- The single row, matching the catalog bundled in the app (src/data/scheme.ts:
-- CATALOG_VERSION 1, figures reviewed 8 December 2026).
insert into public.catalog_meta (id, catalog_version, reviewed_on) values (1, 1, date '2026-12-08');

alter table public.catalog_meta enable row level security;

-- Public: a version number and a date.
create policy "catalog_meta_select_everyone" on public.catalog_meta for select
  to anon, authenticated using (true);

create policy "catalog_meta_update_editors" on public.catalog_meta for update
  to authenticated
  using (exists (select 1 from public.catalog_editors e where e.user_id = (select auth.uid())))
  with check (exists (select 1 from public.catalog_editors e where e.user_id = (select auth.uid())));

grant select on public.catalog_meta to anon, authenticated;
grant update (catalog_version, reviewed_on) on public.catalog_meta to authenticated;
