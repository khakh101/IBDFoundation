# Read this before you change anything

This is the guide for every person and every AI agent working on the IBD Foundation website. Read it to the end once, then keep to it. If you change how something works, update this file in the same branch.

IBD Foundation gives free education about Crohn's disease, ulcerative colitis and microscopic colitis to people in the UK. Readers may be ill, frightened or newly diagnosed. Some of what they give us is health information. A wrong sentence or a leaked address can hurt somebody, so accuracy and privacy come before speed.

**Live site:** https://ibdfoundation.com. It is open to everyone, but still a draft: search engines are asked to stay away and medical pages say that they await review.

## 1. Rules that are never broken

**Medical text**
- Every medical statement needs a source, and the page a `status`. Only a named human medical reviewer may set `reviewed`. An agent never does.
- Never invent stories, statistics, people, reviews, events or helplines. If something is missing, leave it out and add it to `docs/NEEDS.md`.
- Never estimate a percentage. Give it with its source, or say that none was found.
- Never copy wording from other charities.
- Patient pages say what to look for and what to do. Numbers on risk are for professionals.

**Privacy and secrets**
- This repository is public. No passwords, keys, personal details or paid content in files, commit messages or tests.
- The paid professional library lives in the database table `pro_pages`. Never put its text here.
- Never ask the owner to paste a password or key into a chat. Use a secure form or the service's own settings page.
- What members save about their health (`member_saves`) is theirs alone. Never give the team a way to read it.
- Being on the newsletter list can imply a health condition. Never let the public find out whether an address is on a list or is a member.
- Emails that answer a public form never repeat what was typed: anyone can enter someone else's address.
- No visitor tracking, no advertising, no third-party scripts, and no click or open tracking in emails. The privacy page promises this.

**What we may say about ourselves**
- Do not write "registered charity", a charity number or "Gift Aid" on the live site until the owner confirms the registration. The donate page has a Gift Aid step that shows only in previews until `giftAid` in `content/donate.json` is true.
- `/donate` takes no money yet, and says so. Do not suggest that it does. Its prices are the owner's and are in `content/donate.json`.

**Working with the owner**
- Never push straight to `main`: it publishes the site. Work on a branch and merge when the owner says so.
- Do not change the domain's DNS, send a newsletter, or delete people's data without the owner's clear yes.

## 2. How a change reaches the site

1. Start a new branch from the latest `main`.
2. Make the change. Look at it in a browser, on a phone width too.
3. Run all the checks:

   ```bash
   npm run lint && npm run typecheck && npm run build && npm run test:e2e
   ```

   In a cloud session with Chromium preinstalled, set `PW_CHROMIUM=/opt/pw-browsers/chromium` for the tests. They need a build first and run on port 3200.
4. Push the branch. Tell the owner in plain words what changed.
5. When the owner agrees, merge into `main`. Vercel then publishes it by itself. GitHub runs the same checks, but **does not hold back the release**, so run them before you merge.
6. Open the live page and check it.

To undo a release, revert the commit on `main`. Database changes are not undone by that.

## 3. What it is built with

| Part | What we use |
| --- | --- |
| Website | Next.js 16 (App Router), React 19, TypeScript, plain CSS |
| Hosting | Vercel, from the `main` branch |
| Database and login | Supabase (Postgres), in Ireland |
| Emails | Resend, over SMTP, from `noreply@ibdfoundation.com` |
| 3D bowel journey | three.js, without React |
| Tests | Playwright, in `tests/` |

- This Next.js is newer than the training data of most agents. Read the guide in `node_modules/next/dist/docs/` before using something you are unsure of.
- The site will later move to WordPress. So text lives in `content/`, styles are plain CSS without Tailwind, and the journey does not depend on React. Keep it that way, and avoid new packages where a few lines will do.

## 4. Where things are

