# IBD Foundation

**Before you change anything, read [AGENTS.md](AGENTS.md).** It has the rules, how the site is built and how a change goes live. It is for people and AI agents alike.

Website of IBD Foundation: free, independent education for people living with Crohn's disease, ulcerative colitis and microscopic colitis.

```bash
npm install
cp .env.example .env.local   # Supabase URL and publishable key; optional for local work
npm run dev                  # http://localhost:3000
```

| Where | What |
| --- | --- |
| `content/navigation.json` | Menu and footer |
| `content/pages/` | The text of every page, one Markdown file each |
| `content/home.json`, `content/planner.json` | Home page sections, appointment questions |
| `content/glossary.json`, `content/days.json`, `content/faq.json` | Glossary (also the hover explanations), first 30 days, FAQ |
| `content/events.json`, `content/reviews.json` | Events and reviews, empty until there are real ones |
| `content/passages.json` | Text of the inside view on the condition pages |
| Supabase table `pro_pages` | The professional library (not in this repository) |
| `content/journey.json` | Draft text for the bowel journey, with sources and review status |
| `src/journey/` | The 3D journey, free of any framework |
| `src/styles/site.css` | Brand settings and styles |
| `supabase/migrations/` | Database schema |
| `docs/PROMPT-HOME.md` | The brief for the home page |
| `docs/NEEDS.md` | What is missing before launch |

The site is a draft until `SITE_LIVE=1` is set. See `docs/NEEDS.md`.
