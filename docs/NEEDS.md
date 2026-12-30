# What the foundation needs to supply

The site runs without these, and says honestly on the page that they are missing. Nothing was invented to fill a gap.

## Before launch

1. **A medical reviewer.** Invite doctors on the team desk under Team. They approve texts or request changes there, and founders see both under Page reviews. Look each GMC number up on the register before you rely on it. The draft note then goes by itself. Every medical page and every stop of the journey is a draft. `npm run review` lists what is waiting. The reviewer's name and the date go in the page's `reviewer` and `reviewedOn`, and `status` becomes `reviewed`. Only a person may do this.
2. **Legal name, address and data controller** for `/privacy` and `/terms`, and a legal check of both.
3. **Someone who reads the messages.** Messages and page feedback appear at `/staff` for people a founder gave that task to, under Team. Nobody is notified yet: that needs an email service.
4. **Confirmation emails.** Working since December 2026. Every form writes back to the sender with these settings in Vercel: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`. Without them the forms still work and simply do not promise an email. The privacy page names Resend: change it there if you choose another sender. Resend stores email data in the United States, even with the Ireland sending region ([its GDPR page](https://resend.com/security/gdpr)), so keep its data processing agreement on file and have the transfer looked at in the legal check. Leave click and open tracking off in Resend: the site promises no tracking, and click tracking would pass the password link through another address. The newsletter goes out through the same sender: check how many emails a day it allows.
5. **Professional membership.** £25 a year. How it is paid is still open. Until then somebody with that task adds people, and renews them, at `/staff`.
6. **The password email.** Set up in December 2026, all of it except leaked password protection. People log in with an email address and a password. Once, to choose it or when they forget it, they need a link by email. In Supabase > Authentication:
   - **SMTP Settings:** set up a sender (the same provider as point 4 will do). Nobody new can log in without it, because the built-in one only writes to the project's own team
   - **URL Configuration:** set the Site URL and allow `https://<domain>/auth/confirm`
   - **Email Templates,** for both "Magic Link" and "Confirm signup", let the link be `{{ .SiteURL }}/sign-in/password?key={{ .TokenHash }}`. Ready texts to paste are in `docs/emails/`. The standard link works only in the browser that asked for it, and mail filters can use it up
   - **Passwords:** a minimum of 10 characters, and leaked password protection on if the plan has it
   - Leave "Confirm email" on: without it anyone could claim a member's address
7. **Medicines check against the BNF** by a UK prescriber. The BNF could not be opened from the build environment (it is limited to the UK), so the side-effect pages use NHS pages where those exist. Biologics other than adalimumab, JAK inhibitors and S1P modulators have no NHS page behind them and need the closest look.
8. **The IBD kit.** Stock and postage, printing the A5 booklet (`content/booklet.md`, a draft that a doctor must check first), and two cards to print: the toilet card, and the simple member card for people without IBD ("I stand beside people with IBD."). `/staff` says who gets which kit. Addresses and what was posted are at `/staff`.
   **Renewal emails.** Somebody with the task Members presses "Send reminders" on the team desk, about once a week. Decide who. Sending them by itself every day would need a new database function that the website can call without a login: the owner has to agree to that first.
