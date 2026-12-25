import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CATALOG_VERSION, REVIEWED_ON } from '../../src/data/scheme';
import { schemes } from '../../src/data/schemes';
import { encodeShare } from '../../src/engine/shareCode';
import { selvi } from '../../src/data/samples';
import { IMPACT_EVENT_TYPES, resultsEvents } from '../../src/engine/impact';
import { matchSchemes } from '../../src/engine/match';
import { readMigrations } from './project';

/**
 * Applies migrations/ to an in-process Postgres (PGlite) and checks every
 * policy as two signed-in users and as a signed-out visitor, the test the
 * aws-amplify skill asks for (references/backend-auth-policies.md, "Testing
 * policies"). It runs offline with no Docker and no AWS account.
 *
 * The first block stands in for what the Amplify backend provides: the anon and
 * authenticated roles, auth."user", and auth.uid() returning the caller's id
 * as text. It is a test double, not the platform. Repeat the two-user check
 * through the Data API on the local stack or a preview deploy before production.
 */
const platform = `
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth."user" (id text primary key, email text not null unique);
create function auth.uid() returns text language sql stable
  as $$ select nullif(current_setting('request.jwt.claim.sub', true), '') $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
`;

let db: PGlite;

type Caller = string | null;

async function as<T = Record<string, unknown>>(caller: Caller, sql: string, params: unknown[] = []): Promise<T[]> {
  return db.transaction(async (tx) => {
    await tx.query(`set local role ${caller ? 'authenticated' : 'anon'}`);
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [caller ?? '']);
    const result = await tx.query<T>(sql, params);
    return result.rows;
  });
}

async function admin<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await db.query<T>(sql, params)).rows;
}

async function addUser(id: string): Promise<string> {
  await admin(`insert into auth."user" (id, email) values ($1, $2)`, [id, `${id}@schemesaathi.invalid`]);
  return id;
}

const code = encodeShare(selvi);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(platform);
  for (const migration of readMigrations()) {
    await db.transaction(async (tx) => {
      await tx.exec(migration.sql);
    });
  }
});

afterAll(async () => {
  await db.close();
});

describe('every public table', () => {
  it('has row level security on', async () => {
    const rows = await admin<{ relname: string; relrowsecurity: boolean }>(
      `select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by relname`,
    );
    expect(rows.map((row) => row.relname)).toEqual([
      'catalog_editors',
      'catalog_meta',
      'household_profiles',
      'impact_events',
      'schemes',
    ]);
    expect(rows.every((row) => row.relrowsecurity)).toBe(true);
  });
});

