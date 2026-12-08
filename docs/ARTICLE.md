# SchemeSaathi: the scheme was there. The family had not been told.

By Jayeskumar M, Tamil Nadu.

**Category: #social-good**

**Live app:** [LIVE URL — paste the Amplify URL after you deploy. Example shape: https://main.xxxxx.amplifyapp.com]

I am a solo developer in Tamil Nadu. The app I kept not building was a small one. A woman in a village should be able to stand at the taluk counter and say which scheme she is asking for, which paper she already has, and which official page she got the rule from. What she gets instead, too often, is a person who offers to “do the application” for a fee, and a list of schemes that may not fit her at all.

SchemeSaathi, திட்டத் துணை, is that counter conversation turned into a phone page. It is bilingual, Tamil and English. The person answers a short set of questions: district, age, gender, work, a rough income band, studies, and a few facts about the household such as widowhood, disability, a girl child, or cultivable land. Community is optional, and the screen says why: skip it and the app will not check caste-linked scholarships. The result is a list of central and Tamil Nadu schemes, each with the benefit in plain words, the papers, where to go in person, and the government URL. A checklist gathers the papers so Aadhaar is collected once, not once per scheme. The result can be shared to another phone with no account. Sign-in exists only so a saved profile can move to a second phone after the Amplify backend is deployed.

The specific person I built the rules around is a composite I can test, not a client I am pretending to have met. She is 34, a widow, an agricultural labourer in Virudhunagar, with a priority ration card and a family income under ₹1.2 lakh a year. For her, the matcher shows the Chief Minister’s health insurance card, up to ₹5 lakh of listed hospital treatment, and the destitute widow pension of ₹1,200 a month from the 2026-27 revenue policy note. It does not show PM-KISAN, because she does not hold land. It does not show the ₹1,000 Kalaignar Magalir Urimai Thogai on top of the pension. The official rule excludes families who already receive a social security pension, and the screen says that in one sentence. Two pension cards are not added together. That sentence is the product.

[Jayeskumar: if you sit with one real family or one anganwadi worker before you submit, replace this paragraph with what actually happened. How many minutes, which scheme they had not heard of, which paper they already had in a plastic cover. Do not invent a person or a number.]

## Why the match is code

The aha came while I was reading two official pages side by side. The women’s monthly payment and the widow pension look, on a poster, like two benefits a poor woman should receive. In the eligibility text they collide. A chatbot asked to “explain her schemes in simple Tamil” will often add the amounts, because adding is the polite answer. A family that travels to town on that answer wastes a day. So the simple Tamil in the app is text I wrote from the cited page, and the decision “show this scheme” is a function with tests. Thirty-eight schemes are in the catalog. Each one has a source URL. Where two government pages disagree, as they do for the National Means-cum-Merit rate and for the instalment split of the Muthulakshmi Reddy maternity benefit, the card is marked “Confirm this figure” and the rupee line says what is known and what is not. The MGNREGA card states the 100-day guarantee and refuses to print this year’s wage, because that wage is notified separately and a wrong wage is a real harm.

I had read the Amplify skill’s note on `a.generation()` and Amazon Bedrock. It would have been a fashionable feature, and it would have been the wrong one. Bedrock is metered, so it does not belong in a free-tier promise, and a generated sentence can drift from the government page. The optional flag `VITE_SIMPLE_TAMIL_AI` stays off. If it is ever switched on without a backend, the screen still shows the authored sentence. There is no generation route in `amplify/data`.

## What I used, and what I would do differently

The tip that unblocked the research was not a clever prompt. It was the Social Welfare citizen’s charter and the Revenue department’s policy note for 2026-27, plus myScheme as a map of official names. The charter is a messy PDF. It is also the document a district officer is willing to stand behind. The Amplify skill’s own decision table was the other resource: this project asked for `npx ampx`, Cognito, and AppSync, so the skill’s Gen 2 references were the ones to follow, and Gen 3 commands were left alone.

Amplify Gen 2 hosts the site and, once deployed, holds two kinds of data. Scheme text can be published by a Cognito group called `catalog-editors`, and everyone else can only read it with an API key. A household profile is an owner record. The match does not wait for that network. The catalog ships inside the page, a little over 120 KB gzipped, so a phone that loaded the site on the bus still runs the questionnaire when the signal drops. If Amplify later has a newer published wording, the screen says some lines came from Amplify and the rules still came from the tested copy.

What I would do differently is spend a day in a taluk office before writing another eligibility rule. Asset limits, “destitute,” and the central OBC list versus a Tamil Nadu BC certificate are the places a confident app becomes a wrong app. I would also ask one college clerk to try the Pudhumai Penn card, because the application is forwarded by the institution and a developer’s summary of a portal is not the same as the clerk’s screen. I would not add a chatbot in that second pass either.

## What it costs

[Paste a sentence from your AWS bill after the first quiet week. Until then, treat the next paragraph as the design, not as an invoice.]

The app is built to stay inside the Amplify free tier for a judging period and a small village. Hosting is a static Vite build: the usual free-tier envelope is on the order of 1,000 build minutes, 5 GB stored, and 15 GB served a month, and this site is one small bundle. Cognito is used only when someone chooses an account. AppSync is a read of a few dozen scheme rows, or a single profile save. DynamoDB’s always-free capacity is far above that. There is no NAT gateway, no Bedrock call, and no provisioned concurrency. I set the public API key to expire in 365 days so it does not die during judging, and the calendar reminder to rotate it is part of the deploy checklist. A one-dollar budget alarm is the other part. If the account is new and the traffic is judges plus a few families, I expect the charge to be $0. The number that matters is the one on the bill, and that blank is filled only after the deploy.

SchemeSaathi will not file the form, and it will not replace the village administrative officer. It will tell a family which door to walk through, which paper to carry, and when two famous schemes are in fact the same pension. That is the improvement I can stand behind.
