import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';

/**
 * Gen 2 backend. The Amplify skill selects Gen 2 when the project uses
 * `amplify/backend.ts`, `defineAuth`, `defineData`, and `npx ampx`.
 * Do not add `amplify.jsonc` or `aws amplifygen3` commands here.
 *
 * Guest Identity Pool access stays off. Public scheme reads use the API key.
 * Profiles use the user pool. Nothing in this app needs an unauthenticated IAM role.
 */
const backend = defineBackend({
  auth,
  data,
});

const { cfnIdentityPool } = backend.auth.resources.cfnResources;
cfnIdentityPool.allowUnauthenticatedIdentities = false;
