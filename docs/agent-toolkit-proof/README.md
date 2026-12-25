# Agent Toolkit proof

SchemeSaathi was built with the AWS Agent Toolkit skill `aws-amplify`. This folder records how, in two parts: the first build on Amplify Gen 2 (8 December 2026), and the port to Amplify Gen 3 (25 December 2026). Each part says what was run and what was not.

Skill source: [aws/agent-toolkit-for-aws](https://github.com/aws/agent-toolkit-for-aws), file [`plugins/aws-core/skills/aws-amplify/SKILL.md`](https://github.com/aws/agent-toolkit-for-aws/blob/main/plugins/aws-core/skills/aws-amplify/SKILL.md). (The earlier version of this note linked `skills/core-skills/aws-amplify/SKILL.md`, which is not the path in the repository.)

## Still to add from your own computer

The judges will want proof from the machine you build and deploy from. After step 2 of [the deploy checklist](../DEPLOY_CHECKLIST.md):

1. `install.txt`: the output of `aws --version`, `aws agent-toolkit add-skill --skill-name aws-amplify` and `aws agent-toolkit list-installed-skills`, with account ids and emails removed, and a screenshot of the same terminal.
2. `session-excerpts.md`: short excerpts from your agent sessions that show the skill loading (for example the agent reading `SKILL.md` and `references/backend-add.md`) and the `aws amplifygen3` commands it ran.
3. `commands.md`: each `aws amplifygen3` command you ran, why, and which reference guided it. The checklist names the reference for every step.

## Part 2: the Gen 3 port (25 December 2026)

The competition asks for the new Amplify, so the backend moved from Gen 2 (Cognito, AppSync, DynamoDB) to Gen 3 (Postgres with row level security, a Data API and Better Auth sign-in, on the Basic plan).

**How the skill was used.** The skill was not installed on the computer that wrote the port. Its reference files were read from the public repository at commit `554ab0a7d67c5f12181c09873c1cf19afa3b270a` and followed as written. No `aws` command was run, no AWS account was used, and nothing was deployed: every step that needs an account is in the deploy checklist, for you to run with the skill installed on your machine.

**What was checked without an account.** `amplify.jsonc` is validated against the skill’s rules by `test/backend/config.test.ts`. The five migrations run in PGlite, an in-process Postgres, with a stand-in for the platform’s roles and `auth.uid()`; `test/backend/rls.test.ts` then checks every policy as a visitor, two users and an editor. PGlite reports PostgreSQL 19 (development); the deployed backend runs PostgreSQL 17, so the first `local run` or `deploy` is still the real test.

| Reference | What the port does because of it |
| --- | --- |
| `SKILL.md` | Gen 3 only, no Gen 2 commands mixed in. Production deploys and deletes wait for the owner’s yes. |
| `references/backend-add.md`, `backend-start.md` | An existing frontend gains a backend: a `backend` block in `amplify.jsonc` and a `migrations/` folder; `.secrets/` and `amplify.local.json` are gitignored. `local backend add` is not needed and would rewrite `amplify.jsonc`. |
| `references/backend-auth-config.md`, `backend-auth-signup-email.md` | `backend.auth` keeps `emailAndPassword.enabled` (a written block replaces the defaults) and turns on `requireEmailVerification`. No wildcard origins. Auth emails come only in English, Spanish or Chinese, so the app tells Tamil readers the email will be in English. |
| `references/backend-migrations-create.md` | One file per table, named `<UTC timestamp>_<description>.sql`; each creates the table, grants, enables RLS and adds its policies. Owner columns are `text default auth.uid() references auth."user"(id) on delete cascade`. Migrations are LF-only (`.gitattributes`) because applied files are checksummed. |
| `references/backend-auth-grants-rls.md`, `backend-auth-policies.md` | `(select auth.uid())` in every policy. Owner-only `household_profiles`. Public-read catalog with an editors table. Public counts over unreadable rows through a `security definer` function with `set search_path = ''`, as the skill’s pattern for “public counts over private rows”. A cap on profiles moved to a trigger after a self-referencing policy caused infinite recursion. |
| `references/backend-sdk-client.md`, `backend-sdk-auth.md`, `backend-page-with-login.md` | `@aws-amplifygen3/backend-client-js`, Vite `define` for `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY`, error handling by `error.code`, the two-user check in `scripts/check-login.mjs`. |
| `references/backend-migrations-seed-types.md` | `src/lib/db.types.ts` is hand-written in the generated shape until `local gen-types --output-file src/lib/db.types.ts` can run. |
| `references/backend-environments.md` | The Basic plan pauses an unused backend and one out of BCU-hours, so the app wakes the backend only on sign-in, results and the counts page, and works while it is paused. |
| `references/core-routes.md`, `deployment-deploy.md` | Static hosting sets no response headers, so the Content Security Policy is a `<meta>` tag written at build time. The app uses hash routes, so no `spa_fallback` is needed. |
| `references/getting-started.md`, `pull-request-deployments.md` | The deploy order in the checklist: name check, `deploy` to preview, checks, git connection with fork PR deploys off, production last. |

## Part 1: the Gen 2 build (8 December 2026)

This is the record from the first build, kept as it happened. It ran on a cloud development machine with the skill installed for Cursor; that machine is not yours, so the install from your own computer (above) is the proof to submit.

AWS CLI 2.43.4 was installed for the user account. Auto-detect found no agent on `PATH`:

```text
aws agent-toolkit add-skill --skill-name aws-amplify
An error occurred (ParamValidation): No supported AI coding agents found.
```

Installing for Cursor explicitly succeeded:

```text
aws agent-toolkit add-skill --skill-name aws-amplify --agent cursor --region us-east-1 --no-sign-request
aws-amplify is already installed (v3) at /home/ubuntu/.cursor/skills/aws-amplify.
```

Following the skill’s decision table for a project that used `npx ampx`, that build used the Gen 2 references (`gen2.md`, `gen2-auth-backend.md`, `gen2-data-schema.md`, `gen2-data-client.md`, `gen2-hosting.md`). `npx ampx sandbox` was not run and nothing was deployed. Part 2 replaced that backend.

## Official pages

- [Deploy with AI coding agents](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html)
- [Agent Toolkit skills](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/skills.html)
- [aws agent-toolkit in the CLI](https://docs.aws.amazon.com/cli/latest/reference/agent-toolkit/)
