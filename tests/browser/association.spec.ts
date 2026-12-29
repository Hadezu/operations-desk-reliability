import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const lang of ["en", "pl"] as const)
  test(`Association ${lang}: complete synthetic workflow and accessibility`, async ({
    page,
  }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/association/?lang=" + lang);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    const en = lang === "en";
    await page
      .getByRole("button", { name: en ? "Start demo" : "Uruchom demo" })
      .click();
    await expect(
      page.getByRole("button", {
        name: en ? "Review import" : "Sprawdź import",
      }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: en ? "Load sample" : "Wczytaj przykład" })
      .click();
    await page
      .getByRole("button", { name: en ? "Review import" : "Sprawdź import" })
      .click();
    await expect(
      page.getByText(en ? "Duplicate identity" : "Powielona tożsamość", {
        exact: true,
      }),
    ).toBeVisible();
    for (const n of [2, 3, 4])
      await page
        .getByRole("checkbox", {
          name: `${en ? "Select" : "Wybierz"} ${n}`,
          exact: true,
        })
        .check();
    await page.getByRole("button", { name: /\(3\)/ }).click();
    await expect(
      page.getByText("anna@example.invalid", { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("status")).toHaveText(
      en ? "Changes saved." : "Operacja zapisana.",
    );
    await page
      .getByRole("button", {
        name: en ? "02 Create dues" : "02 Nalicz składki",
      })
      .click();
    await page
      .getByRole("button", {
        name: en ? "Create dues" : "Nalicz składki",
        exact: true,
      })
      .click();
    await expect(
      page.getByRole("cell", { name: "M001/2026-10", exact: true }),
    ).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page
      .getByRole("button", {
        name: en ? "03 Reconcile payments" : "03 Uzgodnij płatności",
      })
      .click();
    await page
      .getByRole("button", { name: en ? "Load sample" : "Wczytaj przykład" })
      .click();
    await page
      .getByRole("button", {
        name: en ? "Import bank CSV" : "Importuj bankowy CSV",
      })
      .click();
    await expect(page.getByText("BANK004 ·")).toBeVisible();
    await page
      .getByRole("button", {
        name: en ? "Run reconciliation again" : "Ponów bezpieczne uzgodnienie",
      })
      .click();
    await expect(
      page.getByText("BANK001 → M001/2026-10", { exact: true }),
    ).toBeVisible();
    const issue = page.locator("article").filter({ hasText: "BANK002" });
    await issue.getByRole("combobox").selectOption("M003/2026-10");
    await issue.getByRole("button").click();
    await expect(
      page.getByText("BANK002 → M003/2026-10", { exact: true }),
    ).toBeVisible();
    const exportResponse = await page.request.get("/api/association/export");
    expect(exportResponse.status()).toBe(200);
    expect(await exportResponse.text()).toContain("BANK001,paid");
    await page.screenshot({
      path: `evidence/association-${lang}-${info.project.name}-payments.png`,
      fullPage: true,
    });
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page
      .getByRole("button", {
        name: en ? "04 Documents and history" : "04 Dokumenty i historia",
      })
      .click();
    await page
      .getByRole("button", {
        name: en ? "Create preview" : "Utwórz podgląd",
      })
      .click();
    await expect(page.locator("pre").first()).toHaveAttribute("lang", lang);
    await expect(page.locator("pre").first()).toContainText(
      en ? "No email was sent" : "Nie wysłano e-maila",
    );
    await page.locator(".assoc-controls select").selectOption("OBSERVER");
    await expect(
      page.getByRole("button", {
        name: en ? "Create preview" : "Utwórz podgląd",
      }),
    ).toBeDisabled();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.screenshot({
      path: `evidence/association-${lang}-${info.project.name}-history.png`,
      fullPage: true,
    });
    expect(errors).toEqual([]);
  });
