import { defineAuth } from '@aws-amplify/backend';

/**
 * Email sign-in is optional. Families can use the matcher with no account.
 * The catalog-editors group may publish scheme records. Create the group
 * here so `allow.group('catalog-editors')` has a real Cognito group.
 * MFA stays off: a code-by-SMS flow needs a paid SMS path and is a poor fit
 * for a free-tier, low-bandwidth demo.
 */
export const auth = defineAuth({
  loginWith: { email: true },
  groups: ['catalog-editors'],
});
