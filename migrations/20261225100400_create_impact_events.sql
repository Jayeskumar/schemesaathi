-- create impact events
--
-- A counter with no personal data: what happened, which scheme, which district,
-- which day. No user id, no answers, no time of day, no device or IP column.
-- Only a "results shown" row may name a district, and it names no scheme, so
-- no row ties a scheme (a widow pension, say) to a place.
-- Visitors can add rows but never read them. The public Impact page reads only
-- the totals from impact_summary(), which hides any district or scheme count
-- below 5 so a small number cannot point at a family.
-- The app sends at most one batch per page visit, and visitors can switch the
-- counter off (src/lib/impact.ts).

create table public.impact_events (
  id          bigint generated always as identity primary key,
  event_type  text not null check (
    event_type in ('results_shown', 'scheme_shown', 'official_opened', 'checklist_printed', 'result_shared', 'profile_saved')
  ),
  scheme_key  text check (scheme_key ~ '^[a-z0-9][a-z0-9-]{1,59}$'),
  district_id text check (district_id ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  day         date not null default ((now() at time zone 'Asia/Kolkata')::date),
  constraint impact_events_scheme_key_when_needed check (
    (event_type in ('scheme_shown', 'official_opened')) = (scheme_key is not null)
  ),
  constraint impact_events_district_only_on_results check (
    district_id is null or event_type = 'results_shown'
  )
);

create index impact_events_type_idx on public.impact_events (event_type);

alter table public.impact_events enable row level security;

-- Anyone may add a count for today. The day column is not granted, so a client
-- cannot backdate; the check says so as well.
create policy "impact_events_insert_today" on public.impact_events for insert
  to anon, authenticated with check (day = (now() at time zone 'Asia/Kolkata')::date);

grant insert (event_type, scheme_key, district_id) on public.impact_events to anon, authenticated;

-- Public totals over rows nobody else can read: the aws-amplify skill's pattern
-- for public counts over private rows (references/backend-auth-policies.md).
-- Totals per event type are always returned; a district or scheme breakdown
-- only when it has at least 5 events.
create function public.impact_summary()
returns table (
  breakdown   text,
  event_type  text,
  district_id text,
  scheme_key  text,
  events      bigint,
  first_day   date,
  last_day    date
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    case
      when grouping(e.district_id) = 0 then 'district'
      when grouping(e.scheme_key) = 0 then 'scheme'
      else 'total'
    end,
    e.event_type,
    e.district_id,
    e.scheme_key,
    count(*),
    min(e.day),
    max(e.day)
  from public.impact_events e
  group by grouping sets ((e.event_type), (e.event_type, e.district_id), (e.event_type, e.scheme_key))
  having (grouping(e.district_id) = 1 and grouping(e.scheme_key) = 1)
      or (grouping(e.district_id) = 0 and e.district_id is not null and count(*) >= 5)
      or (grouping(e.scheme_key) = 0 and e.scheme_key is not null and count(*) >= 5)
  order by 1, 2, 5 desc
$$;

revoke execute on function public.impact_summary() from public;
grant execute on function public.impact_summary() to anon, authenticated;
