import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readAmplifyConfig, readMigrations, root } from './project';

/**
 * Offline checks of the Gen 3 project files against the rules in the
 * aws-amplify skill (references/core-app.md, backend-auth-config.md,
 * backend-auth-signup-email.md, backend-migrations-create.md,
 * backend-auth-grants-rls.md). They do not replace `aws amplifygen3 local db lint`
 * or a preview deploy; they catch the mistakes those would catch later.
 */

describe('amplify.jsonc', () => {
  const config = readAmplifyConfig();
  const deploy = config.deploy as Record<string, string>;
  const backend = config.backend as { auth: Record<string, unknown> };
  const auth = backend.auth;

  it('names the app as a valid amplify.app name', () => {
    expect(config.name).toMatch(/^[a-z0-9][a-z0-9._-]{0,39}$/u);
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { name: string };
    expect(config.name).toBe(pkg.name);
  });

  it('has a deploy block that builds the Vite app into dist', () => {
    expect(deploy.install).toBe('npm ci');
    expect(deploy.build).toBe('npm run build');
    expect(deploy.output_directory).toBe('dist');
  });

  it('keeps email and password sign-in on, with verification required', () => {
    // A backend.auth block replaces the defaults whole: without this line sign-in turns off.
    expect(auth.emailAndPassword).toMatchObject({ enabled: true, requireEmailVerification: true });
  });

  it('sets an appName the backend accepts', () => {
    const name = auth.appName as string;
    expect(name.length).toBeGreaterThanOrEqual(3);
    expect(name.length).toBeLessThanOrEqual(64);
    expect(name).toMatch(/^[\x20-\x7e]+$/u);
    expect(name).not.toContain(':');
    expect(name.trim()).toBe(name);
    expect(name.toLowerCase()).not.toMatch(/aws|amazon/u);
  });

  it('never trusts every origin and holds no secret values', () => {
    const origins = (auth.trustedOrigins as string[] | undefined) ?? [];
    for (const origin of origins) {
      expect(origin).not.toBe('*');
      expect(origin).toMatch(/^https?:\/\//u);
      expect(origin).not.toMatch(/\*\.amplify\.app|\*\.amplifyapp\.com|\*\.cloudfront\.net/u);
    }
    const raw = readFileSync(join(root, 'amplify.jsonc'), 'utf8');
    expect(raw).not.toMatch(/\$\{secrets:/u);
    expect(raw).not.toMatch(/hpk_|hsk_|eyJ[a-zA-Z0-9_-]{20,}/u);
  });

  it('keeps no comments or extra top-level keys that `local backend add` would drop', () => {
    const raw = readFileSync(join(root, 'amplify.jsonc'), 'utf8');
    expect(raw).not.toMatch(/^\s*\/\//mu);
    expect(Object.keys(config).sort()).toEqual(['backend', 'deploy', 'env', 'name']);
    for (const value of Object.values(config.env as Record<string, Record<string, unknown>>)) {
      for (const key of Object.keys(value)) expect(['routes', 'backend']).toContain(key);
    }
  });

  it('keeps machine-local and secret files out of git', () => {
    const ignore = readFileSync(join(root, '.gitignore'), 'utf8').split(/\r?\n/u);
    expect(ignore).toContain('.secrets/');
    expect(ignore).toContain('amplify.local.json');
    expect(existsSync(join(root, '.secrets'))).toBe(false);
  });

  it('carries no Gen 2 markers, so the skill reads the project as Gen 3', () => {
    expect(existsSync(join(root, 'amplify', 'backend.ts'))).toBe(false);
    expect(existsSync(join(root, 'amplify.yml'))).toBe(false);
    expect(existsSync(join(root, 'amplify_outputs.json'))).toBe(false);
    const pkg = readFileSync(join(root, 'package.json'), 'utf8');
    expect(pkg).not.toContain('@aws-amplify/backend');
    expect(pkg).not.toContain('"aws-amplify"');
  });
});

describe('migrations', () => {
  const migrations = readMigrations();

  it('are named <14-digit UTC timestamp>_<description>.sql, in order, with no duplicates', () => {
    expect(migrations.length).toBeGreaterThan(0);
    const stamps = migrations.map(({ file }) => {
      expect(file).toMatch(/^\d{14}_[a-z0-9_]+\.sql$/u);
      return file.slice(0, 14);
    });
    expect(new Set(stamps).size).toBe(stamps.length);
    expect([...stamps].sort()).toEqual(stamps);
  });

  it('grant every table, enable row level security and add its policies in the same file', () => {
    for (const { file, sql } of migrations) {
      const tables = [...sql.matchAll(/create table (?:if not exists )?public\.(\w+)/giu)].map((match) => match[1]);
      for (const table of tables) {
        expect(sql, `${file}: RLS on ${table}`).toMatch(
          new RegExp(`alter table public\\.${table} enable row level security`, 'iu'),
        );
        expect(sql, `${file}: policy on ${table}`).toMatch(new RegExp(`create policy "[^"]+" on public\\.${table}\\s`, 'iu'));
        expect(sql, `${file}: grant on ${table}`).toMatch(new RegExp(`grant [^;]+ on public\\.${table} to`, 'iu'));
      }
    }
  });

  it('never weaken access', () => {
    for (const { file, sql } of migrations) {
      expect(sql, file).not.toMatch(/disable row level security/iu);
      expect(sql, file).not.toMatch(/no force row level security/iu);
      expect(sql, file).not.toMatch(/security_invoker\s*=\s*false/iu);
      expect(sql, file).not.toMatch(/grant [^;]*\bto public\b/iu);
      expect(sql, file).not.toMatch(/\b(drop table|truncate)\b/iu);
    }
  });

  it('wrap auth.uid() as (select auth.uid()) inside every policy', () => {
    for (const { file, sql } of migrations) {
      for (const [policy] of sql.matchAll(/create policy[\s\S]*?;/giu)) {
        const bare = policy.replaceAll('(select auth.uid())', '');
        expect(bare, `${file}: ${policy.slice(0, 60)}`).not.toContain('auth.uid()');
      }
    }
  });

  it('use text owner columns and leave the platform schemas alone', () => {
    for (const { file, sql } of migrations) {
      expect(sql, file).not.toMatch(/owner_id\s+uuid/iu);
      expect(sql, file).not.toMatch(/(create|alter|drop)\s+(table|function|view|trigger|schema)\s+(if not exists\s+)?"?(auth|amplify|extensions|storage|realtime)"?\./iu);
      expect(sql, file).not.toMatch(/create schema (if not exists )?"?(auth|amplify|extensions|storage|realtime)"?\b/iu);
    }
  });

  it('give every security definer function an empty search_path and an explicit grant', () => {
    for (const { file, sql } of migrations) {
      for (const [fn] of sql.matchAll(/create (?:or replace )?function[\s\S]*?\$\$[\s\S]*?\$\$;/giu)) {
        if (!/security definer/iu.test(fn)) continue;
        expect(fn, file).toMatch(/set search_path = ''/u);
        const name = /function ([\w.]+)\(/u.exec(fn)?.[1] ?? '';
        expect(sql, `${file}: revoke on ${name}`).toMatch(new RegExp(`revoke execute on function ${name.replace('.', '\\.')}\\(\\) from public`, 'u'));
      }
    }
  });
});
