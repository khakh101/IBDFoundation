# What the foundation needs to supply

The site runs without these, and says honestly on the page that they are missing. Nothing was invented to fill a gap.

## Before launch

1. **A medical reviewer.** Every medical page and every stop of the journey is a draft. `npm run review` lists what is waiting. The reviewer's name and the date go in the page's `reviewer` and `reviewedOn`, and `status` becomes `reviewed`. Only a person may do this.
2. **Legal name, address and data controller** for `/privacy` and `/terms`, and a legal check of both.
3. **Someone who reads the messages.** Forms are stored in Supabase (`contact_messages`, `newsletter_signups`). Nobody is notified yet: that needs an email service.
4. **Confirmation emails for the newsletter.** Without them anyone can enter someone else's address. Do not send to the list before this exists.
5. **Professional membership.** The yearly fee and how it is paid. Until then members are added by hand: Supabase > Table Editor > `pro_members` (email, name, `paid_until`). Moving `paid_until` forward renews it.
6. **Sign-in emails.** In Supabase > Authentication > URL Configuration set the Site URL and allow `https://<domain>/auth/confirm`. Set up an SMTP sender, because the built-in one only writes to the project's own team. Leave "Confirm email" on: without it anyone could claim a member's address.
7. **Medicines check against the BNF** by a UK prescriber. The BNF could not be opened from the build environment (it is limited to the UK), so the side-effect pages use NHS pages where those exist. Biologics other than adalimumab, JAK inhibitors and S1P modulators have no NHS page behind them and need the closest look.
8. **The welcome kit.** Stock, postage, how addresses are collected and deleted, and the wording on the membership card. The pages promise a free first-year kit and no proof of hardship.
9. **Who writes and signs letters of support**, and how a request is checked.
10. **How long messages are kept.** The privacy page should give a number.
11. **The independence promise.** "No pharmaceutical or medical device money" comes from the supplied footer and is repeated on several pages. Check that it holds.
12. **A domain.**

## When available

- The founder's own words and a photo (`/team/founder`)
- Contributors and reviewers, with their consent to be named
- Patient stories, with written consent
- A payment provider, before `/donate` can take money
- Terms of professional membership
- The members' yearly contribution, and a way to pay it
- Events, in `content/events.json`, and reviews with written consent, in `content/reviews.json`. Both are empty and the pages say so
- A tawk.to account for live chat: put `property/widget` in `NEXT_PUBLIC_TAWK_ID`. Someone has to answer it
- Designed brochures

## To launch

Set `SITE_LIVE=1` in Vercel for production and redeploy. The build fails while medical text is unreviewed. Once it passes, draft notes disappear and search engines may list the site.
