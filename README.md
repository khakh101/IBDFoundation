# IBD Foundation

Website of IBD Foundation: free, independent education for people living with Crohn's disease and ulcerative colitis.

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
| `content/journey.json` | Draft text for the bowel journey, with sources and review status |
| `src/journey/` | The 3D journey, free of any framework |
| `src/styles/site.css` | Brand settings and styles |
| `supabase/migrations/` | Database schema |
| `docs/PROMPT-HOME.md` | The brief for the home page |
| `docs/NEEDS.md` | What is missing before launch |

The site is a draft until `SITE_LIVE=1` is set. See `docs/NEEDS.md`.
