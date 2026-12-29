import { expect, test } from "@playwright/test";

for (const name of ["association", "booking"]) {
  test(`${name} uses the URL language, a saved PL/EN preference, and a Polish fallback`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const path = `/${name}/`;
    const open = (query = "") => page.goto(path + query, { waitUntil: "domcontentloaded" });
    const selector = page.locator("main header select");
    const document = page.locator("html");
    await open();
    await expect(selector).toHaveValue("pl");
    await expect(document).toHaveAttribute("lang", "pl");
    await expect(selector.locator("option")).toHaveText(["Polski", "English"]);
    await selector.selectOption("en");
    await expect(document).toHaveAttribute("lang", "en");
    await expect(page).toHaveURL(/lang=en$/);
    await open();
    await expect(selector).toHaveValue("en");
    await open("?lang=PL");
    await expect(selector).toHaveValue("pl");
    await expect(document).toHaveAttribute("lang", "pl");
    await open("?lang=EN");
    await expect(selector).toHaveValue("en");
    await expect(document).toHaveAttribute("lang", "en");
    await open("?lang=de");
    await expect(selector).toHaveValue("en");
    await open("?lang=pl&lang=en");
    await expect(selector).toHaveValue("en");
    await page.evaluate(() => localStorage.clear());
    await open("?lang=de");
    await expect(selector).toHaveValue("pl");
    await expect(document).toHaveAttribute("lang", "pl");
  });
}
