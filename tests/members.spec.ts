import { expect, test } from "@playwright/test";
import { work, type Score } from "../src/lib/score";

test.describe("the cookie choice", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("is asked once, and can be changed from the footer", async ({ page }) => {
    await page.goto("/team/founder");
    await page.getByRole("button", { name: "Necessary only" }).click();
    await expect(page.locator(".cookies")).toBeHidden();
    await page.reload();
    await expect(page.locator(".access-btn")).toBeVisible();
    await expect(page.locator(".cookies")).toHaveCount(0);
    await page.getByRole("button", { name: "Cookie choices" }).click();
    await page.getByRole("checkbox", { name: /Live chat/ }).check();
    await page.getByRole("button", { name: "Save my choice" }).click();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ibd-cookies")!).chat)).toBe(true);
  });
});

test("reading tools stay on from page to page, and nothing overflows with them", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/learn/crohns-disease");
  await page.getByRole("button", { name: "Accessibility" }).click();
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".prose p")!).fontSize));
  const before = await size();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Larger text" }).click();
  await page.locator(".access-pick label", { hasText: "Dark" }).click();
  for (const s of ["Easier letters", "More space between lines", "Highlight links", "Stop movement"]) await page.getByRole("switch", { name: s }).check();
  await page.keyboard.press("Escape");
  await expect(page.locator("#access-panel")).toHaveCount(0);
  expect(await size()).toBeGreaterThan(before * 1.4);
  for (const href of ["/", "/membership", "/learn/medications", "/contact", "/sign-in"]) {
    await page.goto(href);
    await expect(page.locator("html"), href).toHaveAttribute("data-a-colours", "dark");
    expect(await page.evaluate(() => document.documentElement.scrollWidth), href).toBeLessThanOrEqual(320);
  }
});

test("the question about the page comes near its end, sends the answers and does not ask twice", async ({ page }) => {
  let sent: Record<string, unknown> = {};
  await page.route("**/api/feedback", (r) => ((sent = r.request().postDataJSON()), r.fulfill({ json: {} })));
  await page.goto("/learn/surgery");
  const ask = page.locator(".ask");
  await expect(ask).toHaveCount(0);
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(ask).toBeVisible();
  await expect(ask.locator("input[type=range]")).toHaveCount(0);
  await ask.getByRole("button", { name: "No", exact: true }).click();
  await ask.getByLabel("Easy to understand").fill("1");
  await ask.getByLabel("Anything to add or correct?").fill("A correction");
  await ask.getByRole("button", { name: "Send" }).click();
  await expect(ask).toContainText("Thank you");
  expect(sent).toMatchObject({ page: "/learn/surgery", useful: false, length: 3, clarity: 1, answered: 3, comment: "A correction" });
  await page.reload();
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(400);
  await expect(ask).toHaveCount(0);
});

test("joining asks for an address only with the kit, and the endpoints refuse bad input", async ({ page, request }) => {
  const good = { first: "A", last: "B", email: "a@example.com", address: "1 Street", postcode: "AB1 2CD", reason: "carer", kit: true, newsletter: false, consent: true };
  for (const bad of [{ first: "" }, { email: "x" }, { reason: "other" }, { address: "" }, { consent: false }]) expect((await request.post("/api/join", { data: { ...good, ...bad } })).status()).toBe(400);
  expect((await request.post("/api/feedback", { data: { page: "/x", useful: true, length: 9, clarity: 3, answered: 3, comment: "" } })).status()).toBe(400);

  let sent: Record<string, unknown> = {};
  await page.route("**/api/join", (r) => ((sent = r.request().postDataJSON()), r.fulfill({ json: {} })));
  await page.goto("/membership");
  const form = page.locator("#join");
  await form.getByLabel("Name", { exact: true }).fill("A");
  await form.getByLabel("Surname").fill("B");
  await form.getByLabel("Email address").fill("a@example.com");
  await form.getByLabel("Why are you joining?").selectOption("carer");
  await expect(form.locator("[name=address]")).toHaveAttribute("required", "");
  await form.getByLabel("No, thank you").check();
  await expect(form.locator("[name=address]")).not.toHaveAttribute("required", "");
  await form.locator("[name=consent]").check();
  await form.getByRole("button", { name: "Become a member" }).click();
  await expect(form).toContainText("You are a member now");
  expect(sent).toMatchObject({ reason: "carer", kit: false, newsletter: false });
});

test("only the general contact form asks for a topic", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator(".contact select")).toHaveCount(1);
  for (const href of ["/community/stories", "/professionals/membership", "/team/medical-reviewers"]) {
    await page.goto(href);
    await expect(page.locator("form.contact"), href).toHaveCount(1);
    await expect(page.locator("form.contact select"), href).toHaveCount(0);
  }
});

test("the members' area and the staff page need a login", async ({ page }) => {
  for (const href of ["/members", "/members/booklet", "/staff"]) {
    await page.goto(href);
    await expect(page, href).toHaveURL(/\/sign-in/);
  }
  await page.goto("/professionals/sign-in");
  await expect(page).toHaveURL(/\/sign-in/);
});

test("scores add up, and an unanswered item is never taken as normal", () => {
  const pick = { type: "pick", options: [["a", 0], ["b", 1], ["c", 2], ["d", 3]] } as const;
  const sum = { name: "sum", items: [{ label: "x", ...pick }, { label: "y", ...pick }], bands: [{ to: 1, label: "low" }, { label: "high" }] } as unknown as Score;
  expect(work(sum, { 0: "3" }).total).toBeUndefined();
  expect(work(sum, { 0: "1", 1: "0" })).toMatchObject({ total: 1, label: "low" });
  expect(work(sum, { 0: "3", 1: "2" })).toMatchObject({ total: 5, label: "high" });

  const n = (label: string) => ({ label, type: "number", min: 0, max: 300 });
  // six or more stools, and either a fast pulse or a raised CRP
  const rule = { name: "rule", items: [n("stools"), n("pulse"), n("crp")], rule: { any: [[{ item: 0, from: 6 }, { item: 1, over: 90 }], [{ item: 0, from: 6 }, { item: 2, over: 30 }]], met: "yes", unmet: "no" } } as unknown as Score;
  expect(work(rule, { 0: "6", 1: "91" }).label).toBe("yes");
  expect(work(rule, { 0: "5" }).label).toBe("no");
  expect(work(rule, { 0: "6", 1: "90" }).label).toBeUndefined();
  expect(work(rule, { 0: "6", 1: "90", 2: "30" }).label).toBe("no");
  expect(work(rule, { 0: "999" }).bad).toEqual([0]);
});
