# Decisions

- **The menu** started from the supplied five groups; Community was added later. "Support" became "Life & Support" and took "Living with IBD"; "For Professionals" became "Professionals" so everything fits at 1200px. Added: Crohn's Disease, Ulcerative Colitis, Glossary, Appointment Planner, Food & Nutrition, Work School & Travel, Fertility & Pregnancy, Children & Teens, Staying Well.
- **Journey length.** Distances are typical lengths of a living adult's bowel and add up to about 7 m. They vary a lot between people.
- **The model is generated**, not scanned: `scripts/build-anatomy.mjs` lays the small bowel inside the frame of the colon and checks that nothing overlaps. It is simplified, and a clinician should look at it too.
- **The conditions on the model** use pattern as well as colour. Colitis starts at the rectum and has no gaps.
- **No WebGL, data saver or reduced motion:** still pictures or still views, with the same text.
- **Forms** go through two database functions. The public key can call those and read nothing. Rate limits use a daily-changing hash of the address.
- **Saved questions** stay in the browser.
- **No source lists on public pages**, by the owner's wish. Sources stay in each page's header in the repository, and are shown only in the professional library. The journey names its sources in its disclaimer.
- **Outside links** go only to official services people must use (NHS 111, GOV.UK, mygov.scot, nidirect, Yellow Card). Other organisations are not linked.
- **The professional library is in the database** (`pro_pages`), because this repository is public. Edit it in Supabase. The database itself refuses anyone without a paid membership, whatever the website does.
- **Severity scores are explained, not calculated.** A tool that works out a person's score could count as a medical device in the UK.
- **Numbers on risk** are for professionals. Patient pages say what to look for and what to do.
- **The inside view** of a healthy and an affected bowel is on the three condition pages. It is a drawn model, not a photograph.
- **Glossary words** are marked once per page, at their first use. Mark an entry `quiet` to keep it out of the text.
- **Live chat** loads nothing from outside until the visitor opens it.
