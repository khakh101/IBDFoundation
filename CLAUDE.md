# IBD Foundation

Free patient education about Crohn's disease and ulcerative colitis. Next.js on Vercel, Supabase behind it. It will later be ported to WordPress.

- Next.js here is newer than your training data. Read the relevant guide in `node_modules/next/dist/docs/` before using an API you are unsure of.
- `docs/PROMPT-HOME.md` is the brief for the home page.
- `docs/reference/` holds the owner's original header/footer HTML and logo images. `src/styles/site.css` sections 1 to 5 are that file's CSS; add new styles after them.
- Menu, footer and holding pages all come from `content/navigation.json`. A new page at a real route replaces its holding page.
- For the WordPress port: text lives in `content/`, styles are plain CSS, no Tailwind.
- Medical text needs a source and a `status`. Only a human medical reviewer may set `reviewed`. Never invent stories, statistics, people or helplines.
- `--urgent` red is only for emergencies.
- An email on the newsletter list can imply a health condition. The public Supabase key may insert and nothing else.

Check with `npm run lint && npm run typecheck && npm run build && npm run test:e2e`. In a cloud session with Chromium preinstalled, set `PW_CHROMIUM=/opt/pw-browsers/chromium` for the tests.
