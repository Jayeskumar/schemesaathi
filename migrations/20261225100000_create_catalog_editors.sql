-- create catalog editors
--
-- Who may change the shared scheme catalog. The maintainer adds a row with
-- `aws amplifygen3 db query` after the volunteer has signed up and verified
-- their email (docs/DEPLOY_CHECKLIST.md). The app never writes this table.
-- A signed-in user can see only whether they themselves are an editor.

-- Trigger helpers live in a schema of their own, which the Data API does not serve.
create schema if not exists private;

create function private.stamp_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Sets who changed a catalog row and when, whatever the client sent.
create function private.stamp_editor() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

revoke all on function private.stamp_updated_at() from public;
revoke all on function private.stamp_editor() from public;

create table public.catalog_editors (
  user_id  text primary key references auth."user"(id) on delete cascade,
  added_at timestamptz not null default now()
);

alter table public.catalog_editors enable row level security;

create policy "catalog_editors_select_self" on public.catalog_editors for select
  to authenticated using (user_id = (select auth.uid()));

grant select on public.catalog_editors to authenticated;
