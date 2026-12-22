# What the foundation needs to supply

The site runs without these, and says honestly on the page that they are missing. Nothing was invented to fill a gap.

## Before launch

1. **A medical reviewer.** Every medical page and every stop of the journey is a draft. `npm run review` lists what is waiting. The reviewer's name and the date go in the page's `reviewer` and `reviewedOn`, and `status` becomes `reviewed`. Only a person may do this.
2. **Legal name, address and data controller** for `/privacy` and `/terms`, and a legal check of both.
3. **Someone who reads the messages.** Messages and page feedback appear at `/staff` for people in the table `staff` (email, and `moderator` for feedback only or `admin` for everything). Nobody is notified yet: that needs an email service.
4. **Confirmation emails for the newsletter.** Without them anyone can enter someone else's address. Do not send to the list before this exists.
5. **Professional membership.** £25 a year. How it is paid is still open. Until then an admin adds people, and renews them, at `/staff`.
6. **Sign-in emails.** In Supabase > Authentication > URL Configuration set the Site URL and allow `https://<domain>/auth/confirm`. Set up an SMTP sender: nobody can log in by email without it, because the built-in one only writes to the project's own team. Leave "Confirm email" on: without it anyone could claim a member's address.
7. **Medicines check against the BNF** by a UK prescriber. The BNF could not be opened from the build environment (it is limited to the UK), so the side-effect pages use NHS pages where those exist. Biologics other than adalimumab, JAK inhibitors and S1P modulators have no NHS page behind them and need the closest look.
8. **The welcome kit.** Stock, postage, printing the A5 booklet (`content/booklet.md`, a draft for the reviewer), and the wording on the toilet card. `/staff` says who gets a card. Addresses and what was posted are at `/staff`.
   **Renewal emails** are promised to members and are not sent yet. They need the sender from point 6.
9. **Who writes and signs letters of support**, and how a request is checked.
10. **How long messages are kept.** The privacy page should give a number.
11. **The independence promise.** "No pharmaceutical or medical device money" comes from the supplied footer and is repeated on several pages. Check that it holds.
12. **A domain.**
13. **The professional library.** All of it is a draft: doses, figures and the treatment steps need a gastroenterologist and a pharmacist. Only the abstract of the ECCO ulcerative colitis guideline of 2026 could be read. **Calculators:** MHRA guidance ([Appendix 2](https://assets.publishing.service.gov.uk/media/64a7d23c7a4c230013bba33e/Appendix_2_-_clinical_calculators.pdf)) says simple scores that only add whole numbers and are easy to verify are unlikely to be medical devices. That fits Mayo, UCEIS, SCCAI, Harvey-Bradshaw, SES-CD, PDAI and PUCAI. The CDAI (weighted sums), the Oxford day 3 criteria (prognosis) and Truelove and Witts (names a diagnosis) are less clear. Ask the MHRA or a regulatory adviser about those three, or take them out, before launch.
14. **Delete the demo accounts** (all end in `@ibdfoundation.example`) from `staff`, `pro_members`, `members` and Authentication.

## When available

- The founder's own words and a photo (`/team/founder`)
- Contributors and reviewers, with their consent to be named
- Patient stories, with written consent
- A payment provider, before `/donate` can take money
- Terms of professional membership
- Someone to help patients film and edit their story, and a consent form for video
- Events, in `content/events.json`, and reviews with written consent, in `content/reviews.json`. Both are empty and the pages say so
- A tawk.to account for live chat: put `property/widget` in `NEXT_PUBLIC_TAWK_ID`. Someone has to answer it
- Designed brochures
- `content/medicines.json` first of all: how to take each medicine, and what not to mix. Open every BNF link once from the UK, since the BNF does not answer our build machine

## To launch

Set `SITE_LIVE=1` in Vercel for production and redeploy. The build fails while medical text is unreviewed. Once it passes, draft notes disappear and search engines may list the site.
