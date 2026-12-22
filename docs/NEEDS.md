# What the foundation needs to supply

The site runs without these, and says honestly on the page that they are missing. Nothing was invented to fill a gap.

## Before launch

1. **A medical reviewer.** Every medical page and every stop of the journey is a draft. `npm run review` lists what is waiting. The reviewer's name and the date go in the page's `reviewer` and `reviewedOn`, and `status` becomes `reviewed`. Only a person may do this.
2. **Legal name, address and data controller** for `/privacy` and `/terms`, and a legal check of both.
3. **Someone who reads the messages.** Forms are stored in Supabase (`contact_messages`, `newsletter_signups`). Nobody is notified yet: that needs an email service.
4. **Confirmation emails for the newsletter.** Without them anyone can enter someone else's address. Do not send to the list before this exists.
5. **How long messages are kept.** The privacy page should give a number.
6. **The independence promise.** "No pharmaceutical or medical device money" comes from the supplied footer and is repeated on several pages. Check that it holds.
7. **A domain.**

## When available

- The founder's own words and a photo (`/team/founder`)
- Contributors and reviewers, with their consent to be named
- Patient stories, with written consent
- A payment provider, before `/donate` can take money
- Terms of professional membership
- Designed brochures

## To launch

Set `SITE_LIVE=1` in Vercel for production and redeploy. The build fails while medical text is unreviewed. Once it passes, draft notes disappear and search engines may list the site.
