> **Built.** This is the original brief, kept for reference. The code and `docs/DECISIONS.md` are up to date where they differ.

# Build the IBD Foundation home page

Build the home page of IBD Foundation in this repository. Its hero is an interactive journey through the human bowel: a 3D anatomical model of the small and large intestine that the visitor travels by scrolling, from the duodenum to the rectum. Below it sits a practical home page that gets people to the right help quickly.

Read `CLAUDE.md`, `content/journey.json`, `content/navigation.json` and `src/styles/site.css` before you start. The header, footer, menu, holding pages and newsletter signup already work. Keep them working.

## Who it is for

Someone diagnosed last week, at night, on a phone, frightened and tired. Then people living with IBD, people caring for them, and clinicians who want something good to hand to a patient. The journey should leave the first person thinking "so that is what is going on inside me, and I can handle it."

That sets the tone. The model is beautiful and calm, never gory: no blood, no wet flesh, no medical horror. Copy is plain, short and kind, in sentence case. Do not promise cures.

## The reference: an earlier site

The owner loves an earlier site of theirs, a scroll-driven voyage across a map (ask them for the link and source). There, one full-screen map stays pinned while scenes of text scroll over it and the camera sails from port to port. What to carry over is how it works:

- **One timeline.** Scroll position is the only source of truth. Every section is a labelled segment with camera keyframes, and a pure `sample(scroll)` function returns the whole state of the stage. Scrolling back plays it in reverse.
- **Words in HTML, picture on canvas.** The whole story is server-rendered text. The canvas is decoration over a still poster that is already on screen.
- **A render loop outside React.** The loop reads a plain mutable object each frame; React only hears about slow changes such as the current stop.
- **The camera breathes.** Between two distant close-ups it pulls back mid-flight, so the visitor always knows where they are.
- **Things to touch at each stop, and something to keep.** There, ports open and give a stamp for a passport.

Do not carry over its look. That site is an engraved antique chart. This is a warm, modern anatomical model in the foundation's own colours.

## The journey

### The model

Build it procedurally in three.js as tubes along centreline curves. No downloaded anatomy models: that avoids licences, keeps the page light, and lets us control every colour and bump. It must still be right enough that a gastroenterologist nods.

Coordinates below are roughly centimetres, seen from the front: +x is the viewer's right, which is the **patient's left**; +y is up; +z is towards the viewer. Treat them as a starting point and adjust by eye.

- Duodenum, a C that opens towards the viewer's right: (-1.5, 8.5, 0) (-4.5, 9, -1) (-5.5, 6, -2) (-5, 2.5, -3) (0, 1.5, -3) (2.5, 4.5, -2)
- Colon: caecum (-9, -8, 0), up to the hepatic flexure (-9.5, 8, -1), across with a gentle sag (0, 4, 4), to the splenic flexure (9.5, 10.5, -3), down to (10.5, -6, -2), sigmoid S (6, -11, 1) (1, -9, 3) (2, -13, -1), rectum (0, -15, -3) to (0, -20, -1)

What has to be true:

- The colon frames the small bowel. The splenic flexure sits higher and further back than the hepatic one, and the transverse colon passes in front.
- The jejunum coils mostly in the upper part on the viewer's right, the ileum in the lower part on the viewer's left and the pelvis. The terminal ileum enters the inner side of the caecum a little above its base, not at the end. The appendix is a thin tail below that junction.
- The colon is clearly wider than the small bowel. It has haustra (soft pouches between ring-like folds) and faint taeniae (three lengthwise bands). The small bowel is smoother, with fine circular folds inside that thin out along the ileum.
- The coils are simplified, because six metres does not fit legibly. Tubes must not pass through one another except at the valve. Write a small script that samples the centrelines and fails if two non-neighbouring parts are closer than the sum of their radii.
- Peristalsis: a slow, shallow squeeze travels in the direction of flow. It is what makes the model feel alive. Keep it subtle.

