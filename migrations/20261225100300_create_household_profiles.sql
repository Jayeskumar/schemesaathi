-- create household profiles
--
-- The optional cloud copy of a profile saved on the phone, owner-only.
-- share_code is the same ss1. code the share link uses (src/engine/shareCode.ts).
-- By default the app removes community, disability, pregnancy and marital
-- answers before it saves here; left_out records which ones it removed, so the
-- other phone can ask them again (src/engine/privacy.ts).
-- Deleting the user deletes their rows (on delete cascade).

create table public.household_profiles (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  label      text not null check (char_length(btrim(label)) between 1 and 60),
  locale     text not null default 'ta' check (locale in ('ta', 'en')),
  share_code text not null check (share_code ~ '^ss1\.[A-Za-z0-9_-]+$' and char_length(share_code) <= 1500),
  left_out   text[] not null default '{}' check (
    left_out <@ array['community', 'disability', 'pregnancy', 'marital']::text[]
  ),
  updated_at timestamptz not null default now()
);

create index household_profiles_owner_idx on public.household_profiles (owner_id);

create trigger household_profiles_stamp before update on public.household_profiles
  for each row execute function private.stamp_updated_at();

-- Twelve profiles per account, the same as on the phone. A trigger, not a
-- policy: a policy that reads its own table fails with infinite recursion (42P17).
-- It runs as the caller, so the count sees only the caller's own rows.
create function private.limit_household_profiles() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.household_profiles p where p.owner_id = new.owner_id) >= 12 then
    raise exception 'An account keeps at most 12 profiles.' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function private.limit_household_profiles() from public;

create trigger household_profiles_limit before insert on public.household_profiles
  for each row execute function private.limit_household_profiles();

alter table public.household_profiles enable row level security;

create policy "household_profiles_select_own" on public.household_profiles for select
  to authenticated using ((select auth.uid()) = owner_id);

create policy "household_profiles_insert_own" on public.household_profiles for insert
  to authenticated with check ((select auth.uid()) = owner_id);

create policy "household_profiles_update_own" on public.household_profiles for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "household_profiles_delete_own" on public.household_profiles for delete
  to authenticated using ((select auth.uid()) = owner_id);

-- Column grants: a client can never choose the id or the owner.
grant select, delete on public.household_profiles to authenticated;
grant insert (label, locale, share_code, left_out), update (label, locale, share_code, left_out)
  on public.household_profiles to authenticated;