| Where | What |
| --- | --- |
| `content/navigation.json` | Menu and footer. Each menu has groups with a title, and each link belongs to one group |
| `content/pages/` | The text of the public pages, one Markdown file each |
| `content/*.json` | Home page, glossary, FAQ, first 30 days, planner, events, reviews, medicines, nutrients, journey texts |
| `content/leaflets/`, `scripts/leaflets/` | The PDFs for members and professionals: their text, their layout, and the finished files in `pdf/`. After any change run `npm run build:leaflets` and look at the pages. The build fails when text and PDFs do not match |
| `src/lib/email.ts`, `letters.ts`, `issue.ts` | How emails look, what each one says, and the newsletter. Their pictures are in `public/brand/email/`, made by `npm run build:email`. It also writes the login emails in `docs/emails/` |
| `src/app/` | Routes. `[...slug]` draws every page in the menu; the rest are forms, accounts and the team desk |
| `src/components/` | Parts of pages. `Article.tsx` draws a written page, `Widget.tsx` lists the interactive parts |
| `src/lib/` | Shared logic: forms, emails, accounts, scores |
| `src/journey/` | The 3D journey |
| `src/styles/site.css` | All styles. Brand colours are at the top |
| `supabase/migrations/` | The database's structure and access rules |
| `docs/DECISIONS.md` | Why things are as they are. **Read it before undoing something that looks odd** |
| `docs/NEEDS.md` | What only the foundation can supply, and what is left before launch |
| `docs/emails/` | The login email texts that are pasted into Supabase |
| `docs/PROMPT-HOME.md`, `docs/reference/` | The owner's brief for the home page, and the original header, footer and logos |

## 5. Changing or adding a page

A public page is `content/pages/<address>.md`. To add one, write the file **and** add its link to `content/navigation.json`; the build fails if a link has no file. If an address changes, add a redirect in `next.config.ts`.

```markdown
---
title: "Page title"
lead: "One or two sentences under the title."
medical: true            # only on pages with clinical information
status: needs-review     # the same
sources:                 # needed on medical pages; not shown to visitors
  - title: "Guideline name (year)"
    url: https://…
related:                 # links at the end of the page
  - /learn/medications
form: general            # optional: a contact form on this topic
---

## A heading

Text, with [links to our own pages](/learn/ibd-basics).

[[stool-chart]]
```

- `[[name]]` on its own line places an interactive part. The names are in `src/components/Widget.tsx`.
- **Pages without clinical information** (work, money, carers, parents) leave out `medical` and `status`, so they show no review note. Keep clinical claims off them and link to a medical page instead.
- **If you change medical text that was reviewed,** set it back to `needs-review` and tell the owner.
- Public pages show no source list, and do not end in a list of outside links. Link only to official services people must use, such as NHS, GOV.UK and NICE.
- Glossary words are marked by themselves from `content/glossary.json`, also on the journey. Use a hard word? Add it there.
- Every sentence ends with a full stop, except the last one of a bullet point. A test checks this.
- Professional pages are edited in the table `pro_pages`. They cite PubMed-indexed papers or guidelines, numbered in the text and listed at the bottom.

- `/research` says that we do not fund research and have not published a review yet. Never list a project or result that does not exist.
- `/fundraise` promises free materials "in stock". It takes no money: how it is paid in is agreed with each person.

- IBD kits: people who told us that they have IBD get a toilet card, a radar key, the A5 booklet, a lanyard and a pin. Everybody else gets a simple member card, a lanyard and a pin, with no key and nothing about toilets. The rule is `hasIbd` in `src/lib/members.ts`. The booklet's text is `content/booklet.md`: for print only, no page shows it.
- IBD kits: the goal is to have them with IBD nurses across the country. Members and professionals can also order them online. Do not name a hospital, or say how many have them, until the owner confirms it.

**How we write:** UK English, short sentences, plain words, warm and calm. Speak to the reader as "you". Explain a medical word the first time. Say "people with IBD", not "sufferers". Cover all four UK nations when rules or benefits differ.

## 6. Design

- Use the colours and fonts set at the top of `site.css`. Sections 1 to 5 are the owner's original header and footer: add new styles after them.
- `--urgent` red is only for emergencies.
- The home page starts with people, not with the bowel: 66 drawn people, one for everyone diagnosed on an average day. The number and its source are in `content/home.json`. If the number changes, `Crowd.tsx` and its test change too.
- That figure is for Crohn's and ulcerative colitis only. Never say that it includes microscopic colitis.
- The site must work with a keyboard, a screen reader, large text, high contrast, dark colours and reduced motion. Never show something by colour alone. Buttons are at least 44 pixels high.
- It must work at 320 pixels wide.
- After changing the 3D model, run `npm run stills` to redraw its still pictures. `npm run build:journey` makes the version that works outside this site.

## 7. Accounts, database and forms