describe('household_profiles: owner-only', () => {
  it('lets the owner save and read a profile, and hides it from a second user and from visitors', async () => {
    const a = await addUser('profile-a');
    const b = await addUser('profile-b');
    const [saved] = await as<{ id: string; owner_id: string }>(
      a,
      `insert into public.household_profiles (label, locale, share_code, left_out)
       values ('Amma', 'ta', $1, array['community', 'marital']) returning id, owner_id`,
      [code],
    );
    expect(saved?.owner_id).toBe(a);

    expect(await as(a, `select id from public.household_profiles`)).toHaveLength(1);
    expect(await as(b, `select id from public.household_profiles`)).toHaveLength(0);
    await expect(as(null, `select id from public.household_profiles`)).rejects.toMatchObject({ code: '42501' });

    expect(await as(b, `update public.household_profiles set label = 'mine' where id = $1 returning id`, [saved?.id])).toHaveLength(0);
    expect(await as(b, `delete from public.household_profiles where id = $1 returning id`, [saved?.id])).toHaveLength(0);
    expect(await as(a, `select label from public.household_profiles where id = $1`, [saved?.id])).toEqual([{ label: 'Amma' }]);
  });

  it('never lets a client choose the owner or move a row to someone else', async () => {
    const a = await addUser('owner-a');
    const b = await addUser('owner-b');
    await expect(
      as(b, `insert into public.household_profiles (owner_id, label, share_code) values ($1, 'x', $2)`, [a, code]),
    ).rejects.toMatchObject({ code: '42501' });
    const [row] = await as<{ id: string }>(a, `insert into public.household_profiles (label, share_code) values ('x', $1) returning id`, [code]);
    await expect(
      as(a, `update public.household_profiles set owner_id = $1 where id = $2`, [b, row?.id]),
    ).rejects.toMatchObject({ code: '42501' });
  });

  it('stamps updated_at on change and lets the owner delete', async () => {
    const a = await addUser('stamp-a');
    const [row] = await as<{ id: string }>(a, `insert into public.household_profiles (label, share_code) values ('x', $1) returning id`, [code]);
    await admin(`update public.household_profiles set updated_at = now() - interval '1 day' where id = $1`, [row?.id]);
    const [updated] = await as<{ fresh: boolean }>(
      a,
      `update public.household_profiles set label = 'y' where id = $1 returning updated_at > now() - interval '1 minute' as fresh`,
      [row?.id],
    );
    expect(updated?.fresh).toBe(true);
    expect(await as(a, `delete from public.household_profiles where id = $1 returning id`, [row?.id])).toHaveLength(1);
  });

  it('caps an account at twelve profiles and rejects bad values', async () => {
    const a = await addUser('cap-a');
    for (let i = 0; i < 12; i += 1) {
      await as(a, `insert into public.household_profiles (label, share_code) values ($1, $2)`, [`p${i}`, code]);
    }
    await expect(as(a, `insert into public.household_profiles (label, share_code) values ('p12', $1)`, [code])).rejects.toMatchObject({
      code: '23514',
      message: 'An account keeps at most 12 profiles.',
    });
    // The cap is per account: another user still saves.
    const d = await addUser('cap-d');
    expect(await as(d, `insert into public.household_profiles (label, share_code) values ('p0', $1) returning id`, [code])).toHaveLength(1);
    const c = await addUser('values-c');
    await expect(as(c, `insert into public.household_profiles (label, share_code) values ('x', 'not-a-code')`)).rejects.toMatchObject({
      code: '23514',
    });
    await expect(
      as(c, `insert into public.household_profiles (label, share_code, left_out) values ('x', $1, array['name'])`, [code]),
    ).rejects.toMatchObject({ code: '23514' });
    await expect(as(c, `insert into public.household_profiles (label, share_code) values ('   ', $1)`, [code])).rejects.toMatchObject({
      code: '23514',
    });
  });

  it('deletes the rows with the user', async () => {
    const a = await addUser('gone-a');
    await as(a, `insert into public.household_profiles (label, share_code) values ('x', $1)`, [code]);
    await admin(`delete from auth."user" where id = $1`, [a]);
    expect(await admin(`select id from public.household_profiles where owner_id = $1`, [a])).toHaveLength(0);
  });
});