Material: soft matte clay with a little translucency at the edges, in the brand coral, lighter for the small bowel and deeper for the colon, on the warm off-white page. Soft shadows, one gentle key light. The part being visited is in full colour and the rest fades back towards blush.

### Outside, then inside

Travel mostly outside the model, following a small glowing navy heart (the one from the logo) as it moves through the bowel, visible through the wall as a soft light. That heart is the visitor's place marker, as the ship was there.

Go inside twice, and make both count: once in the jejunum, to drift through the folds that absorb food, and once through the ileocaecal valve into the wide caecum. These two passages are the moments people will remember and share. Move slowly, keep the horizon level, and never spin, because many visitors feel sick already.

### The scenes

1. **Opening.** The whole model, slowly breathing. The h1 is "See your gut from the inside" (changed in round nine), with the one-sentence description from `src/app/page.tsx`. Two actions of equal weight: **Start the journey** and **Find what I need** (jumps to the paths below). Nobody should have to scroll through an animation to get help. On a laptop and a phone, both actions are visible without scrolling.
2. **Ten stops**, from `content/journey.json`: duodenum, jejunum, ileum, terminal ileum, caecum, ascending, transverse, descending, sigmoid, rectum. On arrival show the name, its plain-language line and what it does. A "What IBD can do here" control opens the second text.
3. **Two conditions, one gut.** The camera pulls back to the whole model, and the visitor switches between Healthy, Crohn's and Ulcerative colitis. The model recolours. Crohn's shows separate patches, always including the terminal ileum and the start of the colon. Ulcerative colitis rises without gaps from the rectum, with a slider for how far it extends. Beside it, a small cross-section of the bowel wall shows how deep each one goes. This is the most useful part of the page, so give it the most care. Show inflammation as warmer, deeper colour with soft swelling, not as wounds. Never rely on colour alone: label it and add a pattern.
4. **Coming home.** The inflammation eases, the model settles, and it fades into the logo mark. Use the real logo SVG and do not redraw it. Closing line: "You know the way now. You do not have to travel it alone." Then the page continues.

### Two tools that stay on screen

- **The route.** A slim progress rail with the ten stops, usable as navigation, and a distance reading ("about 3 m of 7"), taken from the `metres` values. Say somewhere that lengths vary from person to person.
- **My questions.** Every stop offers one question worth asking at an appointment. "Save this question" adds it to a small notebook where visitors can also write their own, then print or copy the list. It answers that site's passport with something genuinely useful at the hospital. It lives in `localStorage` only, is never sent anywhere, says so in one short line, and has a clear-all button.

A "Skip the journey" link is always available until the journey ends.

## The rest of the home page

These come from studying Crohn's & Colitis UK and the Crohn's & Colitis Foundation. Learn from how they are organised; do not reuse their words, images or look.

What they do well: help is visible at all times, newly diagnosed people get their own route, content is grouped by the visitor's situation, and professionals have a separate door. What to avoid: both open with a campaign or a fundraising appeal, one has dozens of links in its menu, and both homepages ask for attention in many directions at once.

After the journey, in this order:

1. **What brings you here today?** Four paths: just diagnosed, flaring, living with IBD, caring for someone. Already on the page. Flaring is where someone may need urgent care, so put the urgent help line beside it.
2. **Your first 30 days.** A short week-by-week preview linking to `/support/first-30-days`.
3. **Learn.** Four or five guides from the menu, not all of them.
4. **Why you can trust this.** How content is written and reviewed, and that the foundation takes no pharmaceutical or medical device funding. Link to the editorial policy and medical reviewers.
5. **For professionals.** One compact band.
6. **Get involved.** Membership, donating, volunteering. One quiet section. The header already has the Donate button.

Do not invent patient stories, quotes, statistics, reviewers, partners, events, news or a helpline. Where a section needs real material that does not exist, leave the section out and add it to a list in `docs/NEEDS.md`.

Vary the layouts between sections, so it does not become a stack of identical card rows.

## Medical content

