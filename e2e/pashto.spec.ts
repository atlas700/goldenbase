import { expect, test } from "@playwright/test";

test.use({ actionTimeout: 15_000 });

test("public pages use Pashto wording and preserve the selected locale", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Purchases, stock, and supplier balances." })).toBeVisible();

  await page.getByRole("combobox", { name: "Language" }).click();
  await page.getByRole("option", { name: "پښتو (افغانستان)", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ps-AF");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "پېرودونه، موجودي او عرضه کوونکو ته پاتې پورونه." })).toBeVisible();

  await page.goto("/sign-in");
  await expect(page).toHaveTitle("ننوتل | GoldenBase");
  await expect(page.getByText("GoldenBase ته ننوځئ", { exact: true })).toBeVisible({ timeout: 20_000 });

  await page.getByRole("combobox", { name: "ژبه" }).click();
  await page.getByRole("option", { name: "English (US)", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await expect(page).toHaveTitle("Sign in | GoldenBase");
});
