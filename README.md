# SchemeSaathi (திட்டத் துணை)

A Tamil and English web app that helps a low-income family in Tamil Nadu see which central and state welfare schemes fit them, which papers to carry, and which official page to trust.

**Category:** `#social-good`

**Live URL:** [LIVE URL — add this after Amplify Hosting deploy]

**Not a government website.** Figures were checked on 8 December 2026 against the linked official pages. If a page and this app disagree, the official page wins. Applying on a government site is free. Do not pay anyone to submit an application.

![Tamil home screen on a phone](docs/screenshots/01-welcome-mobile.png)

## Who it is for

A specific test case ships with the app: a 34-year-old widow, an agricultural labourer in Virudhunagar, family income under ₹1.2 lakh, priority ration card. She is a composite used to test the rules, labelled in the app as a sample family. For her the app shows the Chief Minister’s health card and the ₹1,200 widow pension, and it explains why the ₹1,000 Magalir Urimai payment is not added on top.

You can run the questions for someone else in the same household. A daughter in college from a government school is a different set of schemes from her mother.

## Run it locally

Requirements: Node.js 22 or newer, npm.

```bash
npm ci
npm test
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The page is Tamil first. English is one tap. No AWS account is required for the questionnaire, the checklist, sharing, or saving a profile on this phone.

`npm test` runs the matcher, the share code, the checklist, and the “simple words” check. `npm run build` produces `dist/`.

A missing `amplify_outputs.json` is expected before the first sandbox or deploy. The dev server answers that request with `{"missing":true}`. The app then uses the catalog bundled in the page.

## What the app does

1. Four short screens: place and person, work and income, studies, home.
2. An explainable match. Each card says why it appeared, and whether it fits the written rule or still needs the office.
3. Badges for cash, insurance, a service, savings, wages, a scholarship, or a house. Insurance is not described as a grant.
4. “Confirm this figure” when sources disagree or a number changes on a schedule.
5. Simpler words written from the cited page. Read aloud uses the phone’s own voice. There is no paid AI call.
6. One checklist for every paper, a share link with no account, and print.
7. Optional Amplify sign-in to keep a profile on another phone.

Screenshots from a local run are in [docs/screenshots](docs/screenshots).

## Architecture

```mermaid
flowchart LR
  phone[Phone]
  match[Tested matcher]
  catalog[Catalog inside the page]
  hosting[Amplify Hosting]
  cognito[Cognito]
  appsync[AppSync]
  table[DynamoDB]
  phone --> match
  match --> catalog
  phone --> hosting
  hosting --> cognito
  hosting --> appsync
  appsync --> table
```

| Piece | Role |
| --- | --- |
| Vite + React | Mobile-first UI. Tamil and English. System Tamil fonts, so the page does not download a webfont. |
| `src/engine` | Pure functions. Income bands, scheme rules, share codes, the deduped checklist. Covered by Vitest. |
| `src/data/schemes` | 38 real schemes. Each has a source URL, a reviewed date, and a certainty flag. |
| Amplify Gen 2 Auth | Email sign-in in Cognito. Optional. Group `catalog-editors` may publish scheme text. |
| Amplify Gen 2 Data | `SchemeRecord` is public read with an API key. `HouseholdProfile` is owner-only. |
| Amplify Hosting | `amplify.yml` runs `npx ampx pipeline-deploy`, then `npm run build`, and publishes `dist`. |

The match does not call AppSync. Rural networks drop. The catalog travels with the page. When a deployed backend is reachable, a catalog editor’s newer wording can replace the bundled sentence, and the screen says so. The rules stay the tested ones.

Guest Identity Pool access is off. Public reads use the API key. Profiles use the user pool. There is no Bedrock route: a generated benefit amount is a harm, and Bedrock is not free-tier-safe.

Deploy steps, including the free-tier account and the service role, are in [docs/DEPLOY_CHECKLIST.md](docs/DEPLOY_CHECKLIST.md).

### Sandbox, when you have credentials

```bash
npx ampx sandbox
```

That writes `amplify_outputs.json` at the repo root. Restart `npm run dev`. The file is gitignored. Do not commit it. It contains an API key.

To publish the bundled catalog into DynamoDB, sign in as a user in the Cognito group `catalog-editors` and use **Publish the catalog**. Until you do, visitors still see the bundled copy.

## Dataset

Thirty-eight schemes, grouped as health, pensions, women and girls, school meals, education, farmers, housing, and work. Sources are government sites and government PDFs, including:

- [Kalaignar Magalir Urimai Thogai](https://kmut.tn.gov.in/about-kmut.html) and the 14 May 2026 state press release on the ₹1,000 payment
- [CMCHIS eligibility](https://www.cmchistn.com/eligibility), including G.O. (Ms) No. 560 of 16 December 2021
- [Revenue policy note 2026-27](https://cms.tn.gov.in/cms_migrated/document/docfiles/revenue_e_pn_2026_27.pdf) for pensions, family relief, and the farmers’ security scheme
- [Social Welfare citizen’s charter 2025](https://cms.tn.gov.in/cms_migrated/document/docfiles/swwe_e_cc_2025_26.pdf) for Pudhumai Penn, Tamizh Pudhalvan, the breakfast scheme, and the girl-child deposit
- [PM-KISAN revised guidelines](https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines(English).pdf)
- [National Scholarship Portal](https://scholarships.gov.in/), [PM Vishwakarma](https://pmvishwakarma.gov.in/Home/HowToRegister), [MGNREGA](https://nrega.nic.in/), [PMAY-G](https://pmayg.dord.gov.in/)

Amounts that move (crop-insurance seasons, the MGNREGA wage, insurance premiums, the Sukanya interest rate) are marked partial or omitted on purpose.

## Cost

Designed for the Amplify free tier. No NAT gateway, no Bedrock, no always-on server.

| Service | How this app uses it | What to expect |
| --- | --- | --- |
| Amplify Hosting | One static site, one bundle a little over 120 KB gzipped | Inside the published free-tier build minutes, storage, and data served, for judging traffic. Confirm the current numbers on the Amplify pricing page. |
| Cognito | Optional accounts | A handful of accounts stays inside the Cognito free tier. |
| AppSync | Scheme reads and profile saves | Far below the free-tier query allowance at this size. |
| DynamoDB | Those same rows | Inside the always-free 25 GB / 25 RCU / 25 WCU envelope. |

Set a **$1 monthly budget alarm** before the first deploy. The API key expires after 365 days; the checklist has the reminder. The article has a blank for the real bill. Fill that blank from the invoice, not from this table.

## Repository map

| Path | What it is |
| --- | --- |
| `amplify/` | Gen 2 auth and data. Deployed by `npx ampx`. |
| `src/` | The web app. |
| `docs/ARTICLE.md` | The 500-word submission article, first person. |
| `docs/DEMO_SCRIPT.md` | A demo under three minutes. |
| `docs/DEPLOY_CHECKLIST.md` | Account, GitHub, Amplify Hosting, rollback. |
| `docs/agent-toolkit-proof/` | How the Amplify skill was installed and which references guided the backend. |
| `docs/screenshots/` | Local phone and desktop shots, including validation and the offline result. |

## Tests

```bash
npm test
```

The tests lock the sample widow’s result: health card and widow pension in, PM-KISAN and Magalir Urimai out, girl-child protection marked as a check rather than cash in hand. They also lock the share code, a single Aadhaar row on the checklist, and the rule that simpler words stay authored.

## Licence

MIT. Copyright 2026 Jayeskumar M. See [LICENSE](LICENSE).