9. **Who writes and signs letters of support**, and how a request is checked.
10. **How long messages and chats are kept.** The privacy page should give a number.
11. **The independence promise.** "No pharmaceutical or medical device money" comes from the supplied footer and is repeated on several pages. Check that it holds.
12. **A domain.** Done: ibdfoundation.com.
13. **The professional library.** All of it is a draft: doses, figures and the treatment steps need a gastroenterologist and a pharmacist. Only the abstract of the ECCO ulcerative colitis guideline of 2026 could be read. **Calculators:** MHRA guidance ([Appendix 2](https://assets.publishing.service.gov.uk/media/64a7d23c7a4c230013bba33e/Appendix_2_-_clinical_calculators.pdf)) says simple scores that only add whole numbers and are easy to verify are unlikely to be medical devices. That fits Mayo, UCEIS, SCCAI, Harvey-Bradshaw, SES-CD, PDAI and PUCAI. The CDAI (weighted sums), the Oxford day 3 criteria (prognosis) and Truelove and Witts (names a diagnosis) are less clear. Ask the MHRA or a regulatory adviser about those three, or take them out, before launch.
14. **Delete the demo accounts.** Done in December 2026.

15. **Materials for professionals.** Requests appear at `/staff` under Material requests, with a phone number to confirm them. Nobody is notified yet. Decide who calls, who posts, and how an offer to cover part of the cost is paid. The most per item and request is 500 (`src/lib/materials.ts` and the table's checks).

16. **The founders' own accounts.** Open Team on the team desk, add each founder with their own address and tick Founder. Founders never expire.
17. **Volunteers for the live chat.** Give each one an account under Team with only "Answer the live chat". They need to know what to do when somebody is unwell or in distress (NHS 111, 999), when to pass a chat to a founder, and that they may not give medical advice. Nobody is notified of a new message yet: somebody has to have the page open.
18. **A data protection assessment (DPIA).** Members can now save health notes and chat with volunteers. UK law asks for one before launch.
19. **Phone wallets.** *Apple:* a paid Apple Developer account, a Pass Type ID with its certificate, and Apple's WWDR certificate. *Google:* a Google Wallet issuer account approved for publishing, and a service account. The names for Vercel are in `.env.example`. The buttons appear once they are set. Swap in the official "Add to Apple Wallet" and "Add to Google Wallet" badges then, as both companies ask. An Apple certificate runs out after about a year.

20. **Fundraising materials.** `/fundraise` offers a T-shirt, posters, bunting and balloons, leaflets, pins and lanyards. Decide which of them you will really stock, who posts them and who answers. Requests arrive at `/staff` as messages with the topic "fundraise". Also decide how the money is paid in, and have someone check the rules on collections and raffles, in Scotland and Northern Ireland too.
21. **Research.** Who leads it, the first question, and whether you agree with the six steps on `/research` (for example that two people check every study). `/research` says "We are a group of doctors". Name them on `/about/who-we-are` when they agree.

22. **The leaflets and charts.** Twelve PDFs in `content/leaflets/`. A gastroenterologist and a pharmacist need to check them before professionals hand them out widely: medicines, danger signs, and the emergency card's note on steroids. They approve them on the team desk, and the word "Draft" goes from each PDF by itself.
23. **Kits for IBD nurses.** Which hospitals first, who contacts them, how many kits each gets and who pays the postage. Tell us which ones have them, and the site can list them.

## When available

- The founder's own words and a photo (`/team/founder`)
- Contributors and reviewers, with their consent to be named
- Patient stories, with written consent
- **Online donations.** The page is built; previews show all of it, the live site no payment and no Gift Aid. To open it:
  1. *Owner:* confirm the prices in `content/donate.json`. The registered name of the charity, and HMRC's recognition for Gift Aid. Only then set `giftAid` to true and put the name in `charity`
  2. *Owner:* a PayPal Business account in the charity's name, then PayPal's charity rate, and its approval for card payments, Apple Pay and Google Pay. Apple also wants the domain registered through PayPal
  3. *To build then, and to test in PayPal's sandbox:* payment and repeated payment, PayPal's messages to us for every later payment, and a table for gifts and Gift Aid declarations that only a founder's permission can read. HMRC wants a clear link between each gift and its declaration. PayPal's script may load only once somebody chooses to pay
  4. *Privacy page:* PayPal, HMRC and how long the declarations are kept. The wording of the declaration should be compared with HMRC's model form
- Terms of professional membership
- Someone to help patients film and edit their story, and a consent form for video
- Events, in `content/events.json`, and reviews with written consent, in `content/reviews.json`. Both are empty and the pages say so
- Designed brochures
- `content/medicines.json` first of all: how to take each medicine, and what not to mix. Open every BNF link once from the UK, since the BNF does not answer our build machine

## To launch

Set `SITE_LIVE=1` in Vercel for production and redeploy. The build fails while medical text is unreviewed. Once it passes, draft notes disappear and search engines may list the site.
