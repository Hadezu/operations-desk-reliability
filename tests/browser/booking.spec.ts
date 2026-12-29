import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const lang of ["en", "pl"] as const)
  test(`Booking ${lang}: hold, payment replay, cancel and refund`, async ({
    page,
  }, info) => {
    const en = lang === "en";
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/booking/?lang=" + lang);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await page
      .getByRole("button", { name: en ? "Start demo" : "Uruchom demo" })
      .click();
    await page
      .getByRole("button", {
        name: en ? "Reserve · Touring bicycle" : "Rezerwuj · Rower turystyczny",
      })
      .click();
    await expect(
      page.getByRole("button", {
        name: en ? "Reserve · Touring bicycle" : "Rezerwuj · Rower turystyczny",
      }),
    ).toBeDisabled();
    await page
      .getByRole("button", {
        name: en ? "Simulate successful payment" : "Symuluj udaną płatność",
      })
      .click();
    await expect(page.locator(".assoc-ok")).toHaveText(
      en ? "Confirmed" : "Potwierdzone",
    );
    await page
      .getByRole("button", {
        name: en ? "Replay last event" : "Powtórz ostatnie zdarzenie",
      })
      .click();
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await page
      .getByRole("button", { name: en ? "Cancel" : "Anuluj", exact: true })
      .click();
    await expect(page.locator(".assoc-ok")).toHaveText(
      en ? "Refund pending" : "Zwrot oczekujący",
    );
    await page
      .getByRole("button", {
        name: en ? "Simulate refund" : "Symuluj zwrot",
      })
      .click();
    await expect(page.locator(".assoc-ok")).toHaveText(
      en ? "Refunded" : "Zwrócone",
    );
    await expect(
      page.getByRole("button", {
        name: en ? "Reserve · Touring bicycle" : "Rezerwuj · Rower turystyczny",
      }),
    ).toBeEnabled();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `evidence/booking-${lang}-${info.project.name}.png`,
      fullPage: true,
    });
    expect(errors).toEqual([]);
  });
