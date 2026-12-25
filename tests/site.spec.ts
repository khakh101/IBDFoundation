import { expect, test } from "@playwright/test";
import nav from "../content/navigation.json";

const menuLinks = nav.menu.flatMap((m) => m.groups.flatMap((g) => g.links));

test("every menu and footer link leads to a page", async ({ request }) => {
  const links = [...menuLinks, ...nav.legal, ...nav.other];
  for (const l of links) expect((await request.get(l.href)).status(), l.href).toBe(200);
});

test("desktop menus open by click and close with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto("/");
  const learn = page.getByRole("button", { name: "About IBD" });
  await learn.click();
  await expect(page.locator("#m-learn")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#m-learn")).toBeHidden();
  await expect(learn).toBeFocused();
});

test("the menu is sorted into named groups, and shows where you are", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto("/support/pip");
  await expect(page.locator(".menu-btn.is-here")).toHaveText("Help & Support");
  for (const m of nav.menu) {
    await page.locator(`[aria-controls="m-${m.id}"]`).click();
    const panel = page.locator(`#m-${m.id}`);
    await expect(panel.locator(".panel-h")).toHaveText(m.groups.flatMap((g) => ("title" in g && g.title ? [g.title] : [])));
    const box = (await panel.boundingBox())!;
    expect(box.x, m.label).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, m.label).toBeLessThanOrEqual(1200);
    expect(box.y + box.height, m.label).toBeLessThanOrEqual(800);
  }
  await page.locator('[aria-controls="m-support"]').click();
  await expect(page.locator("#m-support [aria-current=page]")).toHaveText("PIP");
});

test("the home page opens with the people we are here for", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("66");
  await expect(page.locator(".h-hero .crowd-one")).toHaveCount(66);
  const info = page.getByRole("button", { name: "Where does 66 come from?" });
  await info.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#gl-tip")).toContainText("University of Nottingham");
  await page.keyboard.press("Escape");
  await expect(page.locator("#gl-tip")).toBeHidden();
});

test("the home page ends with a free place, and three ways to take it", async ({ page }) => {
  await page.goto("/");
  const end = page.locator(".h-involved");
  await expect(end.getByRole("img", { name: /still free, for you/ })).toBeVisible();
  expect(await end.getByRole("link").evaluateAll((a) => a.map((x) => x.getAttribute("href")))).toEqual(["/join", "/fundraise", "/donate"]);
});

test("every sentence outside a list ends with a full stop", async ({ page }) => {
  test.setTimeout(90_000);
  await page.route("**/*", (r) => (r.request().resourceType() === "document" ? r.continue() : r.abort()));
  for (const href of ["/", ...menuLinks.map((l) => l.href), ...nav.legal.map((l) => l.href), "/urgent-help"]) {
    await page.goto(href);
    const open = await page.locator("main p, main dd, main figcaption").evaluateAll((all) =>
      all
        .filter((e) => !e.closest("li:not(.j-card *)") || e.closest(".h-how,.h-paths,.ideas,.kit"))
        // a line that is only a link or a button, or ends in one, is a label
        .filter((e) => !/^(A|BUTTON|STRONG)$/.test(e.lastElementChild?.tagName ?? "") || !e.textContent!.trim().endsWith(e.lastElementChild!.textContent!.trim()))
        .map((e) => e.textContent!.trim())
        .filter((t) => t.split(/\s+/).length > 3 && !/[.!?:…]["”’)]*$/.test(t)),
    );
    expect(open, href).toEqual([]);
  }
});

test("nothing overflows sideways", async ({ page }) => {
  for (const width of [320, 390, 768, 1199, 1200, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width);
  }
});

test("mobile drawer keeps focus inside and gives it back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator(".actions .btn-donate")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("closing the urgent message hides it everywhere for the session, and it can come back", async ({ page }) => {
  await page.goto("/");
  await page.locator(".urgent-bar .em-dismiss").click();
  await expect(page.locator(".urgent-bar")).toBeHidden();
  await page.reload();
  await expect(page.locator(".emergency-card")).toBeHidden();
  await page.getByRole("button", { name: "Show urgent help message" }).click();
  await expect(page.locator(".urgent-bar")).toBeVisible();
});

test("the newsletter endpoint refuses a bad address and a missing consent", async ({ request }) => {
  expect((await request.post("/api/newsletter", { data: { email: "nope", consent: true } })).status()).toBe(400);
  expect((await request.post("/api/newsletter", { data: { email: "a@example.com", consent: false } })).status()).toBe(400);
});

test("every page has its own title, text and no sideways overflow on a small phone", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 700 });
  const all = [...new Set([...menuLinks, ...nav.legal, ...nav.other].map((l) => l.href))];
  const hrefs = all.filter((h) => h !== "/professionals/library");
  const titles = new Set<string>();
  for (const href of hrefs) {
    await page.goto(href);
    titles.add(await page.title());
    await expect(page.locator("h1"), href).toHaveCount(1);
    expect((await page.locator("article").innerText()).length, href).toBeGreaterThan(80);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), href).toBeLessThanOrEqual(320);
    for (const a of await page.locator(".prose a[href^='/']").evaluateAll((x) => x.map((e) => e.getAttribute("href")!))) expect(["/", ...all], `${href} links to ${a}`).toContain(a);
  }
  expect(titles.size).toBe(hrefs.length);
});