- Every medical sentence comes from `content/journey.json` or another file in `content/`, never hard-coded in a component. Each has `source` and `status`.
- All of it is a draft that no clinician has reviewed. You may improve the wording and find sources. You may not mark anything `reviewed`; only a named human reviewer can. Prefer NIDDK, NHS, NCBI Bookshelf and guidelines from ECCO, BSG, ACG and AGA. Open the source and check that it supports the sentence.
- Previews show a small "Draft, awaiting medical review" note in the journey. A production build (`VERCEL_ENV=production`) must fail while any displayed medical sentence is not `reviewed`. Write that check and test it.
- No symptom checker. An unvalidated one could send someone the wrong way. "Flare warning signs" does this job.

## Built to move to WordPress

The site will later become a WordPress theme, so make that move cheap:

- Write the journey as a framework-free TypeScript module in `src/journey/`, with no React or Next imports, that enhances existing HTML: `mountJourney(element, options)` returning `{ destroy }`. The React component renders the HTML and calls it. The same script must be loadable by a WordPress theme over identical markup.
- Add `npm run build:journey`, which bundles it into one standalone JS and one CSS file, and a plain HTML page that proves it runs without Next.
- Keep styling in plain CSS with the custom properties in `site.css`. No Tailwind and no CSS-in-JS.
- Make each home page section self-contained, with its text in `content/`, so it can become one block.

## Look

- Colours and type come from `site.css`: coral, navy, warm off-white, blush; Nunito 700 for headings and Inter for text. `--urgent` red is only for emergencies, so never use it for inflammation.
- White text on coral is only for large bold text, as the stylesheet notes.
- The header is sticky and the urgent banner may be open or closed. The stage and its text must clear it in both states.
- One idea per screen in the journey. Text sits beside the model on wide screens and on a legible panel in the lower part on phones, never on top of the part being described.

## Accessibility and speed

- WCAG 2.2 AA. Everything works by keyboard and screen reader, and the journey reads as a sensible article with the canvas removed.
- With `prefers-reduced-motion`, no camera flight, pulse or inside passages: each stop shows a still view. Also offer a visible pause button for everyone, because moving content that lasts more than five seconds needs one.
- Without WebGL, on very weak devices or with data saver on, show still images rendered from the same model.
- Do not hijack scrolling on touch.
- The heading, text and both opening actions appear before any 3D code loads. Load three.js after that, and only when the journey is near the viewport. Aim for a mobile Lighthouse performance score of at least 90, LCP under 2.5 s, CLS under 0.05, and at most 200 KB (gzipped) of extra script for the journey. On a mid-range phone aim for 60 frames a second, and lower the resolution and segment count before dropping below 30. Stop rendering when it is off screen or the tab is hidden.

## Backend

Supabase holds the newsletter signups (`supabase/migrations/`), which is all the home page needs. Being on that list can imply a health condition, so keep it locked down: the public key can add a row and nothing else. Before launch the signup also needs rate limiting and a confirmation email. Add the rate limit now. For the email, ask the owner which provider to use. Do not add analytics or trackers.

## How to work

1. Build the model first, on its own page at `/dev/model` (not included in production), with orbit controls and the stop names. Take screenshots from the front, side and back and compare them with the anatomy above. Fix the anatomy before adding any scroll. If the model is not beautiful, nothing after it will be.
2. Then the timeline and the ten stops, then the comparison, then the two inside passages, then the tools, then the rest of the page.
3. At each step look at real screenshots at 390, 768 and 1440 px wide, with reduced motion on and off, and be your own harshest critic. Check it moving as well, by capturing a sequence of frames across a scroll.
4. Extend the Playwright tests: each stop reachable by keyboard and by the route rail, saved questions surviving a reload and clearing, the comparison switch, skip, reduced motion, no WebGL, and no sideways scrolling.
5. Work on a branch. Record decisions worth remembering in `docs/DECISIONS.md`, briefly.

You are done when lint, typecheck, build and tests pass, the screenshots look finished at all three widths, and you have told the owner plainly what is still missing, including everything that awaits medical review. Do not merge to `main`; the owner will look at the Vercel preview first.
