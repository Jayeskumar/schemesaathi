# SchemeSaathi (திட்டத் துணை)

A Tamil and English web app that helps a low-income family in Tamil Nadu see which central and state welfare schemes fit them, which papers to carry, and which official page to trust.

**Category:** `#social-good`

**Live URL:** [LIVE URL — add this after the first Amplify deploy]

**Not a government website.** Figures were checked on 8 December 2026 against the linked official pages. If a page and this app disagree, the official page wins. Applying on a government site is free. Do not pay anyone to submit an application.

![Tamil home screen on a phone](docs/screenshots/01-welcome-mobile.png)

## Who it is for

A specific test case ships with the app: a 34-year-old widow, an agricultural labourer in Virudhunagar, family income under ₹1.2 lakh, priority ration card. She is a composite used to test the rules, labelled in the app as a sample family. For her the app shows the Chief Minister’s health card and the ₹1,200 widow pension, and it explains why the ₹1,000 Magalir Urimai payment is not added on top.

You can run the questions for someone else in the same household. A daughter in college from a government school is a different set of schemes from her mother.

## Run it locally

Requirements: Node.js 22.12 or newer (the Amplify build runs Node.js 24), npm.

```bash
npm ci
npm test
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The page is Tamil first. English is one tap. No AWS account is needed for the questions, the results, the checklist, sharing, saving on the phone, or the offline copy.

`npm run build` type-checks, builds with Vite, writes the static pages for readers without JavaScript (`scripts/prerender.mjs`), then the service worker (`scripts/build-sw.mjs`). `npm run preview` serves `dist/`.

Without `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` the build is the on-phone app: sign-in, the account copy, catalog updates and the counter are switched off and say so, and the page never calls out. Amplify sets both variables on every deployment, and `aws amplifygen3 local run` sets them for the local stack.

## What the app does

1. Four short screens: place and person, work and income, studies, home.
2. An explainable match. Each card says why it appeared, and whether it fits the written rule or still needs the office.
3. Badges for cash, insurance, a service, savings, wages, a scholarship, or a house. Insurance is not described as a grant.
4. “Confirm this figure” when sources disagree or a number changes on a schedule.
5. Simpler words written by hand from the cited page. Read aloud uses the phone’s own voice. There is no AI call.
6. One checklist for every paper, a share link with no account, and print.
7. Works offline once opened: a service worker keeps the app and the scheme list on the phone.
8. An optional account keeps a copy of a profile for another phone. Community, disability, pregnancy and marital answers stay out of it unless the person ticks a box.
9. A public counts page (`#impact`) built from a counter that stores no personal data.
10. `/schemes.html`, written at build time, lists all 38 schemes with official links and sources in Tamil and English, as plain HTML, for search engines, old phones and anyone without JavaScript.

Screenshots from a local run are in [docs/screenshots](docs/screenshots). They show the Gen 2 build of 8 December; the screens are the same apart from the account panel.

## Architecture

```mermaid
flowchart LR
  phone[Phone browser]
  sw[Service worker cache]
  match[Tested matcher and bundled catalog]
  cdn[Amplify CDN: Vite build, schemes.html, sw.js]
  api[Gen 3 backend: sign-in at /auth, Data API at /rest]
  db[(Postgres with row level security)]
  phone --> match
  phone --> sw
  sw --> cdn
  phone -. only when needed .-> api
  api --> db
```

| Piece | Role |
| --- | --- |
| Vite + React | Mobile-first UI. Tamil and English. System Tamil fonts, so the page does not download a webfont. |
| `src/engine` | Pure functions: income bands, scheme rules, share codes, the deduped checklist, what the account copy leaves out, impact events. Covered by Vitest. |
| `src/data/schemes` | 38 real schemes. Each has a source URL, a reviewed date and a certainty flag. |
| `amplify.jsonc` | Amplify Gen 3 app: `npm ci`, `npm run build`, publish `dist`. Email and password sign-in with email verification. |
| `migrations/` | The database: five tables, each with its grants, row level security and policies in the same file. |
| `@aws-amplifygen3/backend-client-js` | Sign-in and Data API calls, loaded as a separate chunk only when needed. |
| `src/offline`, `scripts/build-sw.mjs` | The service worker and its tested routing rules. |
| `src/prerender`, `scripts/prerender.mjs` | Static HTML and the Content Security Policy written at build time. |

