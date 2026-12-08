import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/**
 * Scheme records are public reads (the information is already on government
 * sites). Household profiles are private to the signed-in owner.
 * There is no Amplify AI route: benefit text is authored from cited pages.
 * A generation route would call Amazon Bedrock, which is metered, and a
 * wrong rupee amount is worse than a short static sentence.
 */
const schema = a.schema({
  SchemeRecord: a
    .model({
      schemeKey: a.string().required(),
      catalogVersion: a.integer().required(),
      category: a.string().required(),
      sourceUrl: a.string().required(),
      payload: a.json().required(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['read']),
      allow.group('catalog-editors'),
    ]),

  HouseholdProfile: a
    .model({
      label: a.string().required(),
      locale: a.string().required(),
      answersJson: a.string().required(),
      shareCode: a.string(),
    })
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
    apiKeyAuthorizationMode: {
      expiresInDays: 365,
    },
  },
});