test("draft medical pages say so, practical pages do not", async ({ page }) => {
  await page.goto("/learn/medications");
  await expect(page.locator(".page-draft")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  for (const href of ["/support/parents", "/support/carers-family", "/support/work-school-travel", "/support/benefits"]) {
    await page.goto(href);
    await expect(page.locator(".page-review"), href).toHaveCount(0);
  }
});

test("the contact form reports the result, and its endpoint refuses bad input", async ({ page, request }) => {
  const good = { topic: "general", name: "A", email: "a@example.com", message: "Hello", consent: true };
  for (const bad of [{ topic: "other" }, { name: " " }, { email: "x" }, { message: "x".repeat(4001) }, { consent: false }])
    expect((await request.post("/api/contact", { data: { ...good, ...bad } })).status()).toBe(400);
  let status = 429;
  await page.route("**/api/contact", (r) => r.fulfill({ status, json: {} }));
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("A");
  await page.locator(".contact input[name=email]").fill("a@example.com");
  await page.getByLabel("Your message").fill("Hello");
  await page.locator(".contact input[name=consent]").check();
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".contact [role=status]")).toContainText("try again in an hour");
  status = 200;
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".contact [role=status]")).toContainText("has reached us");
});

test("no public page shows a list of sources or American spelling", async ({ request }) => {
  const hrefs = ["/", ...menuLinks.map((l) => l.href), ...nav.legal.map((l) => l.href), "/urgent-help"];
  for (const href of hrefs) {
    const html = await (await request.get(href)).text();
    expect(html, href).not.toContain('class="page-sources"');
    const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ");
    expect(text.match(/\b(help center|programs?|organizations?|diarrhea|anemia|color|behavior|fiber|mesalamine)\b/gi), href).toBeNull();
  }
});

test("a glossary word explains itself on hover, by keyboard and by tap", async ({ page }) => {
  await page.goto("/learn/crohns-disease");
  const word = page.locator('.gl[data-term="Remission"]').first();
  const tip = page.locator("#gl-tip");
  await word.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await word.hover();
  await expect(tip).toContainText("the disease is quiet");
  await page.mouse.move(0, 0);
  await expect(tip).toBeHidden();
  await word.focus();
  await page.keyboard.press("Enter");
  await expect(tip).toBeVisible();
  await expect(word).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  // nested or half-marked words would break the page
  expect(await page.locator(".gl .gl, a .gl").count()).toBe(0);
});

test("the glossary can be searched", async ({ page }) => {
  await page.goto("/learn/glossary");
  await page.getByLabel("Find a word").fill("seton");
  await expect(page.locator(".gloss dt", { hasText: "Seton" })).toBeVisible();
  expect(await page.locator(".gloss dl > div").count()).toBeLessThan(6);
});

test("the inside view moves from step to step on each condition page", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const id of ["crohns-disease", "ulcerative-colitis", "microscopic-colitis"]) {
    await page.goto(`/learn/${id}`);
    await page.locator(".passage").scrollIntoViewIfNeeded();
    await expect(page.locator(".passage")).toHaveAttribute("data-live", "", { timeout: 25_000 });
    await page.locator("[data-step='2']").click();
    await expect(page.locator("[data-step='2']")).toHaveAttribute("aria-current", "step");
    await expect(page.locator(".passage-notes dl:visible")).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

test("the 30 days light up while scrolling, and are all lit without motion", async ({ page }) => {
  await page.goto("/support/first-30-days");
  await expect(page.locator(".days.live > li.on")).toHaveCount(0);
  await page.locator(".days-kind").last().scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 900);
  await expect(page.locator(".days > li.on")).toHaveCount(4);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/support/first-30-days");
  await expect(page.locator(".days > li.on")).toHaveCount(4);
});

test("urgent help gives the UK numbers", async ({ page }) => {
  await page.goto("/urgent-help");
  for (const n of ["999", "111", "116123"]) await expect(page.locator(`.prose a[href="tel:${n}"]`).first()).toBeVisible();
});

test("the professional library is closed to everyone who is not signed in", async ({ page }) => {
  for (const p of ["", "/risk-figures", "/scores-uc"]) {
    await page.goto(`/professionals/library${p}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Professional library");
    await expect(page.locator("article")).not.toContainText("hazard");
    await expect(page.getByRole("link", { name: "See what membership includes" })).toBeVisible();
  }
});

test("old addresses still lead somewhere", async ({ request }) => {
  for (const p of ["/membership", "/support/help-center", "/support/communities", "/support/caregivers-family", "/support/patient-stories", "/professionals/clinical-guidance"]) expect((await request.get(p)).status(), p).toBe(200);
  expect((await request.get("/no/such/page")).status()).toBe(404);
});