describe('schemes and catalog_meta: public read, editors write', () => {
  const sample = schemes[0]!;

  it('lets a visitor read the seeded catalog version, which matches the bundled catalog', async () => {
    const [meta] = await as<{ catalog_version: number; reviewed_on: string }>(
      null,
      `select catalog_version, to_char(reviewed_on, 'YYYY-MM-DD') as reviewed_on from public.catalog_meta`,
    );
    expect(meta?.catalog_version).toBeLessThanOrEqual(CATALOG_VERSION);
    expect(meta?.reviewed_on).toBe(REVIEWED_ON);
    expect(await as(null, `select scheme_key from public.schemes`)).toEqual([]);
  });

  it('refuses writes from visitors and from signed-in users who are not editors', async () => {
    const user = await addUser('not-editor');
    const values = [sample.id, CATALOG_VERSION, sample.category, sample.sourceUrl, JSON.stringify(sample)];
    const insert = `insert into public.schemes (scheme_key, catalog_version, category, source_url, payload) values ($1, $2, $3, $4, $5::jsonb)`;
    await expect(as(null, insert, values)).rejects.toMatchObject({ code: '42501' });
    await expect(as(user, insert, values)).rejects.toMatchObject({ code: '42501' });
    expect(await as(user, `update public.catalog_meta set catalog_version = 9 returning id`)).toHaveLength(0);
    await expect(as(null, `update public.catalog_meta set catalog_version = 9`)).rejects.toMatchObject({ code: '42501' });
  });

  it('lets an editor publish every bundled scheme, and stamps who and when', async () => {
    const editor = await addUser('editor-e');
    await admin(`insert into public.catalog_editors (user_id) values ($1)`, [editor]);
    const spoof = await addUser('someone-else');
    for (const scheme of schemes) {
      await as(
        editor,
        `insert into public.schemes (scheme_key, catalog_version, category, source_url, payload, updated_by)
         values ($1, $2, $3, $4, $5::jsonb, $6)
         on conflict (scheme_key) do update set payload = excluded.payload, catalog_version = excluded.catalog_version`,
        [scheme.id, CATALOG_VERSION, scheme.category, scheme.sourceUrl, JSON.stringify(scheme), spoof],
      );
    }
    const rows = await as<{ scheme_key: string; payload: unknown; updated_by: string }>(
      null,
      `select scheme_key, payload, updated_by from public.schemes order by scheme_key`,
    );
    expect(rows).toHaveLength(schemes.length);
    expect(rows.every((row) => row.updated_by === editor)).toBe(true);
    const byKey = new Map(rows.map((row) => [row.scheme_key, row.payload]));
    for (const scheme of schemes) expect(byKey.get(scheme.id)).toEqual(JSON.parse(JSON.stringify(scheme)));

    const [meta] = await as<{ updated_by: string }>(
      editor,
      `update public.catalog_meta set catalog_version = $1, reviewed_on = $2 returning updated_by`,
      [CATALOG_VERSION, REVIEWED_ON],
    );
    expect(meta?.updated_by).toBe(editor);
  });

  it('rejects a payload whose id does not match its key', async () => {
    const editor = await addUser('editor-f');
    await admin(`insert into public.catalog_editors (user_id) values ($1)`, [editor]);
    await expect(
      as(
        editor,
        `insert into public.schemes (scheme_key, catalog_version, category, source_url, payload) values ('other-key', 1, $1, $2, $3::jsonb)`,
        [sample.category, sample.sourceUrl, JSON.stringify(sample)],
      ),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it('shows each user only their own editor row', async () => {
    const editor = await addUser('editor-g');
    await admin(`insert into public.catalog_editors (user_id) values ($1)`, [editor]);
    const other = await addUser('plain-g');
    expect(await as(editor, `select user_id from public.catalog_editors`)).toEqual([{ user_id: editor }]);
    expect(await as(other, `select user_id from public.catalog_editors`)).toEqual([]);
    await expect(as(null, `select user_id from public.catalog_editors`)).rejects.toMatchObject({ code: '42501' });
    await expect(as(other, `insert into public.catalog_editors (user_id) values ($1)`, [other])).rejects.toMatchObject({ code: '42501' });
  });
});

describe('impact_events: anyone can count, nobody can read rows', () => {
  it('accepts a batch from a visitor with today as the day, and refuses to show the rows', async () => {
    await as(
      null,
      `insert into public.impact_events (event_type, scheme_key, district_id) values
        ('results_shown', null, 'virudhunagar'),
        ('scheme_shown', 'widow-pension', null),
        ('scheme_shown', 'cmchis', null)`,
    );
    await expect(as(null, `select * from public.impact_events`)).rejects.toMatchObject({ code: '42501' });
    await expect(as('anyone', `select * from public.impact_events`)).rejects.toMatchObject({ code: '42501' });
    const [today] = await admin<{ ok: boolean }>(
      `select bool_and(day = (now() at time zone 'Asia/Kolkata')::date) as ok from public.impact_events`,
    );
    expect(today?.ok).toBe(true);
  });

  it('accepts exactly the rows the app builds for a results screen', async () => {
    const events = resultsEvents(matchSchemes(selvi), selvi.districtId);
    expect(events.length).toBeGreaterThan(1);
    const values = events.map((_, i) => `($${i * 3 + 1}, $${i * 3 + 2}, $${i * 3 + 3})`).join(', ');
    const params = events.flatMap((event) => [event.event_type, event.scheme_key ?? null, event.district_id ?? null]);
    await as(null, `insert into public.impact_events (event_type, scheme_key, district_id) values ${values}`, params);
  });

  it('never stores a scheme and a district on the same row', async () => {
    await expect(
      as(null, `insert into public.impact_events (event_type, scheme_key, district_id) values ('official_opened', 'widow-pension', 'chennai')`),
    ).rejects.toMatchObject({ code: '23514' });
    await expect(
      as(null, `insert into public.impact_events (event_type, district_id) values ('checklist_printed', 'chennai')`),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it('allows exactly the event types the app sends', async () => {
    const sql = readMigrations().find((migration) => migration.file.includes('impact_events'))?.sql ?? '';
    const listed = /event_type in \(([^)]*)\)/.exec(sql)?.[1]?.match(/'([a-z_]+)'/g)?.map((item) => item.slice(1, -1));
    expect(listed).toEqual([...IMPACT_EVENT_TYPES]);
  });

  it('refuses a backdated day, an unknown event and a scheme event without a scheme', async () => {
    await expect(
      as(null, `insert into public.impact_events (event_type, day) values ('results_shown', date '2026-01-01')`),
    ).rejects.toMatchObject({ code: '42501' });
    await expect(as(null, `insert into public.impact_events (event_type) values ('household_income')`)).rejects.toMatchObject({
      code: '23514',
    });
    await expect(as(null, `insert into public.impact_events (event_type) values ('scheme_shown')`)).rejects.toMatchObject({
      code: '23514',
    });
    await expect(
      as(null, `insert into public.impact_events (event_type, district_id) values ('results_shown', 'Robert''); drop')`),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it('publishes totals, and a district or scheme count only from 5 events up', async () => {
    // Start from the one visit and two scheme rows of the first test in this block.
    await admin(`delete from public.impact_events`);
    await as(
      null,
      `insert into public.impact_events (event_type, scheme_key, district_id) values
        ('results_shown', null, 'virudhunagar'), ('scheme_shown', 'widow-pension', null), ('scheme_shown', 'cmchis', null)`,
    );
    for (let i = 0; i < 4; i += 1) {
      await as(null, `insert into public.impact_events (event_type, district_id) values ('results_shown', 'ariyalur')`);
    }
    for (let i = 0; i < 4; i += 1) {
      await as(null, `insert into public.impact_events (event_type, scheme_key) values ('scheme_shown', 'widow-pension')`);
    }
    type Row = { breakdown: string; event_type: string; district_id: string | null; scheme_key: string | null; events: number };
    const read = async () =>
      (await as<Row>(null, `select breakdown, event_type, district_id, scheme_key, events::int as events from public.impact_summary()`)).map(
        (row) => `${row.breakdown}:${row.event_type}:${row.district_id ?? row.scheme_key ?? ''}=${row.events}`,
      );

    let summary = await read();
    expect(summary).toContain('total:results_shown:=5');
    expect(summary).toContain('total:scheme_shown:=6');
    expect(summary).toContain('scheme:scheme_shown:widow-pension=5');
    expect(summary.some((line) => line.startsWith('district:results_shown:ariyalur'))).toBe(false);
    expect(summary.some((line) => line.startsWith('district:scheme_shown'))).toBe(false);
    expect(summary.some((line) => line.includes('cmchis'))).toBe(false);

    await as(null, `insert into public.impact_events (event_type, district_id) values ('results_shown', 'ariyalur')`);
    summary = await read();
    expect(summary).toContain('district:results_shown:ariyalur=5');
    expect(await as('someone', `select count(*)::int as n from public.impact_summary()`)).not.toHaveLength(0);
  });
});
