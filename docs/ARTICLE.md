# SchemeSaathi: the scheme was there. The family had not been told.

By Jayeskumar M, Tamil Nadu.

**Category: #social-good**

**Live app:** [LIVE URL — paste the production Visit URL after you deploy]

[Jayeskumar: the technical paragraphs were updated for the Gen 3 port on 25 December. Read them once in your own voice before you publish. The bracketed blanks are for things only you can know.]

I am a solo developer in Tamil Nadu. The app I kept not building was a small one. A woman in a village should be able to stand at the taluk counter and say which scheme she is asking for, which paper she already has, and which official page she got the rule from. What she gets instead, too often, is a person who offers to “do the application” for a fee, and a list of schemes that may not fit her at all.

SchemeSaathi, திட்டத் துணை, is that counter conversation turned into a phone page. It is bilingual, Tamil and English. The person answers a short set of questions: district, age, gender, work, a rough income band, studies, and a few facts about the household such as widowhood, disability, a girl child, or cultivable land. Community is optional, and the screen says why: skip it and the app will not check caste-linked scholarships. The result is a list of central and Tamil Nadu schemes, each with the benefit in plain words, the papers, where to go in person, and the government URL. A checklist gathers the papers so Aadhaar is collected once, not once per scheme. The result can be shared to another phone with no account. Sign-in is optional: it keeps a copy of a profile for a second phone, and the community, disability, pregnancy and marital answers stay out of that copy unless the person ticks a box.

The specific person I built the rules around is a composite I can test, not a client I am pretending to have met. She is 34, a widow, an agricultural labourer in Virudhunagar, with a priority ration card and a family income under ₹1.2 lakh a year. For her, the matcher shows the Chief Minister’s health insurance card, up to ₹5 lakh of listed hospital treatment, and the destitute widow pension of ₹1,200 a month from the 2026-27 revenue policy note. It does not show PM-KISAN, because she does not hold land. It does not show the ₹1,000 Kalaignar Magalir Urimai Thogai on top of the pension. The official rule excludes families who already receive a social security pension, and the screen says that in one sentence. Two pension cards are not added together. That sentence is the product.

[Jayeskumar: if you sit with one real family or one anganwadi worker before you submit, replace this paragraph with what actually happened. How many minutes, which scheme they had not heard of, which paper they already had in a plastic cover. Do not invent a person or a number.]

## Why the match is code

The aha came while I was reading two official pages side by side. The women’s monthly payment and the widow pension look, on a poster, like two benefits a poor woman should receive. In the eligibility text they collide. A chatbot asked to “explain her schemes in simple Tamil” will often add the amounts, because adding is the polite answer. A family that travels to town on that answer wastes a day. So the simple Tamil in the app is text I wrote from the cited page, and the decision “show this scheme” is a function with tests. Thirty-eight schemes are in the catalog. Each one has a source URL. Where two government pages disagree, as they do for the National Means-cum-Merit rate and for the instalment split of the Muthulakshmi Reddy maternity benefit, the card is marked “Confirm this figure” and the rupee line says what is known and what is not. The rural-work card (VB-G RAM G, which replaced MGNREGA in July 2026) states the 125-day guarantee and refuses to print this year’s wage, because that wage is notified separately and a wrong wage is a real harm.

A generated explanation would have been a fashionable feature, and it would have been the wrong one. A model call bills outside the Amplify Basic plan, so it does not belong in a $0 promise, and a generated sentence can drift from the government page. The optional flag `VITE_SIMPLE_TAMIL_AI` stays off, and even switched on, the screen still shows the authored sentence. There is no generation route in the backend.

## What I used, and what I would do differently

The tip that unblocked the research was not a clever prompt. It was the Social Welfare citizen’s charter and the Revenue department’s policy note for 2026-27, plus myScheme as a map of official names. The charter is a messy PDF. It is also the document a district officer is willing to stand behind. The Amplify skill from the AWS Agent Toolkit was the other resource. I first built the backend on Amplify Gen 2; the competition asks for the new Amplify, so I ported it to Gen 3, and the skill’s references on migrations and row level security did most of the teaching. Every table’s migration carries its own grants and policies, and the tests run those policies as a visitor, as two different users and as an editor before anything is deployed.

Amplify hosts the site and, on the Basic plan, a small Postgres backend. Scheme text can be published by a catalog editor, and everyone else can only read it. A household profile can be read only by its owner, and the database enforces that, not the page. The match does not wait for that network. The catalog ships inside the page, about 130 KB gzipped, and a service worker keeps the app on the phone, so a phone that loaded the site on the bus still runs the questionnaire when the signal drops. The Basic plan pauses a backend that goes unused for a week instead of billing for it, so the app calls the backend only when someone signs in, reaches their results or opens the counts page, and keeps working while it sleeps. If an editor publishes newer wording, the screen says some lines came from the catalog editors and the rules still came from the tested copy.

What I would do differently is spend a day in a taluk office before writing another eligibility rule. Asset limits, “destitute,” and the central OBC list versus a Tamil Nadu BC certificate are the places a confident app becomes a wrong app. I would also ask one college clerk to try the Pudhumai Penn card, because the application is forwarded by the institution and a developer’s summary of a portal is not the same as the clerk’s screen. I would not add a chatbot in that second pass either.

## What it costs

[Paste the real figures after the first quiet week: the AWS bill total and, from the Amplify usage page, CDN requests, data transferred and BCU-hours. Until then, treat the next paragraph as the design, not as an invoice.]

The app runs on the Amplify Basic plan, which costs $0 a month: when an allowance runs out, that part pauses until the next month instead of sending a bill. The site is one static build, so it uses no server compute, only build minutes and the CDN, whose Basic allowance is a million requests and 100 GB a month. The backend is a small Postgres database with a monthly allowance of backend compute, and the app spends it only on sign-in, one small catalog check a day per phone, one batch of counts after a result, and the counts page. There is no S3 bucket, no model call, no custom domain and no NAT gateway, which are the things the Basic plan does not cover. A one-dollar budget alarm is set anyway. The number that matters is the one on the bill, and that blank is filled only after the deploy.

[If you sat with real families or a worker, add the counts page totals here with the date, as they are. Do not round them up.]

SchemeSaathi will not file the form, and it will not replace the village administrative officer. It will tell a family which door to walk through, which paper to carry, and when two famous schemes are in fact the same pension. That is the improvement I can stand behind.

## Links

- Live app: [LIVE URL]
- Code: https://github.com/Jayeskumar/schemesaathi
- Demo video: [VIDEO URL]
- How the Amplify skill was used: https://github.com/Jayeskumar/schemesaathi/tree/main/docs/agent-toolkit-proof
