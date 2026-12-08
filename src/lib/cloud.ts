import { generateClient } from 'aws-amplify/data';
import type { Scheme } from '../data/scheme';
import { CATALOG_VERSION, schemes } from '../data/schemes';
import type { Locale } from '../data/text';
import type { Schema } from '../../amplify/data/resource';

/**
 * Created once, when this module loads. Callers import the module only after
 * Amplify.configure has succeeded, so the client is not built on a phone that
 * is still using the bundled catalog.
 */
const client = generateClient<Schema>();

function isScheme(value: unknown): value is Scheme {
  if (!value || typeof value !== 'object') return false;
  const scheme = value as Scheme;
  return (
    typeof scheme.id === 'string' &&
    scheme.sourceUrl?.startsWith('https://') === true &&
    Boolean(scheme.name?.en && scheme.name?.ta && scheme.plain?.en && scheme.plain?.ta) &&
    Array.isArray(scheme.benefits)
  );
}

function parsePayload(value: unknown): unknown {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return null;
    }
  }
  return value;
}

export async function loadRemoteCopy(): Promise<{ copy: Map<string, Scheme>; overridden: number; error?: string }> {
  const copy = new Map(schemes.map((scheme) => [scheme.id, scheme]));
  let overridden = 0;
  try {
    let nextToken: string | undefined;
    do {
      const response = await client.models.SchemeRecord.list({
        authMode: 'apiKey',
        limit: 100,
        nextToken,
      });
      if (response.errors?.length) {
        return { copy, overridden, error: response.errors.map((error) => error.message).join(' ') };
      }
      for (const row of response.data) {
        const payload = parsePayload(row.payload);
        if (!isScheme(payload)) continue;
        if ((row.catalogVersion ?? 0) >= CATALOG_VERSION && copy.has(payload.id)) {
          copy.set(payload.id, payload);
          overridden += 1;
        }
      }
      nextToken = response.nextToken ?? undefined;
    } while (nextToken);
    return { copy, overridden };
  } catch {
    return {
      copy,
      overridden,
      error: 'network',
    };
  }
}

export async function publishCatalog(): Promise<{ ok: true; count: number } | { ok: false; message: string }> {
  try {
    let nextToken: string | undefined;
    const existing = new Map<string, string>();
    do {
      const response = await client.models.SchemeRecord.list({
        authMode: 'userPool',
        limit: 100,
        nextToken,
      });
      if (response.errors?.length) {
        return { ok: false, message: response.errors.map((error) => error.message).join(' ') };
      }
      for (const row of response.data) {
        if (row.schemeKey && row.id) existing.set(row.schemeKey, row.id);
      }
      nextToken = response.nextToken ?? undefined;
    } while (nextToken);

    for (const scheme of schemes) {
      const input = {
        schemeKey: scheme.id,
        catalogVersion: CATALOG_VERSION,
        category: scheme.category,
        sourceUrl: scheme.sourceUrl,
        payload: JSON.stringify(scheme),
      };
      const id = existing.get(scheme.id);
      const response = id
        ? await client.models.SchemeRecord.update({ id, ...input }, { authMode: 'userPool' })
        : await client.models.SchemeRecord.create(input, { authMode: 'userPool' });
      if (response.errors?.length) {
        return { ok: false, message: response.errors.map((error) => error.message).join(' ') };
      }
    }
    return { ok: true, count: schemes.length };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : 'publish failed' };
  }
}

export async function currentGroups(): Promise<string[]> {
  const { fetchAuthSession } = await import('aws-amplify/auth');
  const session = await fetchAuthSession();
  const raw = session.tokens?.accessToken?.payload['cognito:groups'];
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === 'string') return [raw];
  return [];
}

export async function currentEmail(): Promise<string | null> {
  try {
    const { getCurrentUser } = await import('aws-amplify/auth');
    const user = await getCurrentUser();
    return user.signInDetails?.loginId ?? user.username;
  } catch {
    return null;
  }
}

export async function saveRemoteProfile(input: {
  label: string;
  locale: Locale;
  answersJson: string;
  shareCode: string;
}): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  try {
    const response = await client.models.HouseholdProfile.create(
      {
        label: input.label,
        locale: input.locale,
        answersJson: input.answersJson,
        shareCode: input.shareCode,
      },
      { authMode: 'userPool' },
    );
    if (response.errors?.length || !response.data?.id) {
      return { ok: false, message: response.errors?.map((error) => error.message).join(' ') || 'not saved' };
    }
    return { ok: true, id: response.data.id };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : 'not saved' };
  }
}
