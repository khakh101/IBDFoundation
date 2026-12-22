# Decisions

- **The menu** keeps the supplied five groups. "Support" became "Life & Support" and took "Living with IBD"; "For Professionals" became "Professionals" so everything fits at 1200px. Added: Crohn's Disease, Ulcerative Colitis, Glossary, Appointment Planner, Food & Nutrition, Work School & Travel, Fertility & Pregnancy, Children & Teens, Staying Well.
- **Journey length.** Distances are typical lengths of a living adult's bowel and add up to about 7 m. They vary a lot between people.
- **The model is generated**, not scanned: `scripts/build-anatomy.mjs` lays the small bowel inside the frame of the colon and checks that nothing overlaps. It is simplified, and a clinician should look at it too.
- **Crohn's and colitis on the model** use pattern as well as colour. Colitis starts at the rectum and has no gaps.
- **No WebGL, data saver or reduced motion:** still pictures or still views, with the same text.
- **Forms** go through two database functions. The public key can call those and read nothing. Rate limits use a daily-changing hash of the address.
- **Saved questions** stay in the browser.
