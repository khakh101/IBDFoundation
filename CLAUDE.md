# IBD Foundation

Free patient education about Crohn's disease, ulcerative colitis and microscopic colitis, in UK English. Next.js on Vercel, Supabase behind it. It will later be ported to WordPress.

- Next.js here is newer than your training data. Read the relevant guide in `node_modules/next/dist/docs/` before using an API you are unsure of.
- `docs/PROMPT-HOME.md` is the brief for the home page.
- `docs/reference/` holds the owner's original header/footer HTML and logo images. `src/styles/site.css` sections 1 to 5 are that file's CSS; add new styles after them.
- Menu and footer come from `content/navigation.json`. Each link's page is `content/pages/<address>.md`; the build fails if it is missing.
- The journey is `src/journey/` (no React, so it can move to WordPress) with its HTML in `src/components/Journey.tsx` and text in `content/journey.json`. After changing the model, run `npm run stills`. `npm run build:journey` makes the standalone version.
- For the WordPress port: text lives in `content/`, styles are plain CSS, no Tailwind.
- `docs/NEEDS.md` lists what only the foundation can supply; `docs/DECISIONS.md` says why things are as they are.
- `SITE_LIVE=1` launches the site and refuses to build while medical text is unreviewed.
- Medical text needs a source and a `status`. Only a human medical reviewer may set `reviewed`. Pages without clinical information (work, money, carers, parents) leave out `medical` and `status`, so they show no review note; keep clinical claims off them and link to a reviewed page instead. Never invent stories, statistics, people or helplines.
- This repository is public. The paid professional library lives in the database table `pro_pages`; never put its text here.
- Public pages show no source lists and link only to official services. Glossary words come from `content/glossary.json`.
- `--urgent` red is only for emergencies.
- An email on the newsletter list can imply a health condition. The public Supabase key may call `join_newsletter`, `send_message`, `join_members`, `send_feedback` and `set_newsletter` (which needs a secret) and nothing else. Signed-in people reach only their own membership, professionals `pro_pages` and `request_materials` while they have paid, and people in the table `staff` what a founder gave them (`staff_can`). What members save (`member_saves`) is theirs alone: never give the team a way to read it. Those rules live in the database, not in the pages.
- Confirmation emails (`src/lib/letters.ts`) never repeat what somebody typed into a public form.
- Professional pages cite PubMed-indexed papers or guidelines at the bottom, numbered in the text. Give a percentage with its source, or say that none was found. Never estimate one.
- Never copy wording from other charities.

Check with `npm run lint && npm run typecheck && npm run build && npm run test:e2e`. In a cloud session with Chromium preinstalled, set `PW_CHROMIUM=/opt/pw-browsers/chromium` for the tests.
