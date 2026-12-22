# IBD Foundation

Website of IBD Foundation: free, independent education for people living with Crohn's disease and ulcerative colitis.

```bash
npm install
cp .env.example .env.local   # Supabase URL and publishable key; optional for local work
npm run dev                  # http://localhost:3000
```

| Where | What |
| --- | --- |
| `content/navigation.json` | Menu, footer and holding pages |
| `content/journey.json` | Draft text for the bowel journey, with sources and review status |
| `src/styles/site.css` | Brand settings and styles |
| `supabase/migrations/` | Database schema |
| `docs/PROMPT-HOME.md` | The brief for building the home page |

The home page is a placeholder until that brief is built. The site asks search engines not to index it (`src/app/layout.tsx`); remove that at launch.
