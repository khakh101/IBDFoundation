import { expect, test } from "@playwright/test";
import { aYear, inWords, share, total } from "../src/lib/giving";

test("every amount is shared out in full", () => {
  for (let n = 0; n <= 10_000; n++) {
    const g = share(n);
    expect(total(g), String(n)).toBe(n);
    expect(g.rest).toBeLessThan(5);
    expect(total(aYear(g))).toBe(n * 12);
  }
  expect(inWords(share(100))).toBe("1 radar key, 5 IBD kits and 1 month of our servers");
  expect(inWords(share(3))).toBe("£3 towards a radar key");
  expect(inWords(share(20))).toBe("1 month of our servers");
});

test("a gift can be put together, and the live page neither takes money nor promises Gift Aid", async ({ page }) => {
  await page.goto("/donate");
  const said = page.locator(".gv-words");
  await expect(said).toHaveText("That is 1 IBD kit.");
  await page.getByRole("button", { name: "One radar key more" }).click();
  await expect(page.locator(".gv-total")).toContainText("£20");
  await page.getByRole("textbox", { name: "Or type your own amount" }).fill("£100");
  await expect(said).toHaveText("That is 1 radar key, 5 IBD kits and 1 month of our servers.");
  await expect(page.locator(".gv-row-kit span")).toHaveCount(5);
  await page.getByRole("radio", { name: "Every month" }).check();
  await expect(page.locator(".gv-year")).toContainText("£1,200");
  await expect(page.locator("main")).toContainText("Online donations are not open yet");
  await expect(page.locator("main")).not.toContainText(/Gift Aid|PayPal|Apple Pay/);
  await page.getByRole("button", { name: "Tell us you would like to give this" }).click();
  await expect(page.getByLabel("Your message")).toHaveValue("I would like to give £100 every month: 1 radar key, 5 IBD kits and 1 month of our servers.");
  await expect(page.getByLabel("Your name")).toBeFocused();
  await page.getByRole("textbox", { name: "Or type your own amount" }).fill("20000");
  await expect(page.getByRole("button", { name: "Tell us you would like to give this" })).toBeDisabled();
});

test("the i beside a kit says what is in it, by mouse, by key and by tap", async ({ page, browser }) => {
  await page.goto("/donate");
  const icons = page.getByRole("button", { name: "What is in an IBD kit" });
  await expect(icons).toHaveCount(2);
  for (const n of [0, 1]) {
    const list = page.locator(".gv-in").nth(n);
    await expect(list).toBeHidden();
    await icons.nth(n).hover();
    await expect(list).toContainText("radar key");
    await icons.nth(n).click();
    await expect(list).toBeVisible();
    await list.hover();
    await page.waitForTimeout(400);
    await expect(list).toBeVisible();
    await page.mouse.move(2, 2);
    await expect(list).toBeHidden();
  }
  await icons.first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".gv-in").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".gv-in").first()).toBeHidden();
  await expect(page.locator(".gv-words")).toHaveText("That is 1 IBD kit.");

  const phone = await (await browser.newContext({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, baseURL: "http://localhost:3200", storageState: { cookies: [], origins: [{ origin: "http://localhost:3200", localStorage: [{ name: "ibd-cookies", value: "{\"at\":9999999999999}" }] }] } })).newPage();
  await phone.goto("/donate");
  for (const n of [0, 1]) {
    await phone.locator(".gv-info button").nth(n).tap();
    const box = (await phone.locator(".gv-in").nth(n).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await phone.screenshot({ path: `test-results/kit-${n}.png` });
    await phone.locator(".gv-info button").nth(n).tap();
    await expect(phone.locator(".gv-in").nth(n)).toBeHidden();
  }
});
