# Deploy checklist (Amplify Gen 3)

Do these steps yourself, on your own computer. The code was written and tested without an AWS account: no account was created, no card entered, nothing deployed, and no `aws` command was run. Commands below follow the `aws-amplify` skill’s references (named in brackets) from [aws/agent-toolkit-for-aws](https://github.com/aws/agent-toolkit-for-aws); when you run them through your coding agent with the skill installed, it reads the same references and stops for your yes before production deploys and deletes.

Plan: the Amplify **Basic plan** ($0; allowances pause instead of billing). Region: try **ap-south-1 (Mumbai)** first; step 2 checks whether Amplify Gen 3 is offered there.

## 0. Before anything

1. Create the AWS account yourself, with your own email and payment method, and turn on MFA for the root user. Do the daily work as an IAM identity, not root.
2. In AWS Budgets, create a **$1 monthly cost budget** with an email alert.
3. Bookmark the Amplify usage page: <https://console.aws.amazon.com/amplifygen3/plan/usage>.

## 1. Tools on your computer

```bash
aws --version                 # AWS CLI v2, latest. Update it if older or if a command says "invalid choice"
node --version                # 22.12 or newer
aws login                     # or your usual credential setup
aws sts get-caller-identity   # shows which account and identity you are using
export AWS_REGION=ap-south-1  # PowerShell: $env:AWS_REGION = "ap-south-1"
```

Optional: `aws amplifygen3 telemetry disable` turns off the CLI’s anonymous usage data.

## 2. The Amplify skill, and the proof for the judges

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
aws agent-toolkit list-installed-skills
```

If it says no supported agent was found, pass `--agent` with the agent you use (`aws agent-toolkit add-skill help` lists the names). Copy the output of these three commands (`aws --version` too) into `docs/agent-toolkit-proof/install.txt`, with account ids and emails removed, and take a screenshot of the same terminal.

Then check the region and the app name:

```bash
aws amplifygen3 app list                    # "No apps found..." in a new account. "not available in the Region" means pick another region
aws amplifygen3 app get --app schemesaathi  # should say not found; if an app exists that you did not make, stop and choose another "name" in amplify.jsonc
```

[getting-started.md, core-app.md]

## 3. Get the code and check it

```bash
git clone https://github.com/Jayeskumar/schemesaathi.git
cd schemesaathi
git checkout gen3-port      # or main, once gen3-port is merged
npm ci
npm test                    # 98 tests, including the row level security tests
npm run build
```

## 4. Optional: the local stack (needs Docker Desktop)

Skip this if you do not want Docker; step 5 works without it.

```bash
aws amplifygen3 local run                     # starts Postgres, sign-in, the Data API and Mailpit, applies migrations, then `npm run dev`
aws amplifygen3 local db lint --level error   # must report no errors
aws amplifygen3 local gen-types --output-file src/lib/db.types.ts
git diff src/lib/db.types.ts && npx tsc --noEmit
```

Do **not** run `aws amplifygen3 local backend add`: `amplify.jsonc` already has its `backend` block and `migrations/` exist, and that command rewrites `amplify.jsonc`. If you run it anyway, restore `backend.auth` with `git checkout amplify.jsonc`.

Sign up in the dev server page `local run` opens; the verification email lands in Mailpit (its URL is printed by `local run`). To run the two-user check in `scripts/check-login.mjs`, follow the steps at the top of that file with `local backend user create` / `local backend user delete`. [backend-local-run.md, backend-auth-grants-rls.md, backend-migrations-seed-types.md, backend-page-with-login.md]

## 5. First deploy: preview

```bash
git status                  # the deploy uploads the working tree as it is, minus .gitignore paths
aws amplifygen3 deploy      # preview. Creates the app and its backend, applies migrations/, prints the Visit URL
```

Check it:

```bash
aws amplifygen3 app get --app schemesaathi --output json   # Backend.Status should be READY
aws amplifygen3 migration list --env preview               # all five migrations applied
aws amplifygen3 db lint --env preview --level error
aws amplifygen3 backend info -e preview --output json      # BackendUrl and PublishableKey (a client-safe key, still keep it out of files)
```

Open the Visit URL on a phone: the Tamil home screen, no account needed. Then:

1. Open a result, create an account in the account panel, open the link in the verification email (it arrives in English), and sign in.
2. Keep a copy in the account. On a second browser, sign in and open it: the community, disability, pregnancy and marital questions are asked again.
3. Open `#impact` after a few results: totals appear; a district or scheme appears only from 5 counts up.
4. With the backend URL and publishable key from `backend info`, run the two-user check in `scripts/check-login.mjs` against preview, following its header, and delete the two test users afterwards.

[deployment-deploy.md, backend-add.md, backend-endpoint.md]

## 6. Make yourself a catalog editor (preview)

After you have signed up on the preview site:

```bash
id=$(aws amplifygen3 backend user get --env preview --email YOUR_EMAIL --query Id --output text)
aws amplifygen3 db query "insert into public.catalog_editors (user_id) values ('$id')" --env preview
```

Sign in again. **Publish the catalog** appears. Press it once to copy the 38 bundled schemes into the `schemes` table. Visitors keep seeing the bundled copy until then, and afterwards only wording changes take effect. [backend-auth-policies.md]

## 7. Deploy from GitHub

The repository is already public. Connect it (this asks you to authorise the Amplify GitHub App in the browser):

```bash
aws amplifygen3 env edit --env preview --deploy-on-fork-pull-request disable
aws amplifygen3 app edit --git . --git-branch main
```

Pushes to `main` then deploy `production`; other branches and pull requests deploy `preview`, each git branch with its own empty database. A pull request that changes one figure gives a preview URL to check before merging. [getting-started.md, pull-request-deployments.md, backend-add.md]

## 8. Production, last

Only when preview works end to end:

```bash
aws amplifygen3 deploy -e production
```

Production gets its own empty database and its own users: sign up again there, repeat step 6 with `--env production`, and press **Publish the catalog** once. Put the production Visit URL into the top of `README.md`, `docs/ARTICLE.md` and `docs/DEMO_SCRIPT.md`, and record the video from that URL.

## 9. While judging runs

- Once a week: `aws amplifygen3 app get --app schemesaathi` and look at BCU-hours this month and the backend status.
- On the Basic plan an unused backend pauses after 7 days. The app keeps working on phones; sign-in, the account copy and the counts wait. Bring it back with `aws amplifygen3 backend resume`. If it paused because the month’s BCU-hours are used up, it cannot resume until the 1st (UTC). [backend-environments.md]
- Auth emails: 100 a day per account and Region on the shared sender.
- If the weekly link check opens an issue, check the department’s site by hand before changing a link in `src/data/schemes`.

## 10. Removing an account someone asks to delete

The app lets people delete their saved profiles. To remove the sign-in itself (their profiles go with it; the command asks y/N and cannot be undone):

```bash
aws amplifygen3 backend user delete --env production --email THEIR_EMAIL
```

## 11. Roll back

Push a revert to `main`, or redeploy the previous good deployment from the Amplify console. A frontend rollback does not touch the database. Never edit a migration that has been applied: write a new one with `aws amplifygen3 local migration create --description "..."`. [backend-migrations-applied.md]
