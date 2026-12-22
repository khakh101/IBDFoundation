import { expect, test } from "@playwright/test";
import nav from "../content/navigation.json";

test("every menu and footer link leads to a page", async ({ request }) => {
  const links = [...nav.menu.flatMap((g) => g.links), ...nav.legal, ...nav.other];
  for (const l of links) expect((await request.get(l.href)).status(), l.href).toBe(200);
});

test("desktop menus open by click and close with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto("/");
  const learn = page.getByRole("button", { name: "Learn" });
  await learn.click();
  await expect(page.locator("#m-learn")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#m-learn")).toBeHidden();
  await expect(learn).toBeFocused();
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
  const hrefs = [...new Set([...nav.menu.flatMap((g) => g.links), ...nav.legal, ...nav.other].map((l) => l.href))];
  const titles = new Set<string>();
  for (const href of hrefs) {
    await page.goto(href);
    titles.add(await page.title());
    await expect(page.locator("h1"), href).toHaveCount(1);
    expect((await page.locator(".prose").innerText()).length, href).toBeGreaterThan(40);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), href).toBeLessThanOrEqual(320);
    for (const a of await page.locator(".prose a[href^='/']").evaluateAll((x) => x.map((e) => e.getAttribute("href")!))) expect(["/", ...hrefs], `${href} links to ${a}`).toContain(a);
  }
  expect(titles.size).toBe(hrefs.length);
});

test("draft medical pages say so", async ({ page }) => {
  await page.goto("/learn/medications");
  await expect(page.locator(".page-draft")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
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
