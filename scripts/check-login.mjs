// Two-user check of the owner-only household_profiles table through the real
// Data API, as the aws-amplify skill recommends (references/backend-page-with-login.md,
// step 6, and backend-auth-users.md). test/backend/rls.test.ts checks the same
// policies offline against PGlite; this checks the local stack or a preview
// deployment itself. Never run it against production.
//
// 1. Create two verified test users (verification is required, so sign-up
//    alone cannot sign them in). Use a throwaway password, never committed:
//      RUN=$(date +%s); export CHECK_LOGIN_RUN=$RUN
//      export CHECK_LOGIN_PASSWORD="$(openssl rand -base64 18)"
//      for t in a b; do printf %s "$CHECK_LOGIN_PASSWORD" | \
//        aws amplifygen3 backend user create --env preview --email check-$t-$RUN@example.com --email-verified; done
//    (local stack: `aws amplifygen3 local backend user create` with the same flags)
// 2. Run it with the backend's URL and publishable key
//    (`aws amplifygen3 backend info -e preview --output json`: BackendUrl, PublishableKey;
//    local stack: local.endpoint in amplify.local.json and hpk_v1.local):
//      AMPLIFY_BACKEND_URL=... AMPLIFY_BACKEND_PUBLISHABLE_KEY=... node scripts/check-login.mjs
// 3. Delete both users, pass or fail:
//      aws amplifygen3 backend user delete --env preview --email check-a-$RUN@example.com --yes
//      aws amplifygen3 backend user delete --env preview --email check-b-$RUN@example.com --yes
import { createClientFromEnv } from '@aws-amplifygen3/backend-client-js';

const password = process.env.CHECK_LOGIN_PASSWORD;
const run = process.env.CHECK_LOGIN_RUN;
if (!password || !run) throw new Error('Set CHECK_LOGIN_PASSWORD and CHECK_LOGIN_RUN as in step 1.');

async function user(tag) {
  const backend = createClientFromEnv(); // in Node each client is its own session
  const email = `check-${tag}-${run}@example.com`;
  const { error } = await backend.auth.signIn.email({ email, password });
  if (error) throw new Error(`${email}: ${error.code ?? ''} ${error.message}`);
  console.log('signed in as test user:', email);
  return backend;
}

const a = await user('a');
const b = await user('b');
const insert = await a
  .from('household_profiles')
  .insert({ label: 'check', locale: 'en', share_code: 'ss1.e30', left_out: ['community'] })
  .select('id, owner_id');
if (insert.error) throw new Error(`${insert.error.code} ${insert.error.message}`);
try {
  const own = (await a.from('household_profiles').select('id')).data?.length;
  const other = (await b.from('household_profiles').select('id')).data?.length;
  const otherDelete = (await b.from('household_profiles').delete().eq('id', insert.data[0].id).select('id')).data?.length ?? 0;
  const anonRead = await createClientFromEnv().from('household_profiles').select('id');
  const anonBlocked = anonRead.error?.code === '42501';
  const ok = own === 1 && other === 0 && otherDelete === 0 && anonBlocked;
  console.log({ own, other, otherDelete, anonBlocked }, ok ? 'OK' : 'FAIL');
  process.exitCode = ok ? 0 : 1;
} finally {
  if (insert.data?.[0]) await a.from('household_profiles').delete().eq('id', insert.data[0].id);
}
