# Demo video script

**Length:** about 2 minutes 45 seconds. Stay under 3 minutes.
**Record on a phone, or a narrow browser window.** Tamil Nadu families will open this on a phone.
**Category to say out loud:** social good.

Replace `[LIVE URL]` after the Amplify deploy. Do not read the bracketed stage directions.

| Time | Picture | Words |
| --- | --- | --- |
| 0:00–0:18 | Your face, then the phone home screen. | “I’m Jayeskumar, from Tamil Nadu. A widow in a village can lose a pension because nobody told her the taluk office pays it. SchemeSaathi is a Tamil and English app that lists the schemes her family can actually ask for.” |
| 0:18–0:35 | Open `[LIVE URL]`. Point at “Not a government website.” | “This is not a government site. Every scheme has the official page next to it. Applying is free. If someone asks for money to apply, she should stop.” |
| 0:35–1:05 | Tap “Fill a sample family.” Show district Virudhunagar, age 34, woman, agricultural labourer, income under ₹1.2 lakh. Tap through. | “This sample is a composite I use to test the rules. She is 34, a widow, a farm worker in Virudhunagar, with a priority ration card. The questions are the ones a neighbour can ask out loud.” |
| 1:05–1:35 | Results. Point at the health card, ₹5 lakh. Scroll to the widow pension, ₹1,200. Point at the note about Magalir Urimai Thogai. | “The health card fits: income under ₹1.2 lakh, cover up to ₹5 lakh for listed treatment. The widow pension fits: ₹1,200 a month. The women’s ₹1,000 scheme is not listed. Families who already get a social security pension are excluded. The app refuses to add those amounts together.” |
| 1:35–1:55 | Tap a “Confirm this figure” badge. Tap “Simpler words.” Switch to English and back to Tamil. | “If a number is uncertain, the card says so. Simpler words were written from the government page. I did not put a chatbot behind a benefit amount. The same screen works in Tamil and English.” |
| 1:55–2:20 | Scroll to “Papers to collect once.” Point at Aadhaar listed once. Tap Share. Tap Read aloud if the phone has a Tamil voice. | “Aadhaar is asked for by many schemes. She collects it once. She can share the checklist to her sister’s phone with no account. Read aloud is there for someone who would rather listen.” |
| 2:20–2:40 | Turn on airplane mode after the page has loaded, or say you already tested it. Show the banner “Showing the copy stored in this app.” Tap Save. | “The catalog is in the page. If the bus loses signal after the page loads, the match still runs. Saving on the phone needs no account. Sign-in is optional, for a second phone, after Amplify is deployed.” |
| 2:40–2:55 | A simple architecture sketch, or just your face. End on the home screen. | “Amplify hosts the site, Cognito holds the optional account, and AppSync stores a saved profile. The match itself is tested code, not a prompt. On the free tier this stays at no charge for a small village. The official page still wins if a rule changes.” |

## Shots to cut if you run long

Cut the airplane-mode line before you cut the pension-exclusion line. That exclusion is the point of the demo.

## Do not claim

- Do not say a real person named Selvi used it, unless you have. The button is labelled as a sample.
- Do not quote a rupee figure the card marks “Confirm this figure” as if it were settled.
- Do not say the app files the application. It prepares the person for the office and the official link.
