# Agent Toolkit proof

This build used the AWS Agent Toolkit skill `aws-amplify`, version **v3**, installed with the AWS CLI.

## What was installed here

On 8 December 2026 the build environment had no AWS CLI. AWS CLI **2.43.4** was installed for the user account (not system-wide). The skill catalog is a public endpoint and did not need AWS account keys.

Auto-detect failed in this environment because no supported agent binary was on `PATH`:

```text
aws agent-toolkit add-skill --skill-name aws-amplify
An error occurred (ParamValidation): No supported AI coding agents found.
```

Installing for Cursor explicitly succeeded. A second run confirmed it was already there:

```text
aws agent-toolkit add-skill --skill-name aws-amplify --agent cursor --region us-east-1 --no-sign-request
aws-amplify is already installed (v3) at /home/ubuntu/.cursor/skills/aws-amplify.

aws agent-toolkit list-installed-skills --region us-east-1 --no-sign-request
{
  "skills": [
    { "agent": "Cursor", "name": "aws-amplify", "path": "/home/ubuntu/.cursor/skills/aws-amplify/SKILL.md" }
  ]
}
```

The installed skill’s metadata file is `{"version":"v3"}`. `npx ampx --version` in this repo printed **1.10.1**.

## How the skill shaped the app

The skill’s decision table says: if the project uses `amplify/backend.ts`, `defineAuth`, `defineData`, or `npx ampx`, answer as **Gen 2** and do not mix in `aws amplifygen3`. The competition brief asked for Gen 2, Cognito, AppSync, and DynamoDB, so that is the path that was followed.

References read from the installed skill, and what they changed:

| Reference | What the app does because of it |
| --- | --- |
| `SKILL.md` | Gen 2, not Gen 3. No mixed CLIs. |
| `references/gen2.md` | React + Vite, npm, `userPool` as the default auth mode, `allow.owner()` for private data. |
| `references/gen2-scaffolding.md` | `amplify/` next to `src/`. `amplify_outputs.json` is generated and gitignored. Backend dependencies installed with npm. `package.json` name is `schemesaathi` so a sandbox name will not collide. |
| `references/gen2-auth-backend.md` | Email sign-in. Group `catalog-editors`. Guest Identity Pool access turned off, because public reads use an API key. |
| `references/gen2-data-schema.md` | `SchemeRecord` is `allow.publicApiKey().to(['read'])` plus the editor group. `HouseholdProfile` is `allow.owner()`. `apiKeyAuthorizationMode` is set because a public rule without it fails the deploy. Calls that read schemes pass `{ authMode: 'apiKey' }`. |
| `references/gen2-data-client.md` | `generateClient` is created once, in the cloud module, only after `Amplify.configure`. JSON fields are written with `JSON.stringify`. Every call checks `errors`. |
| `references/gen2-hosting.md` | `amplify.yml` runs `npx ampx pipeline-deploy` and publishes Vite’s `dist`. |
| `references/gen2-frontend-config.md` | Configure once. See the exception below. |
| `references/gen2-ai.md` | Read, and deliberately not used. A generation route calls Amazon Bedrock, which is metered, and a wrong rupee amount is harmful. Simple Tamil is authored text. |

### Exception to the frontend reference

`gen2-frontend-config.md` says to import `amplify_outputs.json` and that the app cannot compile without it. This app loads that file at runtime and keeps working when it is absent. A family can run the matcher before any AWS account exists, and `npm test` / `npm run build` succeed in CI. When `pipeline-deploy` writes the file, the Vite build copies it into `dist`. Scheme reads then use the API key. Profiles still require sign-in.

### What was not run

`npx ampx sandbox` was not run. It creates billable AWS resources and needs credentials. No AWS account was created and no payment method was entered.

## Reproduce it on your machine

Do this on the computer you use for Cursor, so the skill is installed for your own agent as well as recorded here.

1. Install or update the AWS CLI to **2.35.0 or newer**. Check with `aws --version`. This step does not need an AWS account. Guide: [Installing the AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html).
2. Set a region so the toolkit command does not stop on `NoRegion`. You do not need access keys for `add-skill`:

   ```bash
   export AWS_DEFAULT_REGION=ap-south-1
   ```

3. Install the skill. On a normal Cursor install, omit `--agent` and the CLI detects Cursor. If it says no agent was found, pass `--agent cursor`.

   ```bash
   aws agent-toolkit add-skill --skill-name aws-amplify --no-sign-request
   aws agent-toolkit list-installed-skills --no-sign-request
   ```

4. Restart Cursor so it loads `~/.cursor/skills/aws-amplify/SKILL.md`.
5. In this repo, confirm the backend CLI resolves:

   ```bash
   npx ampx --version
   ```

6. Save a screenshot of `list-installed-skills` next to this file if the judges ask for a picture from your machine. The log above is the record from the machine that wrote the code.

Official pages used for these commands:

- [Deploy with AI coding agents](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html)
- [Agent Toolkit skills](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/skills.html)
- [aws agent-toolkit in the CLI](https://docs.aws.amazon.com/cli/latest/reference/agent-toolkit/)
- Skill source: [aws/agent-toolkit-for-aws](https://github.com/aws/agent-toolkit-for-aws/blob/main/skills/core-skills/aws-amplify/SKILL.md)