**Kinds of account.** Members (patients, carers, supporters) have `/members`. Both kinds, and the team, can open the PDFs at `/leaflets/<name>.pdf`. Professionals who have paid have `/professionals/library`. The team has `/staff`. People log in with an email address and password, chosen once through an emailed link.

**Doctors who review.** Founders invite them (Team, on the desk). They have the task `review`, give their name, photo and GMC number, and then approve a text or request changes with links to papers. Each review is tied to the version of the text, so a later change shows as "changed since". What must be reviewed is listed in `src/lib/reviews.ts`; keep it in step with `scripts/check-review.mjs`. **An approval takes the draft note away by itself** (`src/lib/approvals.ts`, `approved_texts()` in the database), once a founder has checked the doctor's GMC number, and only while no request for changes is open. Change one word of the text, or of a text shown inside it, and the note is back until a doctor approves again: say so to the owner before you edit an approved text. The page does not name the doctor. `status`, `reviewer` and `reviewedOn` in the file are separate and still decide whether `SITE_LIVE=1` may build. An agent never writes to `page_reviews`. Each leaflet exists twice, with and without "Draft" at its foot; `npm run build:leaflets` makes both.

**The team** has single permissions, given by a founder and with an end date if wished. Founders can do everything.

**The database decides who may see what, not the pages.** Hiding a button protects nothing.
- Every table has row level security. Keep it on.
- Without logging in, the public key can call only `join_newsletter`, `send_message`, `join_members`, `send_feedback`, and `set_newsletter`, which also needs a secret. It can read nothing. Do not add to that list without the owner's yes.
- Logged-in people reach only their own membership. Professionals reach `pro_pages` and `request_materials` while they have paid. The team reaches what `staff_can` allows.
- A new function starts closed: take the right to call it from `public` and `anon`, then give it to those who need it. Set its `search_path`.
- Never use the Supabase service key or secret key in the website.

**Changing the database.** Add a new file in `supabase/migrations/` and apply the same SQL to the project. Never edit an old file. There is one database and it is the live one, so do not test on real people's rows, and remove test rows afterwards. Test as a visitor, a member, a professional and a team member: each must be refused what is not theirs. Then run Supabase's security advisor.

**Lists kept in two places:** reasons to join (`src/lib/members.ts`), team permissions (`src/lib/staff.ts`), materials (`src/lib/materials.ts`) and what members save (`src/lib/keep.ts`) must match the checks in the database.

**If you collect something new,** the privacy page, the consent text and its version must change too. Ask the owner first.

## 8. Emails

- Form confirmations are in `src/lib/letters.ts` and are sent by `src/lib/mail.ts`. If sending fails, the form has still worked and simply does not promise an email.
- Login emails are sent by Supabase. Their texts are in `docs/emails/`; a change there must also be made in Supabase. "Confirm email" stays on: without it anyone could claim a member's address.
- The live chat sends two kinds of email (`src/lib/chat-calls.ts`): to the team when nobody is at the desk, and to a member who has left when there is an answer. They never say who wrote or what.
- The newsletter goes out only to people who confirmed, and every issue has a link to stop.
- Resend's free plan sends 100 emails a day and 3,000 a month, for everything together. Check before a large newsletter.
- Test with `delivered@resend.dev`, never with made-up addresses: emails that bounce harm our name as a sender.

## 9. Settings

`.env.example` lists every setting and what it does. The values are in Vercel, never in this repository. The site also builds and runs without any of them; forms and accounts then say that they are not available.

- A changed setting works only after a new release.
- `SMTP_*` and `MAIL_FROM` are set for the live site only, so previews send no emails. Previews **do** use the live database.
- `NEWSLETTER_SECRET` also lets the website ask the database whom to email about a chat. Changing it breaks the links in newsletters already sent. Its hash in the database must change with it.
- `SITE_LIVE=1` launches the site: search engines may list it and draft notes disappear. The build then refuses while medical text is unreviewed. Only the owner decides this. `npm run review` lists what is waiting.

## 10. Before you say that you are finished

- [ ] The checks in section 2 all pass, and you looked at the page yourself
- [ ] New medical text has a source and `needs-review`
- [ ] Nothing private, secret or paid is in the changes
- [ ] A new decision is in `docs/DECISIONS.md`, a new gap in `docs/NEEDS.md`
- [ ] Test data is gone from the database
- [ ] You told the owner plainly what changed, and what you did not do or could not check