The match never waits for the network. The catalog travels with the page, so a phone that loaded the site on the bus still runs the questions when the signal drops. When a deployed backend has newer wording from a catalog editor, the screen uses it and says so; the rules, categories and papers stay the tested bundled ones, and a changed official link is accepted only on the same host or a `.gov.in` / `.nic.in` host.

There is no AI route: a generated benefit amount is a harm, and models bill outside the Basic plan.

### Who can read and write what

The publishable key is in every visitor’s browser, so the database’s grants and policies decide everything. `test/backend/rls.test.ts` runs the real migrations in PGlite (an in-process Postgres) and checks each row of this table as a visitor, two different users and an editor.

| Table | Visitor (`anon`) | Signed in | Catalog editor |
| --- | --- | --- | --- |
| `household_profiles` | nothing | own rows only: read, add, change, delete; at most 12; owner set by the database | same |
| `schemes` | read | read | add, change, delete; `updated_by` stamped by the database |
| `catalog_meta` (one row) | read | read | change version and review date |
| `catalog_editors` | nothing | own row only, read | same (rows added by the owner with `db query`) |
| `impact_events` | add a row for today | add a row for today | same |
| `impact_summary()` | totals; districts and schemes only from 5 counts up | same | same |

Nobody can read `impact_events` rows through the Data API. A row there holds an event name, a scheme id or a district (never both), and the IST date: no user id, no device id, no answers, no time of day.

### When the app talks to the backend

The Basic plan pauses a backend after 7 days unused, or when its monthly backend-compute (BCU) allowance runs out, and each wake costs compute. So a plain visit never calls the backend. It is called only:

- when someone signs in, or opens the app on a phone where they signed in before, or returns from an email link;
- on the results screen: one small check a day for newer catalog wording (one row, then the scheme rows only if it moved), and one batched insert of counts a few seconds after the results, or when the page is hidden;
- when someone opens the counts page.

If the backend is paused or unreachable, the app keeps working from the phone and says what is waiting.

### Privacy

- Answers stay on the phone. The answers on screen are kept for this tab only, not in the address bar; a share link carries them only when the person presses Share, and the screen says so.
- The account copy leaves out community, disability, pregnancy and marital answers unless the person ticks a box; the other phone then asks those questions again instead of quietly showing fewer schemes.
- The counter is off when the person unticks it or the browser sends Global Privacy Control or Do Not Track. The built-in sample families are never counted.
- “Delete everything on this phone” removes saved families, the answers on screen, the sign-in, cached wording and the counting choice. Profiles in the account can be deleted one by one or all at once from the account panel. Removing the sign-in itself needs the project owner (`aws amplifygen3 backend user delete`); the app says so.
- Static hosting cannot send security headers, so the pages carry a Content Security Policy `<meta>`: only this site’s scripts, styles and worker run, and connections go only to this site and its backend.

## Deploy

Every command that needs an AWS account is in [docs/DEPLOY_CHECKLIST.md](docs/DEPLOY_CHECKLIST.md), in order: install the CLI and the Amplify skill, optionally run the local stack with Docker, deploy to `preview`, add yourself as a catalog editor, connect GitHub, and deploy to `production` last.

## Dataset

Thirty-eight schemes, grouped as health, pensions, women and girls, school meals, education, farmers, housing, and work. Sources are government sites and government PDFs, including:

- [Kalaignar Magalir Urimai Thogai](https://kmut.tn.gov.in/about-kmut.html) and the 14 May 2026 state press release on the ₹1,000 payment
- [CMCHIS eligibility](https://www.cmchistn.com/eligibility), including G.O. (Ms) No. 560 of 16 December 2021
- [Revenue policy note 2026-27](https://cms.tn.gov.in/cms_migrated/document/docfiles/revenue_e_pn_2026_27.pdf) for pensions, family relief, and the farmers’ security scheme
- [Social Welfare citizen’s charter 2025](https://cms.tn.gov.in/cms_migrated/document/docfiles/swwe_e_cc_2025_26.pdf) for Pudhumai Penn, Tamizh Pudhalvan, the breakfast scheme, and the girl-child deposit
- [PM-KISAN revised guidelines](https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines(English).pdf)
- [National Scholarship Portal](https://scholarships.gov.in/), [PM Vishwakarma](https://pmvishwakarma.gov.in/Home/HowToRegister), [VB-G RAM G, which replaced MGNREGA](https://vbgramg.dord.gov.in/), [PMAY-G](https://pmayg.dord.gov.in/)

Amounts that move (crop-insurance seasons, the rural job-guarantee wage, insurance premiums, the Sukanya interest rate) are marked partial or omitted on purpose. A GitHub Actions job (`.github/workflows/source-links.yml`) checks every official link each Monday and opens an issue when one is clearly broken.

## Cost

The app is built for the Amplify **Basic plan**, which AWS describes as $0 a month: when an allowance runs out, that resource pauses until the next month instead of billing. Nothing else in the design is billable: no S3, no Bedrock, no custom domain, no SES, no NAT gateway.

| Basic plan allowance (Amplify pricing page, December 2026) | How this app uses it |
| --- | --- |
| CDN: 1 million requests and 100 GB a month | One static site. A first visit downloads about 135 KB compressed for the app and about 30 KB for the offline scheme list (measured on this build); later visits come from the phone’s cache. |
| Compute for builds and server code: 5 vCPU-hours a month | No server code. Builds only. |
| Backend compute: 100 BCU-hours a month per backend; paused after 7 days unused | Called only on sign-in, results and the counts page (see above). The app works while it is paused. |
| Database storage: 2 GB-months per account | Kilobytes: scheme text, profiles, counts. |
| Auth email: 100 a day per account and Region, English, Spanish or Chinese templates | Verification emails. They arrive in English; the app tells the person before they sign up. |

Check the current figures on the pricing page before you rely on them, and set a **$1 monthly budget alarm** before the first deploy. Fill the real bill into the article from the AWS invoice and the Amplify usage page, not from this table.

## Repository map

| Path | What it is |
| --- | --- |
| `amplify.jsonc` | The Gen 3 app definition. |
| `migrations/` | Postgres schema, grants and row level security. Never edit one after it has been applied; add a new one. |
| `src/` | The web app. `src/lib/db.types.ts` types the tables until `gen-types` can regenerate it. |
| `test/backend/` | Offline checks of `amplify.jsonc` and the migrations, and the row level security tests. |
| `scripts/` | Build steps, the link checker, and `check-login.mjs` (a two-user check against a real backend). |
| `docs/ARTICLE.md` | The submission article, first person. |
| `docs/DEMO_SCRIPT.md` | A demo under three minutes. |
| `docs/DEPLOY_CHECKLIST.md` | Every step that needs an AWS account, with the exact commands. |
| `docs/agent-toolkit-proof/` | How the Amplify skill was used, and what to add from your own machine. |
| `docs/screenshots/` | Phone and desktop shots from a local run. |

## Tests

```bash
npm test
```

The tests lock the sample widow’s result: health card and widow pension in, PM-KISAN and Magalir Urimai out, girl-child protection marked as a check rather than cash in hand. They also lock the share code, a single Aadhaar row on the checklist, the rule that simpler words stay authored, the account copy’s left-out answers, the impact rows, the offline cache rules, the catalog-wording checks, the static pages, and every database policy above.

## Licence

MIT. Copyright 2026 Jayeskumar M. See [LICENSE](LICENSE).
