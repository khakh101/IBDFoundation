import { expect, test } from "@playwright/test";
import { bmi, group, lost } from "../src/lib/bmi";
import { work, type Score } from "../src/lib/score";

test.describe("the cookie notice", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("is shown once, and opens again from the footer", async ({ page }) => {
    await page.goto("/team/founder");
    await page.getByRole("button", { name: "All right" }).click();
    await expect(page.locator(".cookies")).toBeHidden();
    await page.reload();
    await expect(page.locator(".access-btn")).toBeVisible();
    await expect(page.locator(".cookies")).toHaveCount(0);
    await page.getByRole("button", { name: "About cookies" }).click();
    await expect(page.locator(".cookies")).toBeVisible();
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
  for (const href of ["/", "/join", "/learn/medications", "/learn/stool-chart", "/contact", "/sign-in", "/sign-in/new", "/sign-in/password?key=x", "/professionals/membership"]) {
    await page.goto(href);
    await expect(page.locator("html"), href).toHaveAttribute("data-a-colours", "dark");
    expect(await page.evaluate(() => document.documentElement.scrollWidth), href).toBeLessThanOrEqual(320);
  }
});

test("the question about a page waits five minutes, stays off the home page, sends the answers and asks only once", async ({ page }) => {
  let sent: Record<string, unknown> = {};
  await page.route("**/api/feedback", (r) => ((sent = r.request().postDataJSON()), r.fulfill({ json: {} })));
  await page.clock.install();
  const ask = page.locator(".ask");
  await page.goto("/");
  await expect(page.locator(".access-btn")).toBeVisible();
  await page.clock.runFor("10:00");
  await expect(ask).toHaveCount(0);
  await page.goto("/learn/surgery");
  await expect(page.locator(".access-btn")).toBeVisible();
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.clock.runFor("04:55");
  await expect(ask).toHaveCount(0);
  await page.clock.runFor("00:06");
  await expect(ask).toBeVisible();
  await expect(ask.locator("input[type=range]")).toHaveCount(0);
  await ask.getByRole("button", { name: "No", exact: true }).click();
  await ask.getByLabel("Easy to understand").fill("1");
  await ask.getByLabel("Anything to add or correct?").fill("A correction");
  await ask.getByRole("button", { name: "Send" }).click();
  await expect(ask).toContainText("Thank you");
  expect(sent).toMatchObject({ page: "/learn/surgery", useful: false, length: 3, clarity: 1, answered: 3, comment: "A correction" });
  await page.goto("/learn/medications");
  await expect(page.locator(".access-btn")).toBeVisible();
  await page.clock.runFor("06:00");
  await expect(ask).toHaveCount(0);
});

test("joining asks for an address only with the kit, and the endpoints refuse bad input", async ({ page, request }) => {
  const good = { first: "A", last: "B", email: "a@example.com", address: "1 Street", postcode: "AB1 2CD", reason: "carer", kit: true, newsletter: false, consent: true };
  for (const bad of [{ first: "" }, { email: "x" }, { reason: "other" }, { address: "" }, { consent: false }]) expect((await request.post("/api/join", { data: { ...good, ...bad } })).status()).toBe(400);
  expect((await request.post("/api/feedback", { data: { page: "/x", useful: true, length: 9, clarity: 3, answered: 3, comment: "" } })).status()).toBe(400);

  let sent: Record<string, unknown> = {};
  await page.route("**/api/join", (r) => ((sent = r.request().postDataJSON()), r.fulfill({ json: {} })));
  await page.goto("/join");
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
  for (const href of ["/members", "/members/leaflets", "/leaflets/my-flare-plan.pdf", "/leaflets/crohns-disease.pdf?save=1", "/members/medicines", "/members/foods", "/members/diary", "/members/bmi", "/members/chat", "/members/questions", "/members/details", "/staff", "/staff/review/learn/ibd-basics"]) {
    await page.goto(href);
    await expect(page, href).toHaveURL(/\/sign-in/);
  }
  await page.goto("/sign-in/password");
  await expect(page).toHaveURL(/\/sign-in\/new/);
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

test("a logged-in reader is offered the account, not joining or logging in", async ({ page, context }) => {
  await page.goto("/join");
  const nav = page.locator("#primary-nav .join-in");
  await expect(nav.getByRole("link", { name: "Become a member" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "My account" })).toBeHidden();
  await context.addCookies([{ name: "ibd-in", value: "1", url: page.url() }]);
  for (const href of ["/", "/join"]) {
    await page.goto(href);
    await expect(nav.getByRole("link", { name: "My account" }), href).toBeVisible();
    await expect(page.locator('a[href="/join"]:visible, a[href="/sign-in"]:visible'), href).toHaveCount(0);
  }
  await expect(page.locator("form.join")).toBeHidden();
  // the mark is only a hint: whoever sees the log-in page is not logged in
  await page.goto("/sign-in");
  await expect(nav.getByRole("link", { name: "Log in" })).toBeVisible();
});

test("BMI and weight loss follow the NHS sums", () => {
  expect(bmi(170, 70)).toBe(24.2);
  expect([18.4, 18.5, 25, 30].map((v) => group(v, false))).toEqual(["underweight", "healthy weight", "overweight", "obese"]);
  expect([22.9, 23, 27.5].map((v) => group(v, true))).toEqual(["healthy weight", "overweight", "obese"]);
  expect(lost(80, 76)).toBe(5);
  expect(lost(70, 77)).toBe(-10);
});

test("log-in asks for an email address and a password", async ({ page }) => {
  await page.goto("/sign-in");
  const form = page.locator("form.contact");
  const password = form.getByLabel("Password", { exact: true });
  await expect(password).toHaveAttribute("type", "password");
  await form.getByLabel("Show password").check();
  await expect(password).toHaveAttribute("type", "text");
  await form.getByRole("link", { name: /First time here/ }).click();
  await expect(page.getByRole("button", { name: "Send me a link" })).toBeVisible();
});

test("professionals see what they receive, and materials stay behind the membership", async ({ page }) => {
  await page.goto("/professionals/membership");
  await expect(page.locator(".kit li")).toHaveCount(10);
  await expect(page.locator(".kit")).toContainText("Packs for your patients");
  await page.goto("/professionals/leaflets");
  await expect(page.locator(".locked")).toBeVisible();
  await expect(page.locator(".leaflets")).toHaveCount(0);
  await page.goto("/professionals/materials");
  await expect(page.locator(".locked")).toBeVisible();
  await expect(page.locator(".ask-for")).toHaveCount(0);
});

test("a form promises an email only when one was sent", async ({ page }) => {
  for (const mailed of [true, false]) {
    await page.route("**/api/contact", (r) => r.fulfill({ json: { ok: true, mailed } }));
    await page.goto("/contact");
    const form = page.locator("form.contact");
    await form.locator("[name=name]").fill("A");
    await form.locator("[name=email]").fill("a@example.com");
    await form.locator("[name=message]").fill("Hello");
    await form.locator("[name=consent]").check();
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(form.getByRole("status")).toContainText("has reached us");
    await expect(form.getByRole("status")).toContainText(mailed ? "confirmation by email" : /reached us\.$/);
  }
});
