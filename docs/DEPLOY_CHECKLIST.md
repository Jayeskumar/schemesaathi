# Deploy checklist

Do these steps yourself. The build environment did not create an AWS account, did not enter a card, and did not deploy.

Budget for a mistake: create a **$1 USD monthly budget alarm** before you connect Amplify. The architecture is meant to stay inside the free tier. A card is still required by AWS to open an account. A forgotten NAT gateway or a Bedrock call is how a free-tier demo becomes a bill. This repo has neither.

Region for the app: **ap-south-1 (Mumbai)**. It is the closest public region to Tamil Nadu.

## 1. AWS account

1. Open [https://aws.amazon.com/free/](https://aws.amazon.com/free/) and choose create an account.
2. Use an email you control. Account name: `SchemeSaathi`.
3. Contact address: your address in Tamil Nadu, India.
4. Support plan: **Basic (free)**.
5. Identity verification will ask for a payment method. Use your own card. Do not use anyone else’s.
6. After the account exists, sign in as root once: turn on multi-factor authentication for the root user, then create an IAM admin user for daily work and sign out of root. AWS documents this under “Secure the root user.”
7. In Billing, create a budget named `schemesaathi-guard` with a $1 monthly actual-cost alert to your email.
8. Set the console region to **Asia Pacific (Mumbai)**.

## 2. Put the code on GitHub

The competition asks for a GitHub link. This project was written in a private draft repository. Create a **new public** GitHub repository named `schemesaathi` only when you are ready for the code to be public. Do not publish it before you have read the dataset disclaimer in the README.

```bash
git remote add github git@github.com:YOUR_USER/schemesaathi.git
git push -u github cursor/schemesaathi-amplify-2176:main
```

Use `main` as the branch Amplify builds. The app’s `amplify.yml` is on that branch.

## 3. Amplify Hosting, the console path

This is the path to follow unless you are comfortable with IAM JSON. It creates the same Gen 2 backend the skill describes: one service role, then a release build that runs `npx ampx pipeline-deploy`.

1. In the Mumbai region, open **AWS Amplify**.
2. Choose **Create new app** / **Host web app**.
3. Select **GitHub** and authorize the GitHub account that owns `schemesaathi`.
4. Pick the repository and the branch `main`.
5. Amplify detects `amplify.yml`. Confirm:
   - Backend build runs `npm ci` and `npx ampx pipeline-deploy --branch $AWS_BRANCH --app-id $AWS_APP_ID`.
   - Frontend build runs `npm run build`.
   - Artifacts: base directory `dist`.
6. When asked for a service role, choose **Create and use a new service role**. The role needs `AmplifyBackendDeployFullAccess` so the Gen 2 backend can deploy. Amplify attaches this when it creates the role.
7. Save and deploy. The first build creates Cognito, AppSync, and DynamoDB. It often takes several minutes.
8. Open the build log. The backend phase must finish before the frontend phase. A blank site usually means the artifact directory was not `dist`. This file already sets `dist`.
9. Copy the `https://main.xxxx.amplifyapp.com` URL into:
   - the top of `README.md` where it says `[LIVE URL]`
   - `docs/ARTICLE.md`
   - `docs/DEMO_SCRIPT.md`
10. Open the URL on a phone. You should see the Tamil home screen with no account required.

## 4. The same deploy from the CLI

Use this only if you prefer the commands in the Amplify skill’s `gen2-hosting.md`. Replace the GitHub URL and the token. `gh auth token` works if the GitHub CLI is logged in.

```bash
aws sts get-caller-identity
APP_ID=$(aws amplify create-app --name schemesaathi \
  --repository "https://github.com/YOUR_USER/schemesaathi" \
  --access-token "$(gh auth token)" \
  --region ap-south-1 \
  --query 'app.appId' --output text)

ROLE_NAME="AmplifyBackendRole-${APP_ID}"
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
APP_ARN=$(aws amplify get-app --app-id "$APP_ID" --region ap-south-1 --query 'app.appArn' --output text)

aws iam create-role --role-name "$ROLE_NAME" --assume-role-policy-document "$(jq -n \
  --arg acct "$ACCOUNT" --arg arn "${APP_ARN}/branches/*" \
  '{Version: "2012-10-17", Statement: [{Effect: "Allow", Principal: {Service: "amplify.amazonaws.com"},
    Action: "sts:AssumeRole", Condition: {StringEquals: {"aws:SourceAccount": $acct}, ArnLike: {"aws:SourceArn": $arn}}}]}')"

aws iam attach-role-policy --role-name "$ROLE_NAME" \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmplifyBackendDeployFullAccess

ROLE_ARN=$(aws iam get-role --role-name "$ROLE_NAME" --query 'Role.Arn' --output text)
aws amplify update-app --app-id "$APP_ID" --region ap-south-1 --iam-service-role-arn "$ROLE_ARN"
aws amplify create-branch --app-id "$APP_ID" --region ap-south-1 --branch-name main
aws amplify start-job --app-id "$APP_ID" --region ap-south-1 --branch-name main --job-type RELEASE
aws amplify list-jobs --app-id "$APP_ID" --region ap-south-1 --branch-name main --query 'jobSummaries[0].status'
```

Wait until the status is `SUCCEED`. The visit URL is in the Amplify console for that branch. Do not invent the URL from the app id.

## 5. Optional sign-in check

1. On the live site, open a result and create an account with your email.
2. Cognito’s default email can land in spam. The code is the confirmation.
3. Save a profile. In the Amplify console, or in DynamoDB, you should see a `HouseholdProfile` row owned by that user. Another visitor must not see it.
4. To publish scheme text from the app, open Cognito, find the user pool created for this app, and add your user to the group **catalog-editors**. Sign out and sign in again. The button “Publish the catalog” appears only for that group. Visitors can read schemes. They cannot write them.

## 6. After it is live

1. Put the URL in the article, the README, and the demo script. Record the video from the live URL, not from localhost.
2. The API key used for public scheme reads expires **365 days** after the first deploy. Put a calendar reminder to rotate it in Amplify before that day. If it expires, the app falls back to the catalog shipped in the page and shows the network banner.
3. Watch the budget email for the first week. A quiet app with a few judges should stay at $0. If it does not, stop the Amplify app and read the bill before you change code.
4. Custom domain and SES email are optional and can cost money. Leave them off for judging.

## 7. Roll back

Push a revert to `main`, or in the Amplify console redeploy the previous successful job. A frontend rollback does not delete DynamoDB profiles.
