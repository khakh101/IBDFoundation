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
